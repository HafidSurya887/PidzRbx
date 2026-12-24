package com.proxyapp

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageInstaller
import android.os.Build
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Update aplikasi dari dalam app:
 * 1) cek versi ke server (admin mengatur kode versi + link di web admin)
 * 2) link diubah jadi link unduhan langsung (MediaFire, Google Drive, Dropbox, GitHub, atau link .apk biasa)
 * 3) APK diunduh ke folder cache app, diperiksa (benar APK, nama paket sama, versi lebih baru)
 * 4) dipasang lewat PackageInstaller (Android menampilkan konfirmasi "Update")
 */
object Updater {
    class Info(val code: Int, val name: String, val notes: String, val url: String,
               val base: String = "", val parts: Int = 0, val size: Long = 0L, val sha: String = "")

    // Mengembalikan info update kalau ada versi lebih baru dan akun boleh mengunduh; selain itu null.
    fun check(token: String, currentCode: Int): Info? {
        val r = Backend.post("/api/update", JSONObject(), token)
        val j = r.json ?: return null
        if (r.code != 200) return null
        val code = j.optInt("code", 0)
        val url = j.optString("url", "").trim()
        if (code <= currentCode || !url.startsWith("https://")) return null
        val a = j.optJSONObject("apk")
        val base = a?.optString("base", "").orEmpty()
        return if (a != null && base.startsWith("https://") && a.optInt("parts", 0) > 0)
            Info(code, j.optString("name", ""), j.optString("notes", ""), url, base, a.optInt("parts"), a.optLong("size"), a.optString("sha256", "").lowercase())
        else Info(code, j.optString("name", ""), j.optString("notes", ""), url)
    }

    private const val UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36"

    private fun open(url: String, method: String = "GET"): HttpURLConnection {
        var u = url
        repeat(10) {
            val c = URL(u).openConnection() as HttpURLConnection
            c.instanceFollowRedirects = false
            c.requestMethod = method
            c.connectTimeout = 15000
            c.readTimeout = 30000
            c.setRequestProperty("User-Agent", UA)
            c.setRequestProperty("Accept", "*/*")
            val code = c.responseCode
            if (code in 300..399) {
                val loc = c.getHeaderField("Location") ?: throw IllegalStateException("Link dialihkan tanpa tujuan")
                c.disconnect()
                u = URL(URL(u), loc).toString()
            } else return c
        }
        throw IllegalStateException("Link dialihkan terlalu banyak kali")
    }

    private fun isHtml(c: HttpURLConnection): Boolean = (c.contentType ?: "").lowercase().contains("text/html")

    private fun readHtml(c: HttpURLConnection): String = try { c.inputStream.bufferedReader().use { it.readText().take(600_000) } } finally { c.disconnect() }

    private fun driveId(u: String): String? =
        Regex("/file/d/([A-Za-z0-9_-]{10,})").find(u)?.groupValues?.get(1)
            ?: Regex("[?&]id=([A-Za-z0-9_-]{10,})").find(u)?.groupValues?.get(1)

    /** Ubah link berbagi menjadi link yang langsung memberi file. */
    fun directUrl(raw: String): String {
        val u = raw.trim()
        val low = u.lowercase()
        if (low.contains("drive.google.com") || low.contains("docs.google.com") || low.contains("drive.usercontent.google.com")) {
            val id = driveId(u) ?: return u
            return "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t"
        }
        if (low.contains("dropbox.com")) {
            return if (Regex("[?&]dl=0").containsMatchIn(u)) u.replace(Regex("([?&])dl=0"), "$1dl=1")
            else if (u.contains("dl=1") || u.contains("raw=1")) u else u + (if (u.contains('?')) "&" else "?") + "dl=1"
        }
        if (low.contains("github.com/") && low.contains("/blob/")) return u.replace("/blob/", "/raw/")
        return u
    }

    /** Dari halaman web (MediaFire, peringatan Google Drive, dll.) cari link file sebenarnya. */
    fun linkFromHtml(pageUrl: String, html: String): String? {
        // MediaFire: tombol unduh (href langsung, atau data-scrambled-url berisi base64)
        Regex("data-scrambled-url=[\"']([A-Za-z0-9+/=]+)[\"']").find(html)?.groupValues?.get(1)?.let { b ->
            try { val d = String(android.util.Base64.decode(b, android.util.Base64.DEFAULT)); if (d.startsWith("http")) return d } catch (_: Throwable) {}
        }
        Regex("href=\"(https?://download[0-9]*\\.mediafire\\.com/[^\"]+)\"").find(html)?.groupValues?.get(1)?.let { return it.replace("&amp;", "&") }
        Regex("id=\"downloadButton\"[^>]*href=\"([^\"]+)\"").find(html)?.groupValues?.get(1)?.let { if (it.startsWith("http")) return it.replace("&amp;", "&") }
        // Google Drive: halaman "tidak bisa memindai virus" -> form dengan id, confirm, uuid
        if (pageUrl.contains("google.com")) {
            val id = Regex("name=\"id\" value=\"([^\"]+)\"").find(html)?.groupValues?.get(1)
            if (id != null) {
                val uuid = Regex("name=\"uuid\" value=\"([^\"]+)\"").find(html)?.groupValues?.get(1)
                return "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" + (uuid?.let { "&uuid=$it" } ?: "")
            }
        }
        // halaman lain: link pertama yang berakhiran .apk
        Regex("href=\"([^\"]+\\.apk(\\?[^\"]*)?)\"", RegexOption.IGNORE_CASE).find(html)?.groupValues?.get(1)?.let {
            return URL(URL(pageUrl), it.replace("&amp;", "&")).toString()
        }
        return null
    }

    class Bad(msg: String) : Exception(msg)

    /**
     * Unduh APK ke [out]. [progress] dipanggil dengan (byte terunduh, total byte atau -1).
     * Melempar [Bad] dengan pesan yang bisa dibaca pembeli kalau link bukan APK.
     */
    fun download(raw: String, out: File, cancel: () -> Boolean, progress: (Long, Long) -> Unit) {
        var url = directUrl(raw)
        var c = open(url)
        var hops = 0
        fun gone(cc: HttpURLConnection) { if (cc.responseCode >= 400) { val code = cc.responseCode; cc.disconnect(); throw Bad("Link update tidak bisa dibuka (HTTP $code): file dihapus atau link salah. Hubungi admin.") } }
        gone(c)
        while (isHtml(c) && hops < 3) {
            val html = readHtml(c)
            val next = linkFromHtml(url, html) ?: throw Bad("Link update berupa halaman web, bukan file APK. Hubungi admin.")
            url = next; hops++
            c = open(url)
            gone(c)
        }
        if (c.responseCode !in 200..299) { c.disconnect(); throw Bad("Server unduhan menolak (HTTP ${c.responseCode}). Coba lagi nanti.") }
        if (isHtml(c)) { c.disconnect(); throw Bad("Link update berupa halaman web, bukan file APK. Hubungi admin.") }
        val total = c.getHeaderField("Content-Length")?.toLongOrNull() ?: -1L
        out.parentFile?.mkdirs()
        var got = 0L
        try {
            c.inputStream.use { inp ->
                out.outputStream().use { os ->
                    val buf = ByteArray(64 * 1024)
                    var last = 0L
                    while (true) {
                        if (cancel()) throw Bad("Dibatalkan")
                        val n = inp.read(buf)
                        if (n < 0) break
                        os.write(buf, 0, n)
                        got += n
                        val t = System.currentTimeMillis()
                        if (t - last > 200) { last = t; progress(got, total) }
                    }
                }
            }
        } finally { c.disconnect() }
        progress(got, total)
        if (total > 0 && got < total) throw Bad("Unduhan terputus. Coba lagi.")
        val head = ByteArray(4)
        out.inputStream().use { it.read(head) }
        if (!(head[0] == 'P'.code.toByte() && head[1] == 'K'.code.toByte()) || got < 500_000) throw Bad("File yang terunduh bukan APK. Hubungi admin.")
    }

    /**
     * APK yang diunggah admin ke web: diunduh per potongan 1 MB (tiap potongan dicoba ulang sampai 4x),
     * lalu ukuran dan sidik SHA-256 dicocokkan dengan yang dicatat server.
     */
    fun downloadParts(info: Info, out: File, cancel: () -> Boolean, progress: (Long, Long) -> Unit) {
        out.parentFile?.mkdirs()
        var got = 0L
        val md = java.security.MessageDigest.getInstance("SHA-256")
        out.outputStream().use { os ->
            for (n in 0 until info.parts) {
                var data: ByteArray? = null
                var last = ""
                for (t in 0 until 4) {
                    if (cancel()) throw Bad("Dibatalkan")
                    try {
                        val c = open(info.base + "/part/" + n)
                        try {
                            if (c.responseCode == 404) throw Bad("Versi ini sudah diganti admin. Tutup lalu cek pembaruan lagi.")
                            if (c.responseCode !in 200..299) throw java.io.IOException("HTTP " + c.responseCode)
                            data = c.inputStream.use { it.readBytes() }
                        } finally { c.disconnect() }
                        break
                    } catch (b: Bad) { throw b } catch (e: Exception) { last = e.message ?: ""; try { Thread.sleep(1200L * (t + 1)) } catch (_: Exception) {} }
                }
                val d = data ?: throw Bad("Unduhan terputus. Coba lagi.")
                os.write(d); md.update(d)
                got += d.size
                progress(got, info.size)
            }
        }
        if (info.size > 0 && got != info.size) throw Bad("Unduhan tidak lengkap. Coba lagi.")
        val hex = md.digest().joinToString("") { "%02x".format(it) }
        if (info.sha.isNotEmpty() && hex != info.sha) throw Bad("File update rusak saat diunduh. Coba lagi.")
    }

    /** Periksa APK: nama paket harus sama dan versinya lebih baru. Null = aman; selain itu pesan galat. */
    fun verify(ctx: Context, apk: File, currentCode: Int): String? {
        @Suppress("DEPRECATION")
        val pi = ctx.packageManager.getPackageArchiveInfo(apk.absolutePath, 0) ?: return "File APK rusak. Coba unduh lagi."
        if (pi.packageName != ctx.packageName) return "APK ini bukan aplikasi Proxy Pidz. Hubungi admin."
        @Suppress("DEPRECATION")
        val code = if (Build.VERSION.SDK_INT >= 28) pi.longVersionCode.toInt() else pi.versionCode
        if (code <= currentCode) return "APK di link masih versi lama ($code). Admin perlu mengganti link dengan APK terbaru."
        return null
    }

    fun canInstall(ctx: Context): Boolean = Build.VERSION.SDK_INT < 26 || ctx.packageManager.canRequestPackageInstalls()

    private const val ACTION = "com.proxyapp.INSTALL_STATUS"

    /** Pasang lewat PackageInstaller. [done] dipanggil dengan pesan galat (null = berhasil / menunggu konfirmasi). */
    fun install(ctx: Context, apk: File, done: (String?) -> Unit) {
        val pkgI = ctx.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        params.setAppPackageName(ctx.packageName)
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        val sid = pkgI.createSession(params)
        pkgI.openSession(sid).use { s ->
            apk.inputStream().use { inp -> s.openWrite("proxypidz.apk", 0, apk.length()).use { os -> inp.copyTo(os, 64 * 1024); s.fsync(os) } }
            val app = ctx.applicationContext
            val rc = object : BroadcastReceiver() {
                override fun onReceive(c: Context, i: Intent) {
                    if (i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != sid) return
                    when (val st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
                        PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                            @Suppress("DEPRECATION")
                            val confirm = i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
                            if (confirm != null) try { c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: Throwable) { done("Tidak bisa membuka layar pemasangan.") }
                        }
                        PackageInstaller.STATUS_SUCCESS -> { try { app.unregisterReceiver(this) } catch (_: Throwable) {}; done(null) }
                        else -> {
                            try { app.unregisterReceiver(this) } catch (_: Throwable) {}
                            val m = i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: ""
                            done(when (st) {
                                PackageInstaller.STATUS_FAILURE_ABORTED -> "Pemasangan dibatalkan."
                                PackageInstaller.STATUS_FAILURE_CONFLICT -> "APK ditandatangani kunci berbeda dengan aplikasi terpasang. Hubungi admin."
                                PackageInstaller.STATUS_FAILURE_STORAGE -> "Memori HP penuh. Kosongkan memori lalu coba lagi."
                                PackageInstaller.STATUS_FAILURE_INCOMPATIBLE -> "APK tidak cocok dengan HP ini."
                                PackageInstaller.STATUS_FAILURE_BLOCKED -> "Pemasangan diblokir HP (izin pasang aplikasi / Play Protect)."
                                else -> "Gagal memasang: " + m.take(120)
                            })
                        }
                    }
                }
            }
            val f = IntentFilter(ACTION)
            if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(rc, f, Context.RECEIVER_NOT_EXPORTED) else @Suppress("UnspecifiedRegisterReceiverFlag") app.registerReceiver(rc, f)
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
            val pi = PendingIntent.getBroadcast(app, sid, Intent(ACTION).setPackage(ctx.packageName), flags)
            s.commit(pi.intentSender)
        }
    }
}
