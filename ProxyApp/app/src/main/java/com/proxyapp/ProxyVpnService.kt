package com.proxyapp

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import hev.htproxy.TProxyService
import java.io.File

class ProxyVpnService : VpnService() {
    companion object {
        @Volatile var useV6 = false
        const val ACTION_STOP = "com.proxyapp.STOP"
        const val ACTION_STATE_CHANGED = "com.proxyapp.STATE_CHANGED"

        @Volatile var running = false
        @Volatile var activeEndpoint = ""
        @Volatile var activeGeo = ""
        @Volatile var activeType = ""
        @Volatile var lastError = ""
        @Volatile var connectedSinceMs = 0L

        // Hasil verifikasi IP keluar yang sebenarnya (diambil lewat relay)
        @Volatile var exitIp = ""
        @Volatile var exitGeo = ""
        @Volatile var exitFailed = false
        @Volatile var exitGeoInfo: GeoInfo? = null

        private const val CHANNEL_ID = "proxypidz_vpn"
        private const val NOTIF_ID = 77
    }

    @Volatile private var sessionId = 0

    private var tun: ParcelFileDescriptor? = null
    private var relay: Relay? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent == null || intent.action == ACTION_STOP) {
            stopAll()
            return START_NOT_STICKY
        }
        if (running) {
            stopAll(stopService = false)
        }
        lastError = ""

        val host = intent.getStringExtra("host") ?: return START_NOT_STICKY
        val port = intent.getIntExtra("port", 0)
        val user = intent.getStringExtra("user") ?: ""
        val pass = intent.getStringExtra("pass") ?: ""
        val geoText = intent.getStringExtra("geo") ?: ""
        val allowV6 = intent.getBooleanExtra("v6", false)

        if (port !in 1..65535) return START_NOT_STICKY

        val cfg = ProxyConfig(
            type = ProxyType.SOCKS5,
            host = host,
            port = port,
            user = user,
            pass = pass
        )

        startForegroundCompat("Menyambungkan…")
        sessionId++
        exitIp = ""; exitGeo = ""; exitFailed = false; exitGeoInfo = null

        try {
            Relay.resetStats()
            usageLast = 0L
            relay = Relay(cfg, this).also { it.start() }

            val builder = Builder()
                .setSession("Proxy Pidz")
                .setMtu(1500)
                .addAddress("198.18.0.1", 32)
                .addRoute("0.0.0.0", 0)
                // IPv6 SENGAJA tidak ditawarkan. Provider tidak meneruskan IPv6, dan kalau VPN punya IPv6 app
                // (terutama di data seluler yang punya IPv6 asli) mengira IPv6 tersambung lalu putus -> app
                // "konek tapi tidak jalan". Tanpa alamat/rute IPv6, Android otomatis MEMBLOKIR IPv6 (tidak bocor),
                // app langsung tahu IPv6 tidak ada dan memakai IPv4 lewat proxy.
                .addDnsServer("198.18.0.2") // dijawab Relay (DNS-over-HTTPS), bukan alamat sementara
                .addDisallowedApplication(packageName)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                builder.setMetered(false)
            }
            // Hanya untuk proxy hasil "Cari IP" IPv6 (IP rumahan itu terbukti punya IPv6): IPv6 ikut lewat proxy.
            // Selain itu IPv6 tetap tidak ditawarkan (diblokir Android, app memakai IPv4).
            if (allowV6) {
                try { builder.addAddress("fd00:198:18::1", 128).addRoute("::", 0) } catch (_: Throwable) {}
            }
            Relay.v6BadUntil = 0L; Relay.v6Fails = 0
            useV6 = allowV6
            Relay.allowAAAA = allowV6
            Relay.clearDnsCache()
            // jaringan lokal (router WiFi, printer, dsb.) tidak usah lewat proxy
            if (Build.VERSION.SDK_INT >= 33) {
                try {
                    for ((a, n) in listOf("192.168.0.0" to 16, "10.0.0.0" to 8, "172.16.0.0" to 12, "169.254.0.0" to 16)) {
                        builder.excludeRoute(android.net.IpPrefix(java.net.InetAddress.getByName(a), n))
                    }
                } catch (_: Throwable) {}
            }

            val establishedTun = builder.establish()
            if (establishedTun == null) {
                lastError = "Izin VPN ditolak atau bentrok dengan VPN lain"
                stopAll(keepError = true)
                return START_NOT_STICKY
            }
            tun = establishedTun

            val fd = establishedTun.fd
            if (fd < 0) {
                lastError = "FD VPN tidak valid"
                stopAll(keepError = true)
                return START_NOT_STICKY
            }

            Relay.loadProto(getSharedPreferences("proxypidz_prefs", MODE_PRIVATE))
            val configFile = File(cacheDir, "tun.yml")
            // DNS tidak lagi memakai "alamat sementara" (mapdns): pertanyaan DNS (ke 198.18.0.2) lewat tunnel
            // diteruskan ke Relay (SOCKS5 UDP) dan dijawab dengan alamat asli lewat DNS-over-HTTPS.
            // Dengan begitu semua koneksi memakai alamat IPv4 asli, jalur yang jalan di WiFi maupun data seluler.
            configFile.writeText(
                """
                tunnel:
                  mtu: 1500
                  ipv4: 198.18.0.1
                  ipv6: 'fd00:198:18::1'
                socks5:
                  port: ${Relay.PORT}
                  address: 127.0.0.1
                  udp: 'udp'
                misc:
                  log-level: warn
                  udp-read-write-timeout: 30000
                """.trimIndent()
            )

            val started = TProxyService.TProxyStartService(configFile.absolutePath, fd)
            if (!started) {
                lastError = "Tunnel native gagal dijalankan"
                stopAll(keepError = true)
                return START_NOT_STICKY
            }

            running = true
            activeEndpoint = cfg.displayEndpoint()
            activeType = "SOCKS5"
            activeGeo = geoText
            connectedSinceMs = System.currentTimeMillis()
            startForegroundCompat("Aktif")
            notifyStateChanged()
            verifyExit(sessionId)
            heartbeat(sessionId)
            autoOff(sessionId)
        } catch (t: Throwable) {
            lastError = "${t.javaClass.simpleName}: ${Relay.clean(t.message ?: "Gagal memulai tunnel")}"
            stopAll(keepError = true)
        }
        return START_NOT_STICKY
    }

    // Cek akun tiap 5 menit selama tersambung: kalau sesi dimatikan (HP di-kick admin / akun dipakai login di HP lain)
    // atau VIP habis, koneksi diputus. Gangguan jaringan/server tidak memutus koneksi.
    private fun heartbeat(mySession: Int) {
        Thread({
            val prefs = getSharedPreferences("proxypidz_prefs", MODE_PRIVATE)
            while (true) {
                try { Thread.sleep(2 * 60_000L) } catch (_: InterruptedException) { return@Thread }
                if (mySession != sessionId || !running) return@Thread
                try { sendUsage(usageDelta()) } catch (_: Throwable) {}
                val token = prefs.getString("acc_token", "") ?: ""
                if (token.isEmpty()) continue
                var r = try { Backend.post("/api/me", org.json.JSONObject(), token) } catch (_: Throwable) { continue }
                if (mySession != sessionId || !running) return@Thread
                if (r.code == 200) r.json?.let { j -> if (j.has("auto_off")) prefs.edit().putInt("auto_off", j.optInt("auto_off", 3)).apply() }
                // 401 biasa (bukan kick/blokir): sesi hilang di server (mis. server cadangan / sesi diganti). Jangan langsung putus:
                // login ulang diam-diam pakai akun tersimpan. Putus hanya kalau login ulang ditolak (HP lain, VIP habis, dikeluarkan).
                val err0 = r.json?.optString("error") ?: ""
                if (r.code == 401 && err0 != "kicked" && err0 != "blocked") {
                    val u = prefs.getString("acc_user", "") ?: ""
                    val pw = prefs.getString("acc_pass", "") ?: ""
                    if (u.isEmpty() || pw.isEmpty()) continue
                    val dev = try { android.provider.Settings.Secure.getString(contentResolver, android.provider.Settings.Secure.ANDROID_ID) ?: "x" } catch (_: Throwable) { "x" }
                    val l = try { Backend.post("/api/login", org.json.JSONObject().put("username", u).put("password", pw).put("device", dev), "") } catch (_: Throwable) { continue }
                    if (l.code == 200 && l.json != null) {
                        prefs.edit().putString("acc_token", l.json.optString("token")).putLong("acc_until", l.json.optLong("vip_until")).putInt("auto_off", l.json.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                        continue
                    }
                    if (l.code != 401 && l.code != 403) continue   // server/jaringan bermasalah: biarkan tersambung
                    r = l
                }
                val reason = when {
                    r.code == 401 -> if (r.json?.optString("error") == "kicked") Backend.errorText(r) else "Sesi akun berakhir (akun ini login di HP lain). Login ulang untuk melanjutkan."
                    r.code == 403 -> Backend.errorText(r)
                    r.code == 200 && r.json?.optBoolean("active", true) == false -> "Masa VIP kamu sudah habis. Perpanjang lewat web, lalu login lagi."
                    else -> ""
                }
                if (reason.isNotEmpty()) {
                    // dikeluarkan: wajib login ulang dengan mengetik password (password tersimpan dihapus)
                    if (r.code == 401) prefs.edit().remove("acc_token").remove("acc_pass").putString("kick_msg", reason).apply()
                    else prefs.edit().remove("acc_token").putString("kick_msg", reason).apply() // VIP habis: keluar dari akun
                    lastError = reason
                    stopAll(keepError = true)
                    return@Thread
                }
            }
        }, "ProxyPidz-Heartbeat").apply { isDaemon = true }.start()
    }

    // Mati otomatis: koneksi diputus setelah N menit tersambung (diatur admin; 0 = tidak dibatasi), supaya kuota tidak habis
    // karena lupa dimatikan. Batas dibaca ulang tiap 5 dtk, jadi perubahan dari admin ikut berlaku.
    private fun autoOff(mySession: Int) {
        Thread({
            val prefs = getSharedPreferences("proxypidz_prefs", MODE_PRIVATE)
            while (true) {
                try { Thread.sleep(5_000L) } catch (_: InterruptedException) { return@Thread }
                if (mySession != sessionId || !running) return@Thread
                val min = prefs.getInt("auto_off", 3)
                if (min <= 0) continue
                if (System.currentTimeMillis() - connectedSinceMs >= min * 60_000L) {
                    lastError = "Proxy dimatikan otomatis setelah $min menit supaya kuota tidak terbuang. Tekan Sambungkan untuk lanjut."
                    stopAll(keepError = true)
                    return@Thread
                }
            }
        }, "ProxyPidz-AutoOff").apply { isDaemon = true }.start()
    }

    // Cek IP keluar yang sebenarnya lewat relay, supaya UI jujur: kalau gagal, user tahu.
    private fun verifyExit(mySession: Int) {
        Thread({
            // sesi IPv6: tampilkan IP keluar IPv6 (yang dilihat situs lewat IPv6); kalau gagal, pakai IPv4
            // coba sampai 3x (IP residential kadang lambat merespons di awal); jangan buru-buru bilang "mati"
            var ip: String? = null
            for (attempt in 0 until 3) {
                if (mySession != sessionId || !running) return@Thread
                ip = (if (useV6) Relay.upstreamCfg?.let { Relay.exitIp6Via(it, 8000) } else null) ?: Relay.fetchExitIp()
                if (ip != null) break
                if (attempt < 2) try { Thread.sleep(1500) } catch (_: Throwable) {}
            }
            if (mySession != sessionId || !running) return@Thread
            if (ip == null) {
                exitFailed = true
            } else {
                exitFailed = false
                val g = try { Geo.lookupLoose(ip) } catch (_: Throwable) { null }
                if (mySession != sessionId || !running) return@Thread
                exitGeoInfo = g
                exitIp = ip
                exitGeo = g?.formatBadge() ?: ""
            }
            notifyStateChanged()
        }, "ProxyPidz-Verify").apply { isDaemon = true }.start()
    }

    // Foreground service: tanpa notifikasi, ROM seperti ColorOS/MIUI mudah mematikan service
    // di background sehingga koneksi putus sendiri.
    private fun startForegroundCompat(text: String) {
        try {
            I18n.init(this)
            val nm = getSystemService(NotificationManager::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                nm.createNotificationChannel(
                    NotificationChannel(CHANNEL_ID, "Status VPN", NotificationManager.IMPORTANCE_LOW)
                )
            }
            val pi = PendingIntent.getActivity(
                this, 0, Intent(this, MainActivity::class.java),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            val b = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(this, CHANNEL_ID)
            else Notification.Builder(this)
            val n = b.setContentTitle("Proxy Pidz")
                .setContentText(I18n.tr(text))
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentIntent(pi)
                .setOngoing(true)
                .build()
            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
            } else {
                startForeground(NOTIF_ID, n)
            }
        } catch (_: Throwable) {}
    }

    // ---- pemakaian data: dilaporkan ke server (admin bisa lihat MB per user) ----
    @Volatile private var usageLast = 0L
    private fun usageDelta(): Long {
        val total = Relay.rxBytes.get() + Relay.txBytes.get()
        val d = synchronized(this) {
            val x = if (total >= usageLast) total - usageLast else total   // hitungan sempat di-reset
            usageLast = total
            x
        }
        return d
    }
    private fun sendUsage(bytes: Long) {
        if (bytes <= 0) return
        val prefs = getSharedPreferences("proxypidz_prefs", MODE_PRIVATE)
        // catatan lokal "data terpakai hari ini" (tampil di tab Akun)
        synchronized(ProxyVpnService::class.java) {
            val today = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
            val base = if (prefs.getString("use_day", "") == today) prefs.getLong("use_today", 0L) else 0L
            prefs.edit().putString("use_day", today).putLong("use_today", base + bytes).apply()
        }
        // yang gagal terkirim disimpan, ikut di laporan berikutnya
        val pend = prefs.getLong("usage_pending", 0L) + bytes
        prefs.edit().putLong("usage_pending", pend).apply()
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty()) return
        val r = try { Backend.post("/api/usage", org.json.JSONObject().put("bytes", pend), token) } catch (_: Throwable) { return }
        if (r.code == 200) {
            prefs.edit().putLong("usage_pending", (prefs.getLong("usage_pending", 0L) - pend).coerceAtLeast(0L)).apply()
            r.json?.let { j -> if (j.has("auto_off")) prefs.edit().putInt("auto_off", j.optInt("auto_off", 3)).apply() }
        }
    }

    private fun stopAll(keepError: Boolean = false, stopService: Boolean = true) {
        val wasRunning = running
        if (wasRunning) {
            val d = usageDelta()
            Thread({ try { sendUsage(d) } catch (_: Throwable) {} }, "ProxyPidz-Usage").apply { isDaemon = true }.start()
        }
        running = false
        exitIp = ""; exitGeo = ""; exitFailed = false; exitGeoInfo = null
        activeEndpoint = ""
        activeGeo = ""
        activeType = ""
        if (!keepError) lastError = ""
        connectedSinceMs = 0L

        if (wasRunning) {
            try { TProxyService.TProxyStopService() } catch (_: Throwable) {}
        }
        try { tun?.close() } catch (_: Exception) {}
        tun = null
        try { relay?.stop() } catch (_: Exception) {}
        relay = null

        notifyStateChanged()
        if (stopService) {
            try { stopForeground(Service.STOP_FOREGROUND_REMOVE) } catch (_: Throwable) {}
            try { stopSelf() } catch (_: Throwable) {}
        }
    }

    private fun notifyStateChanged() {
        try { sendBroadcast(Intent(ACTION_STATE_CHANGED).setPackage(packageName)) } catch (_: Throwable) {}
    }

    override fun onRevoke() { stopAll() }
    override fun onDestroy() { stopAll(); super.onDestroy() }
}
