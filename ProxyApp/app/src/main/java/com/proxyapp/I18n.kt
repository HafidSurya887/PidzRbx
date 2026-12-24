package com.proxyapp

import android.app.AlertDialog
import android.content.Context
import android.content.DialogInterface
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import java.util.WeakHashMap

/**
 * Bahasa app: Indonesia (asli), English, 中文.
 *
 * Semua teks di kode tetap bahasa Indonesia. Lapisan ini menerjemahkan teks yang TAMPIL di layar:
 *  - kamus kalimat persis (assets/i18n.txt, blok "= ..."),
 *  - pola untuk teks berisi angka/nama ("~ regex"),
 *  - potongan kalimat di dalam pesan panjang ("> ...").
 * Isian pengguna, IP, nama kota/ISP tidak pernah diterjemahkan (tidak ada di kamus).
 * View bertanda tag NO_TR (mis. laporan Diagnosa) dibiarkan apa adanya.
 */
object I18n {
    const val NO_TR = "noTr"
    @Volatile var lang = "id"
        private set

    private val exact = HashMap<String, Array<String>>()
    private val rules = ArrayList<Triple<Regex, String, String>>()
    private val phrases = ArrayList<Pair<String, Array<String>>>()
    private var loaded = false

    fun init(ctx: Context) {
        lang = ctx.getSharedPreferences("proxypidz_prefs", Context.MODE_PRIVATE).getString("lang", "id") ?: "id"
        load(ctx)
    }

    fun setLang(ctx: Context, l: String) {
        lang = if (l in setOf("id", "en", "zh")) l else "id"
        ctx.getSharedPreferences("proxypidz_prefs", Context.MODE_PRIVATE).edit().putString("lang", lang).apply()
        load(ctx)
    }

    @Synchronized private fun load(ctx: Context) {
        if (loaded) return
        try {
            val txt = ctx.assets.open("i18n.txt").bufferedReader(Charsets.UTF_8).use { it.readText() }
            parse(txt)
            loaded = true
        } catch (_: Throwable) {}
    }

    /** Format: blok dipisah baris kosong. Baris pertama "= teks", "~ regex", atau "> potongan"; lalu "en: ..." dan "zh: ...". */
    fun parse(txt: String) {
        exact.clear(); rules.clear(); phrases.clear()
        for (block in txt.replace("\r", "").split(Regex("\n\\s*\n"))) {
            val lines = block.lines().filter { it.isNotBlank() && !it.startsWith("#") }
            if (lines.isEmpty()) continue
            val head = lines[0]
            if (head.length < 3) continue
            val key = head.substring(2).replace("\\n", "\n")
            val en = lines.firstOrNull { it.startsWith("en: ") }?.substring(4)?.replace("\\n", "\n") ?: continue
            val zh = lines.firstOrNull { it.startsWith("zh: ") }?.substring(4)?.replace("\\n", "\n") ?: en
            when (head[0]) {
                '=' -> exact[key] = arrayOf(en, zh)
                '~' -> try { rules.add(Triple(Regex("^$key$"), en, zh)) } catch (_: Throwable) {}
                '>' -> phrases.add(key to arrayOf(en, zh))
            }
        }
        phrases.sortByDescending { it.first.length }
    }

    private fun pick(a: Array<String>): String = if (lang == "zh") a[1] else a[0]

    /** Terjemahkan satu teks tampilan. Bahasa Indonesia = teks asli. */
    fun tr(s: String?): String {
        if (s == null) return ""
        if (lang == "id" || s.isBlank()) return s
        if (!s.contains('\n')) return line(s)
        return s.split('\n').joinToString("\n") { line(it) }
    }

    private fun line(s: String): String {
        if (s.isBlank()) return s
        exact[s]?.let { return pick(it) }
        // spasi depan/belakang dipertahankan
        val t = s.trim()
        if (t != s) exact[t]?.let { return s.replace(t, pick(it)) }
        for ((re, en, zh) in rules) {
            val m = re.matchEntire(t) ?: continue
            var out = if (lang == "zh") zh else en
            for (i in m.groupValues.size - 1 downTo 1) out = out.replace("$$i", m.groupValues[i])
            // sisa kalimat yang ikut tertangkap (mis. ", oktet terdekat: 2 sama") ikut diterjemahkan
            out = phr(out)
            return if (t != s) s.replace(t, out) else out
        }
        return phr(s)
    }

    private fun phr(s: String): String {
        var out = s
        for ((p, v) in phrases) if (out.contains(p)) out = out.replace(p, pick(v))
        return out
    }

    // ---- terjemahan otomatis seluruh tampilan ----
    // simpan teks asli tiap TextView supaya bisa kembali ke bahasa Indonesia / diterjemahkan ulang
    private class Mem(var orig: String, var shown: String, var origHint: String?, var shownHint: String?, var lang: String = "")
    private val mem = WeakHashMap<TextView, Mem>()

    fun applyTree(v: View?) {
        if (v == null) return
        if (v.tag == NO_TR) return
        if (v is TextView) applyText(v)
        if (v is ViewGroup) for (i in 0 until v.childCount) applyTree(v.getChildAt(i))
    }

    private fun applyText(tv: TextView) {
        val cur = tv.text?.toString() ?: ""
        val hint = tv.hint?.toString()
        var m = mem[tv]
        if (m == null) { m = Mem(cur, cur, hint, hint); mem[tv] = m }
        // tidak ada yang berubah sejak terakhir (teks, petunjuk, bahasa) -> lewati, hemat baterai
        else if (m.lang == lang && cur == m.shown && hint == m.shownHint) return
        m.lang = lang
        // teks diubah kode sejak terakhir diterjemahkan -> itu teks asli yang baru
        if (cur != m.shown) m.orig = cur
        if (hint != m.shownHint) m.origHint = hint
        if (tv !is EditText) {
            val want = tr(m.orig)
            if (want != cur) tv.text = want
            m.shown = want
        } else m.shown = cur
        val h = m.origHint
        if (h != null) {
            val wantH = tr(h)
            if (wantH != hint) tv.hint = wantH
            m.shownHint = wantH
        }
    }
}

/** Pengganti Toast.makeText yang ikut bahasa app. */
object LToast {
    fun makeText(c: Context, s: CharSequence, d: Int): Toast = Toast.makeText(c, I18n.tr(s.toString()), d)
    fun makeText(c: Context, res: Int, d: Int): Toast = Toast.makeText(c, I18n.tr(c.getString(res)), d)
}

/** Pengganti AlertDialog.Builder yang ikut bahasa app (judul, pesan, tombol, daftar pilihan). */
class LAlert(ctx: Context) : AlertDialog.Builder(ctx) {
    override fun setTitle(title: CharSequence?): AlertDialog.Builder = super.setTitle(title?.let { I18n.tr(it.toString()) })
    override fun setMessage(message: CharSequence?): AlertDialog.Builder = super.setMessage(message?.let { I18n.tr(it.toString()) })
    override fun setPositiveButton(text: CharSequence?, listener: DialogInterface.OnClickListener?): AlertDialog.Builder =
        super.setPositiveButton(text?.let { I18n.tr(it.toString()) }, listener)
    override fun setNegativeButton(text: CharSequence?, listener: DialogInterface.OnClickListener?): AlertDialog.Builder =
        super.setNegativeButton(text?.let { I18n.tr(it.toString()) }, listener)
    override fun setNeutralButton(text: CharSequence?, listener: DialogInterface.OnClickListener?): AlertDialog.Builder =
        super.setNeutralButton(text?.let { I18n.tr(it.toString()) }, listener)
    override fun setItems(items: Array<out CharSequence>?, listener: DialogInterface.OnClickListener?): AlertDialog.Builder =
        super.setItems(items?.map { I18n.tr(it.toString()) as CharSequence }?.toTypedArray(), listener)
}
