package com.proxyapp

import android.Manifest
import android.app.Activity
import android.content.BroadcastReceiver
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.VpnService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.*
import java.util.concurrent.Executors
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicInteger

class MainActivity : Activity() {

    data class ProxyRow(
        var cfg: ProxyConfig,
        @Volatile var geo: GeoInfo? = null,
        val v6: Boolean = false   // proxy ini dipilih sebagai IPv6 -> VPN ikut meneruskan IPv6
    )

    // ---- warna (tema terang / gelap; dipilih di Setting) ----
    private var isDark = false
    // tema terang: 3 tingkat jelas & bersih (latar lembut < kartu < elevated putih), tidak menyilaukan
    private var colBg = Color.parseColor("#E7EBF2")        // latar lembut (abu-biru tipis)
    private var colCard = Color.parseColor("#F5F7FB")       // kartu hampir putih (pop lembut di atas latar)
    private var colCardElevated = Color.parseColor("#FFFFFF") // elevated/chip aktif putih (paling menonjol)
    private var colStroke = Color.parseColor("#D7DDE7")
    private var colPrimary = Color.parseColor("#2F6BEA")
    private var colIndigoDark = Color.parseColor("#EAEEF5")
    private var colLime = Color.parseColor("#25B07A")
    private var colAccentCyan = Color.parseColor("#2F6BEA")
    private var colOnPrimary = Color.parseColor("#FFFFFF")
    private var colSuccess = Color.parseColor("#25B07A")
    private var colWarning = Color.parseColor("#C77D0A")
    private var colDanger = Color.parseColor("#E5484D")
    private var colTextPrimary = Color.parseColor("#1B2434")
    private var colTextSecondary = Color.parseColor("#55627A")
    private var colTextMuted = Color.parseColor("#7D8A9E")
    // warna tambahan (latar lembut) yang berbeda di tema gelap
    private fun tc(light: String, dark: String): Int = Color.parseColor(if (isDark) dark else light)

    private fun themePref(): String = prefs.getString("theme", "dark") ?: "dark"
    private fun applyThemeColors() {
        val t = themePref()
        isDark = when (t) {
            "dark" -> true
            "system" -> (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES
            else -> false
        }
        if (!isDark) return
        // Palet desain baru (Material 3 "liquid glass" gelap)
        colBg = Color.parseColor("#11131A")             // surface/background
        colCard = Color.parseColor("#1D1F27")           // surface-container
        colCardElevated = Color.parseColor("#282A31")   // surface-container-high
        colStroke = Color.parseColor("#2E313D")         // outline-variant
        colPrimary = Color.parseColor("#5F8BFF")        // primary-container (tombol terisi)
        colIndigoDark = Color.parseColor("#191B22")     // surface-container-low (bg dalam)
        colLime = Color.parseColor("#4ADE80")           // success
        colAccentCyan = Color.parseColor("#B3C5FF")     // primary (teks/ikon aksen)
        colOnPrimary = Color.parseColor("#00174A")      // on-primary-container (teks di tombol)
        colSuccess = Color.parseColor("#4ADE80")
        colWarning = Color.parseColor("#FBBF24")
        colDanger = Color.parseColor("#F26A6E")
        colTextPrimary = Color.parseColor("#E2E2EC")    // on-surface
        colTextSecondary = Color.parseColor("#C3C6D6")  // on-surface-variant
        colTextMuted = Color.parseColor("#8D909F")      // outline
    }


    private lateinit var inputIp: EditText
    private lateinit var diLogin: EditText
    private lateinit var diPass: EditText
    private lateinit var diCity: EditText
    private lateinit var diAsn: EditText
    private lateinit var btnLogout: View
    private lateinit var tvAccount: TextView
    private lateinit var tvVipPill: TextView
    private lateinit var pageAkun: ScrollView
    private lateinit var pageSetting: ScrollView
    private var settingBox: LinearLayout? = null
    private lateinit var tvAvatar: TextView
    private lateinit var tvName: TextView
    private lateinit var tvVipState: TextView
    private lateinit var tvVipLeft: TextView
    private lateinit var tvVipUntil: TextView
    private lateinit var btnDi: TextView
    private lateinit var btnCountry: TextView
    private var diCc = "id"
    private var lastMode = "manual"
    private var matchMode = "cocok" // "cocok" (ketat) atau "fleksi" (ASN utama, sisanya boleh beda)
    private lateinit var tvTarget: TextView
    private lateinit var targetRows: LinearLayout
    private lateinit var tvTCountry: TextView
    private lateinit var tvTProv: TextView
    private lateinit var tvTCity: TextView
    private lateinit var tvTAsn: TextView
    private lateinit var tvTZip: TextView
    private lateinit var tvModeHint: TextView
    private lateinit var chipCocok: TextView
    private lateinit var chipCepat: TextView
    private lateinit var tvProtoLine: TextView
    private val protoChips = ArrayList<Pair<Int, TextView>>()
    private var tvProtoHint: TextView? = null
    private var targetGeo: GeoInfo? = null
    private var targetIp = ""
    private var targetRaw: GeoInfo? = null                       // lokasi target menurut ip-api saja (nama kota yang biasanya dikenal provider)
    private var targetSrcs: List<Pair<String, GeoInfo>> = emptyList()   // lokasi target menurut tiap database
    private val geoPick = HashMap<String, GeoInfo>()             // lokasi target yang dipilih manual, per IP
    private lateinit var tvTargetSrc: TextView
    private lateinit var dbHeaderWrap: LinearLayout
    private lateinit var dbDetails: LinearLayout
    private lateinit var dbChevron: TextView
    private val lookupHandler = Handler(Looper.getMainLooper())

    private val diCountries = listOf(
        "Indonesia" to "id", "Singapura" to "sg", "Malaysia" to "my", "Thailand" to "th",
        "Vietnam" to "vn", "Filipina" to "ph", "Jepang" to "jp", "Korea Selatan" to "kr",
        "India" to "in", "Hong Kong" to "hk", "Australia" to "au", "Inggris" to "gb",
        "Jerman" to "de", "Prancis" to "fr", "Belanda" to "nl", "Amerika Serikat" to "us",
        "Kanada" to "ca", "Brasil" to "br", "Turki" to "tr", "UEA" to "ae",
        "Acak (semua negara)" to ""
    )
    private val idCities = listOf(
        "jakarta", "surabaya", "bandung", "medan", "semarang", "makassar", "palembang",
        "tangerang", "depok", "bekasi", "bogor", "batam", "pekanbaru", "balikpapan",
        "samarinda", "banjarmasin", "pontianak", "denpasar", "malang", "yogyakarta",
        "manado", "padang", "jambi", "surakarta", "mataram", "kupang", "ambon", "jayapura"
    )
    private lateinit var btnCheck: TextView
    private lateinit var btnConnect: PowerView
    private lateinit var tvDownRate: TextView
    private lateinit var tvUpRate: TextView
    private lateinit var tvTotal: TextView
    private lateinit var spark: SparkView
    private var lastRx = 0L
    private var lastTx = 0L
    private lateinit var statusHeader: TextView
    private lateinit var chipStatus: TextView
    private lateinit var chipMode: TextView
    private lateinit var connectHint: TextView
    private lateinit var tvIp: TextView
    private lateinit var tvLoc: TextView
    private lateinit var tvDuration: TextView
    private lateinit var tvDown: TextView
    private lateinit var tvUp: TextView
    private lateinit var noticeCard: LinearLayout
    private lateinit var noticeTitle: TextView
    private lateinit var noticeText: TextView
    private lateinit var pageKoneksi: ScrollView
    private lateinit var pageCari: ScrollView
    private lateinit var pageHunt: ScrollView
    private lateinit var inputIp2: EditText
    private lateinit var tvSum2: TextView
    private val fontMed: Typeface by lazy {
        try { Typeface.createFromAsset(assets, "fonts/pp_medium.ttf") } catch (e: Exception) { Typeface.create("sans-serif-medium", Typeface.NORMAL) }
    }
    private val fontBold: Typeface by lazy {
        try { Typeface.createFromAsset(assets, "fonts/pp_bold.ttf") } catch (e: Exception) { Typeface.create("sans-serif-medium", Typeface.BOLD) }
    }
    private var navIndicator: View? = null
    private var navRow: LinearLayout? = null
    private var navCur = 0
    private var navAnim: android.animation.ValueAnimator? = null
    private val navBoxes = ArrayList<LinearLayout>()
    private val navIcons = ArrayList<ImageView>()
    private val navLabels = ArrayList<TextView>()
    private var pinnedNotice: Pair<String, String>? = null
    // IP keluar yang diharapkan (hasil Cari IP yang dipilih); kosong = tidak dicek
    private var expectIp = ""
    private var ipWarned = false
    private lateinit var listContainer: LinearLayout
    private lateinit var emptyState: LinearLayout

    private var selectedRow: ProxyRow? = null
    private var pendingRow: ProxyRow? = null
    private var isChecking = false
    // jumlah kartu yang sedang diperiksa lewat tombol Hubungkan; selama >0 daftar tidak digambar ulang supaya kartu tidak hilang saat diketuk
    @Volatile private var candVerifying = 0
    private val ui = Handler(Looper.getMainLooper())
    @Volatile private var themeSwitching = false

    private val prefs by lazy { getSharedPreferences("proxypidz_prefs", Context.MODE_PRIVATE) }

    private val stateReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            updateConnectionUi()
            checkKickedOut()
        }
    }

    // selama app terbuka: cek status akun tiap 20 detik (di-kick admin / VIP habis -> langsung ke layar login)
    private val sessionPoll = object : Runnable {
        override fun run() {
            checkSessionAlive()
            ui.postDelayed(this, 20_000L)
        }
    }

    private val ticker = object : Runnable {
        override fun run() {
            updateTrafficAndTimer()
            if (I18n.lang != "id") I18n.applyTree(rootFrame)
            ui.postDelayed(this, 1000)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        try { applyThemeColors() } catch (_: Throwable) { isDark = false }
        try { setTheme(if (isDark) android.R.style.Theme_Material_NoActionBar else android.R.style.Theme_Material_Light_NoActionBar) } catch (_: Throwable) {}
        super.onCreate(savedInstanceState)
        // Anti-tiru: kalau APK sudah di-crack / di-tanda tangani ulang, hentikan di sini.
        if (!AppGuard.isOfficial(this)) { showFakeAppScreen(); return }
        Relay.loadProto(prefs)
        // daftar alamat server terbaru dari GitHub (ganti domain tanpa update APK)
        Thread({ try { Backend.loadServers(prefs) } catch (_: Throwable) {} }, "ProxyPidz-Servers").apply { isDaemon = true }.start()
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
        window.statusBarColor = colBg
        window.navigationBarColor = colBg
        try {
            window.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(colBg))
            var flags = window.decorView.systemUiVisibility
            if (!isDark) {
                flags = flags or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) flags = flags or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
            }
            window.decorView.systemUiVisibility = flags
        } catch (_: Throwable) {}

        requestNotificationPermissionIfNeeded()
        I18n.init(this)
        buildUi()

        val savedInput = prefs.getString("last_input", "") ?: ""
        if (savedInput.isNotEmpty()) inputIp.setText(savedInput)
        diLogin.setText(prefs.getString("acc_user", "") ?: "")
        diPass.setText(prefs.getString("acc_pass", "") ?: "")
        diCity.setText(prefs.getString("di_city", "") ?: "")
        diAsn.setText(prefs.getString("di_asn", "") ?: "")
        refreshAccountLabel()
        diCc = prefs.getString("di_cc", "id") ?: "id"
        lastMode = prefs.getString("last_mode", "manual") ?: "manual"
        refreshCountryLabel()
        gate.visibility = if ((prefs.getString("acc_token", "") ?: "").isEmpty()) View.VISIBLE else View.GONE
        gateUser.setText(prefs.getString("acc_user", "") ?: "")
        showLastCrashIfAny()
        updateConnectionUi()
    }

    private fun showLastCrashIfAny() {
        try {
            val f = java.io.File(filesDir, App.CRASH_FILE)
            if (f.exists()) {
                val txt = f.readText().lines().take(6).joinToString("\n")
                f.delete()
                pinnedNotice = Pair("Crash terakhir", txt)
                return
            }
        } catch (_: Throwable) {}

        // Crash native (SIGSEGV/SIGABRT) tidak bisa ditangkap Java; baca alasan proses mati dari sistem
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val am = getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager
                val info = am.getHistoricalProcessExitReasons(packageName, 0, 1).firstOrNull() ?: return
                val lastShown = prefs.getLong("last_exit_ts", 0L)
                if (info.timestamp <= lastShown) return
                prefs.edit().putLong("last_exit_ts", info.timestamp).apply()
                val r = info.reason
                val bad = r == android.app.ApplicationExitInfo.REASON_CRASH ||
                    r == android.app.ApplicationExitInfo.REASON_CRASH_NATIVE ||
                    r == android.app.ApplicationExitInfo.REASON_SIGNALED ||
                    r == android.app.ApplicationExitInfo.REASON_LOW_MEMORY ||
                    r == android.app.ApplicationExitInfo.REASON_ANR
                if (!bad) return
                val name = when (r) {
                    android.app.ApplicationExitInfo.REASON_CRASH -> "CRASH (Java)"
                    android.app.ApplicationExitInfo.REASON_CRASH_NATIVE -> "CRASH NATIVE"
                    android.app.ApplicationExitInfo.REASON_SIGNALED -> "SIGNALED"
                    android.app.ApplicationExitInfo.REASON_LOW_MEMORY -> "LOW MEMORY"
                    else -> "ANR"
                }
                var extra = ""
                try {
                    info.traceInputStream?.use { st ->
                        val bytes = st.readBytes()
                        val sb = StringBuilder()
                        val run = StringBuilder()
                        for (b in bytes) {
                            val c = b.toInt() and 0xff
                            if (c in 32..126) run.append(c.toChar()) else {
                                if (run.length >= 8) sb.append(run).append('\n')
                                run.setLength(0)
                            }
                        }
                        extra = sb.lines()
                            .filter { it.contains("signal", true) || it.contains("abort", true) ||
                                it.contains(".so") || it.contains("JNI", true) || it.contains("Fatal", true) }
                            .take(8).joinToString("\n")
                    }
                } catch (_: Throwable) {}
                pinnedNotice = Pair("Proses mati: $name", ("${info.description ?: ""}\n$extra").trim().take(700))
            }
        } catch (_: Throwable) {}
    }

    override fun onResume() {
        super.onResume()
        val filter = IntentFilter(ProxyVpnService.ACTION_STATE_CHANGED)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(stateReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(stateReceiver, filter)
        }
        refreshNotice(); refreshChatBadge(); refreshBonus()
                updateConnectionUi()
        ui.post(ticker)
        checkAppUpdate()
        checkKickedOut()
        lastSessionCheck = 0L
        ui.post(sessionPoll)
    }

    private var lastUpdateCheck = 0L
    private var updateShowing = false
    private fun curVersionCode(): Int = try {
        @Suppress("DEPRECATION") packageManager.getPackageInfo(packageName, 0).versionCode
    } catch (_: Exception) { 0 }

    private fun appVer(): String = try { "v" + packageManager.getPackageInfo(packageName, 0).versionName } catch (_: Exception) { "v?" }

    private fun checkAppUpdate() {
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty() || updateShowing) return
        val now = System.currentTimeMillis()
        if (now - lastUpdateCheck < 20 * 60 * 1000L) return
        lastUpdateCheck = now
        Thread({
            val info = try { Updater.check(token, curVersionCode()) } catch (_: Throwable) { null }
            if (info != null) runOnUiThread { if (!isFinishing && !updateShowing) showUpdateDialog(info) }
        }, "ProxyPidz-Update").apply { isDaemon = true }.start()
    }

    private fun showUpdateDialog(info: Updater.Info) {
        updateShowing = true
        val dlg = android.app.Dialog(this)
        dlg.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)
        dlg.setCancelable(true)
        dlg.setCanceledOnTouchOutside(false)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(22), dp(20), dp(22), dp(18))
            background = roundedBox(colCard, 22)
        }
        box.addView(TextView(this).apply { text = "Update tersedia"; textSize = 18f; typeface = fontBold; setTextColor(colTextPrimary) })
        box.addView(TextView(this).apply {
            text = "Versi ${info.name.ifEmpty { info.code.toString() }}" + if (info.notes.isNotBlank()) "\n" + info.notes else ""
            textSize = 14f; typeface = fontMed; setTextColor(colTextSecondary); setPadding(0, dp(8), 0, dp(14))
        })
        val status = TextView(this).apply { textSize = 13f; typeface = fontMed; setTextColor(colPrimary); visibility = View.GONE; setPadding(0, 0, 0, dp(10)) }
        box.addView(status)
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val later = TextView(this).apply {
            text = "Nanti"; gravity = Gravity.CENTER; textSize = 15f; typeface = fontMed; setTextColor(colTextSecondary)
            setPadding(0, dp(12), 0, dp(12)); background = roundedBox(tc("#EEF2F8", "#253041"), 14)
            setOnClickListener { dlg.dismiss() }
        }
        val go = TextView(this).apply {
            text = "Update"; gravity = Gravity.CENTER; textSize = 15f; typeface = fontBold; setTextColor(Color.WHITE)
            setPadding(0, dp(12), 0, dp(12)); background = roundedBox(colPrimary, 14)
        }
        // unduh + pasang langsung dari dalam app; kalau gagal, ada pilihan buka di browser
        var busy = false
        var cancelled = false
        var failed = false
        fun say(t: String) { status.visibility = View.VISIBLE; status.text = I18n.tr(t) }
        fun fail(msg: String) {
            busy = false; failed = true
            dlg.setCancelable(true)
            status.setTextColor(colDanger)
            say(msg)
            go.text = I18n.tr("Coba lagi")
            later.text = I18n.tr("Buka di browser")
        }
        later.setOnClickListener {
            if (busy) { cancelled = true; dlg.dismiss(); return@setOnClickListener }
            if (failed) try { startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(info.url))) } catch (_: Exception) {}
            dlg.dismiss()
        }
        go.setOnClickListener {
            if (busy) return@setOnClickListener
            if (!Updater.canInstall(this)) {
                status.setTextColor(colWarning)
                say("Izinkan Proxy Pidz memasang aplikasi (aktifkan \"Izinkan dari sumber ini\"), lalu kembali dan tekan Update lagi.")
                try { startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, android.net.Uri.parse("package:$packageName"))) } catch (_: Exception) {}
                return@setOnClickListener
            }
            busy = true; cancelled = false; failed = false
            dlg.setCancelable(false)
            status.setTextColor(colPrimary)
            go.text = I18n.tr("Mengunduh...")
            later.text = I18n.tr("Batal")
            say("Menyiapkan unduhan...")
            val cur = curVersionCode()
            Thread({
                val f = java.io.File(cacheDir, "update/ProxyPidz.apk")
                try {
                    f.delete()
                    val onProg: (Long, Long) -> Unit = { got, total ->
                        runOnUiThread { if (busy) say(if (total > 0) "Mengunduh ${got * 100 / total}% (${fmtBytes(got)} / ${fmtBytes(total)})" else "Mengunduh ${fmtBytes(got)}") }
                    }
                    // APK diunggah ke web admin -> unduh per potongan; selain itu lewat link (MediaFire / Drive / .apk)
                    if (info.parts > 0) Updater.downloadParts(info, f, { cancelled }, onProg)
                    else Updater.download(info.url, f, { cancelled }, onProg)
                    Updater.verify(this, f, cur)?.let { throw Updater.Bad(it) }
                    runOnUiThread { say("Memasang... tekan \"Update\" / \"Pasang\" di layar berikutnya."); go.text = I18n.tr("Memasang...") }
                    Updater.install(this, f) { err -> runOnUiThread { if (err != null && !isFinishing) fail(err) } }
                } catch (e: Updater.Bad) {
                    if (!cancelled) runOnUiThread { if (!isFinishing) fail(e.message ?: "Gagal") }
                } catch (_: Throwable) {
                    if (!cancelled) runOnUiThread { if (!isFinishing) fail("Unduhan gagal. Cek internet lalu coba lagi.") }
                }
            }, "ProxyPidz-UpdateDl").apply { isDaemon = true }.start()
        }
        row.addView(later, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        row.addView(go, LinearLayout.LayoutParams(0, -2, 1f))
        box.addView(row)
        I18n.applyTree(box)
        dlg.setContentView(box)
        dlg.window?.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
        dlg.window?.setLayout((resources.displayMetrics.widthPixels * 0.88f).toInt(), WindowManager.LayoutParams.WRAP_CONTENT)
        dlg.setOnDismissListener { updateShowing = false }
        dlg.show()
    }

    override fun onPause() {
        super.onPause()
        try { unregisterReceiver(stateReceiver) } catch (_: Exception) {}
        ui.removeCallbacks(ticker)
        ui.removeCallbacks(sessionPoll)
    }

    private fun showFakeAppScreen() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#0E131B"))
            setPadding(dp(32), dp(32), dp(32), dp(32))
        }
        root.addView(TextView(this).apply {
            text = "⛔"; textSize = 56f; gravity = Gravity.CENTER
        })
        root.addView(TextView(this).apply {
            text = "Aplikasi tidak resmi"
            setTextColor(Color.WHITE); textSize = 22f; typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER; setPadding(0, dp(16), 0, dp(10))
        })
        root.addView(TextView(this).apply {
            text = "APK ini sudah dimodifikasi atau dibajak, bukan Proxy Pidz asli. Demi keamanan akunmu, aplikasi dihentikan.\n\nUnduh aplikasi asli hanya dari admin resmi Proxy Pidz."
            setTextColor(Color.parseColor("#A9B4C5")); textSize = 14.5f
            gravity = Gravity.CENTER; setLineSpacing(0f, 1.2f)
        })
        setContentView(root)
    }

    override fun onDestroy() {
        if (MusicService.onChange != null) MusicService.onChange = null
        if (MusicService.onTick != null) MusicService.onTick = null
        super.onDestroy()
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 201)
            }
        }
    }

    private fun dp(v: Int): Int = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics
    ).toInt()

    private fun roundedBox(
        fillColor: Int,
        radiusDp: Int,
        strokeColor: Int = Color.TRANSPARENT,
        strokeWidthDp: Int = 0
    ): GradientDrawable = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        cornerRadius = dp(radiusDp).toFloat()
        setColor(fillColor)
        if (strokeWidthDp > 0) setStroke(dp(strokeWidthDp), strokeColor)
    }

    private fun circle(fill: Int, stroke: Int = Color.TRANSPARENT, strokeDp: Int = 0): GradientDrawable =
        GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(fill)
            if (strokeDp > 0) setStroke(dp(strokeDp), stroke)
        }

    private fun buildUi() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(colBg)
        }
        rootView = root

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(12), dp(16), dp(12))
            // transparan: nyatu dengan latar/wallpaper (tanpa kotak), seperti mockup
        }
        // logo polos tanpa kotak (seperti desain lama)
        header.addView(ImageView(this).apply {
            setImageResource(R.drawable.logo_proxypidz)
            scaleType = ImageView.ScaleType.FIT_CENTER
        }, LinearLayout.LayoutParams(dp(44), dp(44)))
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), 0, 0, 0)
        }
        titleCol.addView(TextView(this).apply {
            text = "Proxy Pidz"
            setTextColor(colTextPrimary)
            textSize = 20f
            typeface = fontBold
        })
        titleCol.addView(TextView(this).apply {
            text = "Residential Proxy"
            setTextColor(colTextSecondary)
            textSize = 12.5f
        })
        header.addView(titleCol, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        tvVipPill = TextView(this).apply {
            text = "Belum login"
            setTextColor(colPrimary)
            textSize = 11.5f
            typeface = fontMed
            setPadding(dp(12), dp(6), dp(12), dp(6))
            background = roundedBox(colCardElevated, 20)
        }
        header.addView(tvVipPill)
        root.addView(header)

        val pages = FrameLayout(this)

        // ---------------- Halaman KONEKSI ----------------
        pageKoneksi = ScrollView(this).apply {
            isFillViewport = true
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        pageKoneksi.addView(buildKoneksiPage())

        // ---------------- Halaman CARI ----------------
        pageCari = ScrollView(this).apply {
            isFillViewport = true
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        pageHunt = ScrollView(this).apply {
            isFillViewport = true
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(4), dp(16), dp(16))
        }
        val accCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(14), dp(14), dp(14))
            background = roundedBox(colCard, 20, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        accCard.addView(TextView(this).apply {
            text = "AKUN"
            setTextColor(colTextSecondary)
            textSize = 11f
            typeface = fontMed
        }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        val diCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(14), dp(14), dp(14))
            background = roundedBox(colCard, 20, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        diCard.addView(TextView(this).apply {
            text = "AKUN VIP"
            setTextColor(colTextSecondary)
            textSize = 11f
            typeface = fontMed
        }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })

        fun diField(h: String, secret: Boolean): EditText = EditText(this).apply {
            hint = h
            setHintTextColor(colTextMuted)
            setTextColor(colTextPrimary)
            textSize = 13.5f
            typeface = Typeface.MONOSPACE
            maxLines = 1
            inputType = if (secret)
                InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            else
                InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = roundedBox(colBg, 12, colStroke, 1)
        }
        diLogin = diField("Username", false)
        diPass = diField("Password", true)
        diCard.addView(diLogin, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        diCard.addView(diPass, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })

        btnCountry = TextView(this).apply {
            setTextColor(colTextPrimary)
            textSize = 13f
            typeface = fontMed
            setPadding(dp(12), dp(11), dp(12), dp(11))
            background = roundedBox(colCardElevated, 12, colStroke, 1)
            setOnClickListener {
                LAlert(this@MainActivity)
                    .setTitle("Pilih negara")
                    .setItems(diCountries.map { it.first }.toTypedArray()) { _, i ->
                        diCc = diCountries[i].second
                        if (diCc != "id") diCity.setText("")
                        refreshCountryLabel()
                    }
                    .show()
            }
        }
        diCard.addView(btnCountry, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })

        val cityRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        diCity = diField("Kota (opsional), mis. balikpapan", false)
        cityRow.addView(diCity, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        cityRow.addView(TextView(this).apply {
            text = "Pilih"
            setTextColor(colAccentCyan)
            textSize = 12.5f
            typeface = fontMed
            setPadding(dp(14), dp(11), dp(14), dp(11))
            background = roundedBox(colCardElevated, 12, colStroke, 1)
            setOnClickListener {
                if (diCc != "id") {
                    LToast.makeText(this@MainActivity, "Daftar kota hanya untuk Indonesia. Ketik manual untuk negara lain.", Toast.LENGTH_SHORT).show()
                } else {
                    LAlert(this@MainActivity)
                        .setTitle("Pilih kota")
                        .setItems(idCities.toTypedArray()) { _, i -> diCity.setText(idCities[i]) }
                        .show()
                }
            }
        })
        diCard.addView(cityRow, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        diAsn = diField("ASN (opsional), mis. 23693", false)
        diAsn.inputType = InputType.TYPE_CLASS_NUMBER
        diCard.addView(diAsn, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        tvAccount = TextView(this).apply {
            setTextColor(colTextSecondary)
            textSize = 12f
        }

        diCard.addView(TextView(this).apply {
            text = "Kosongkan kota dan ASN kalau cukup per negara. Kalau lokasi yang diminta tidak ada, otomatis dicarikan yang lain."
            setTextColor(colTextMuted)
            textSize = 11f
        }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })

        btnDi = TextView(this).apply {
            text = "LOGIN & SAMBUNGKAN"
            gravity = Gravity.CENTER
            setTextColor(colOnPrimary)
            textSize = 13f
            typeface = fontMed
            setPadding(0, dp(12), 0, dp(12))
            background = roundedBox(colPrimary, 12)
            setOnClickListener { connectDi() }
        }
        diCard.addView(btnDi)

        val inputCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(20), dp(20), dp(20))
            background = roundedBox(colCard, 22, colStroke, 1)
            elevation = dp(2).toFloat()
        }

        val inputHeaderRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        inputHeaderRow.addView(TextView(this).apply {
            text = "IP target"
            setTextColor(colTextPrimary)
            textSize = 17f
            typeface = fontMed
        }, LinearLayout.LayoutParams(0, -2, 1f))
        fun smallBtn(t: String, strong: Boolean, onClick: () -> Unit) = TextView(this).apply {
            text = t
            textSize = 13f
            typeface = fontMed
            setTextColor(if (strong) colPrimary else colTextSecondary)
            setPadding(dp(14), dp(7), dp(14), dp(7))
            background = roundedBox(if (strong) tc("#E6EEFD", "#1E2C47") else colCardElevated, 18)
            setOnClickListener { onClick() }
        }
        inputHeaderRow.addView(smallBtn("Tempel", true) { pasteFromClipboard() }, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(8) })
        inputHeaderRow.addView(smallBtn("Hapus", false) { inputIp.setText(""); selectedRow = null })
        inputCard.addView(inputHeaderRow, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(14) })

        inputIp = EditText(this).apply {
            hint = "Contoh: 182.8.179.5"
            setHintTextColor(colTextMuted)
            setTextColor(colTextPrimary)
            textSize = 16f
            typeface = Typeface.create("sans-serif", Typeface.NORMAL)
            minLines = 2
            maxLines = 4
            gravity = Gravity.TOP or Gravity.START
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setPadding(dp(16), dp(14), dp(16), dp(14))
            background = roundedBox(colBg, 16, colStroke, 1)
        }
        inputCard.addView(inputIp, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })

        val targetBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(14), dp(16), dp(14))
            background = roundedBox(colIndigoDark, 16)
        }
        tvTarget = TextView(this).apply {
            text = "Lokasi target akan tampil di sini"
            setTextColor(colTextSecondary)
            textSize = 14f
            setLineSpacing(0f, 1.15f)
        }
        targetBox.addView(tvTarget)
        targetRows = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; visibility = View.GONE }
        fun tRow(label: String): TextView {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(5), 0, dp(5)) }
            r.addView(TextView(this).apply { text = label; setTextColor(colTextSecondary); textSize = 14f }, LinearLayout.LayoutParams(dp(84), -2))
            val v = TextView(this).apply {
                setTextColor(colTextPrimary); textSize = 14.5f
                typeface = fontMed
                gravity = Gravity.END   // nilai rata kanan (seperti mockup)
            }
            r.addView(v, LinearLayout.LayoutParams(0, -2, 1f))
            targetRows.addView(r)
            return v
        }
        tvTCountry = tRow("Negara")
        tvTProv = tRow("Provinsi")
        tvTCity = tRow("Kota")
        tvTAsn = tRow("ASN")
        tvTZip = tRow("Kode pos")
        targetBox.addView(targetRows)
        // accordion "Lokasi beda? Cek 3 database" (seperti mockup)
        dbHeaderWrap = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            setPadding(0, dp(12), 0, 0); visibility = View.GONE
            setOnClickListener { toggleDb() }
        }
        dbHeaderWrap.addView(TextView(this).apply {
            text = "Lokasi beda? Cek 3 database"; setTextColor(colAccentCyan); textSize = 13.5f; typeface = fontMed
        }, LinearLayout.LayoutParams(0, -2, 1f))
        dbChevron = TextView(this).apply { text = "\u2304"; setTextColor(colAccentCyan); textSize = 18f; typeface = fontMed }
        dbHeaderWrap.addView(dbChevron)
        tvTargetSrc = TextView(this).apply {
            textSize = 13f; setTextColor(colTextSecondary); setLineSpacing(0f, 1.15f)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            setOnClickListener { pickTargetLoc() }
        }
        dbDetails = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; visibility = View.GONE
            setPadding(0, dp(10), 0, 0)
        }
        dbDetails.addView(LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = roundedBox(colCard, 12, colStroke, 1)
            addView(tvTargetSrc)
        })
        targetBox.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)).apply { topMargin = dp(10) })
        targetBox.addView(dbHeaderWrap)
        targetBox.addView(dbDetails)
        inputCard.addView(targetBox, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(16) })

        inputCard.addView(TextView(this).apply {
            text = "Cara memilih proxy"
            setTextColor(colTextSecondary)
            textSize = 13f
            typeface = fontMed
        }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        val seg = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(4), dp(4), dp(4), dp(4))
            background = roundedBox(colCardElevated, 16)
        }
        fun segBtn(t: String, key: String): TextView = TextView(this).apply {
            text = t
            gravity = Gravity.CENTER
            textSize = 14f
            typeface = fontMed
            setPadding(0, dp(11), 0, dp(11))
            setOnClickListener { matchMode = key; prefs.edit().putString("match_mode", key).apply(); refreshModeChips() }
        }
        chipCocok = segBtn("Tercocok", "cocok")
        chipCepat = segBtn("Fleksibel", "fleksi")
        seg.addView(chipCocok, LinearLayout.LayoutParams(0, -2, 1f))
        seg.addView(chipCepat, LinearLayout.LayoutParams(0, -2, 1f))
        inputCard.addView(seg, LinearLayout.LayoutParams(-1, -2))
        tvModeHint = TextView(this).apply {
            setTextColor(colTextSecondary)
            textSize = 13f
            setLineSpacing(0f, 1.15f)
        }
        inputCard.addView(tvModeHint, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8); bottomMargin = dp(18) })
        matchMode = if (prefs.getString("match_mode", "cocok") == "cocok") "cocok" else "fleksi"
        refreshModeChips()


        inputIp.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun onTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun afterTextChanged(e: android.text.Editable?) {
                lookupHandler.removeCallbacksAndMessages(null)
                if (!searching && candBox.childCount > 0) { candBox.removeAllViews(); statusHeader.text = "Status"; emptyState.visibility = View.VISIBLE }
                val ip = extractTargetIp(e?.toString() ?: "")
                if (ip == null) { targetGeo = null; targetRaw = null; targetIp = ""; targetSrcs = emptyList(); dbHeaderWrap.visibility = View.GONE; dbDetails.visibility = View.GONE; showTarget(null, "Lokasi target akan tampil di sini"); return }
                lookupHandler.postDelayed({ lookupTarget(ip) }, 600)
            }
        })

        btnCheck = TextView(this).apply {
            text = "Sambungkan"
            gravity = Gravity.CENTER
            setTextColor(colOnPrimary)
            textSize = 16f
            typeface = fontMed
            setPadding(0, dp(15), 0, dp(15))
            background = roundedBox(colPrimary, 16)
            setOnClickListener { onConnectClicked() }
        }
        inputCard.addView(btnCheck)
        val content2 = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(4), dp(16), dp(16))
        }
        // ---------------- Halaman CARI IP (terpisah dari Target) ----------------
        val huntBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(20), dp(20), dp(20))
            background = roundedBox(colCard, 22, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        val huntHeader = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        huntHeader.addView(TextView(this).apply { text = "Cari IP"; setTextColor(colTextPrimary); textSize = 17f; typeface = fontMed }, LinearLayout.LayoutParams(0, -2, 1f))
        huntHeader.addView(smallBtn("Tempel", true) { pasteFromClipboard() }, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(8) })
        huntHeader.addView(smallBtn("Hapus", false) { inputIp.setText(""); selectedRow = null })
        huntBox.addView(huntHeader, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        inputIp2 = EditText(this).apply {
            hint = "Tempel IP target, contoh: 182.8.179.5"
            setHintTextColor(colTextMuted); setTextColor(colTextPrimary); textSize = 16f
            typeface = Typeface.MONOSPACE
            letterSpacing = 0.02f
            minLines = 1; maxLines = 3
            gravity = Gravity.TOP or Gravity.START
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setPadding(dp(16), dp(12), dp(16), dp(12))
            background = roundedBox(colBg, 16, colStroke, 1)
        }
        huntBox.addView(inputIp2, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        val sumRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        sumRow.addView(iconView(R.drawable.ic_location, colPrimary).apply { }, LinearLayout.LayoutParams(dp(16), dp(16)).apply { rightMargin = dp(6); topMargin = dp(1) })
        tvSum2 = TextView(this).apply { text = "Lokasi target akan tampil di sini"; setTextColor(colTextSecondary); textSize = 13f; setLineSpacing(0f, 1.15f) }
        sumRow.addView(tvSum2, LinearLayout.LayoutParams(0, -2, 1f))
        huntBox.addView(sumRow, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(14) })
        // dua kolom IP (Target dan Cari IP) dijaga selalu sama
        inputIp2.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun onTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun afterTextChanged(e: android.text.Editable?) { val t = e?.toString() ?: ""; if (inputIp.text.toString() != t) inputIp.setText(t) }
        })
        inputIp.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun onTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun afterTextChanged(e: android.text.Editable?) { val t = e?.toString() ?: ""; if (inputIp2.text.toString() != t) inputIp2.setText(t) }
        })
        val huntCard = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(12), dp(16), dp(12))
            background = roundedBox(colIndigoDark, 16, colStroke, 1)
            setOnClickListener { showHuntDialog() }
        }
        val huntCol = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        huntCol.addView(TextView(this).apply { text = "Mode pencarian"; textSize = 12f; typeface = fontMed; setTextColor(colTextSecondary) })
        tvHuntTitle = TextView(this).apply { textSize = 16f; typeface = fontBold; setTextColor(colTextPrimary); setPadding(0, dp(2), 0, 0) }
        tvHuntDesc = TextView(this).apply { textSize = 12f; setTextColor(colTextSecondary); setLineSpacing(0f, 1.15f) }
        huntCol.addView(tvHuntTitle); huntCol.addView(tvHuntDesc)
        huntCard.addView(huntCol, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(10) })
        huntCard.addView(TextView(this).apply {
            text = "Ganti"; textSize = 13f; typeface = fontMed; setTextColor(colAccentCyan)
            setPadding(dp(14), dp(7), dp(14), dp(7))
            background = roundedBox(colCardElevated, 20)   // pil "Ganti" seperti mockup
        })
        huntBox.addView(huntCard, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        huntBox.addView(buildCustomBox(), LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        // mode Akurat: hasil koreksi lokasi IP target (dari 3 database)
        akuratNote = TextView(this).apply {
            visibility = View.GONE; textSize = 12.5f; setTextColor(colTextPrimary); setLineSpacing(0f, 1.15f)
            setPadding(dp(14), dp(10), dp(14), dp(10)); background = roundedBox(colCard, 14, colWarning, 1)
        }
        huntBox.addView(akuratNote, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        // intensitas pencarian: makin tinggi makin lama dan makin banyak IP diperiksa
        val intenRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; background = roundedBox(colCardElevated, 16, colStroke, 1); setPadding(dp(4), dp(4), dp(4), dp(4)) }
        val intenViews = ArrayList<Pair<String, TextView>>()
        fun refreshInten() {
            val cur = prefs.getString("intensity", "seimbang") ?: "seimbang"
            for ((k, v) in intenViews) {
                val on = k == cur
                v.setTextColor(if (on) colPrimary else colTextSecondary)
                v.background = if (on) roundedBox(colCard, 12, colStroke, 1) else null
            }
        }
        for ((k, label) in listOf("cepat" to "Cepat", "seimbang" to "Seimbang", "maks" to "Maksimal")) {
            val tv = TextView(this).apply {
                text = label; gravity = Gravity.CENTER; textSize = 13.5f; typeface = fontMed
                setPadding(0, dp(9), 0, dp(9))
                setOnClickListener { prefs.edit().putString("intensity", k).apply(); refreshInten() }
            }
            intenViews.add(k to tv)
            intenRow.addView(tv, LinearLayout.LayoutParams(0, -2, 1f))
        }
        refreshInten()
        huntBox.addView(TextView(this).apply { text = "Intensitas pencarian"; textSize = 12.5f; typeface = fontMed; setTextColor(colTextSecondary) }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12); bottomMargin = dp(6) })
        huntBox.addView(intenRow, LinearLayout.LayoutParams(-1, -2))
        huntMode = when (val hm = prefs.getString("hunt_mode", "smart") ?: "smart") {
            "akuratp", "v6", "country" -> "akurat"   // mode yang dihapus/digabung
            "full", "auto" -> "smart"                // Ultimate (auto) digabung ke Smart
            else -> hm
        }
        refreshHunt()
        btnList = TextView(this).apply {
            text = "Cari IP"
            gravity = Gravity.CENTER
            setTextColor(colPrimary)
            textSize = 15f
            typeface = fontMed
            setPadding(0, dp(13), 0, dp(13))
            background = roundedBox(tc("#E6EEFD", "#1E2C47"), 16)
            setOnClickListener {
                if (searching) { stopSearch = true; text = "Menghentikan..."; return@setOnClickListener }
                val tip = extractTargetIp(inputIp.text.toString())
                if (huntMode == "custom" && tip == null) {
                    if ((prefs.getString("c_cc", "") ?: "").length != 2) LToast.makeText(this@MainActivity, "Pilih negara dulu", Toast.LENGTH_SHORT).show()
                    else searchCandidates("")
                } else if (tip == null) LToast.makeText(this@MainActivity, "Tempel IP target dulu", Toast.LENGTH_SHORT).show()
                else searchCandidates(tip)
            }
        }
        huntBox.addView(btnList, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        content2.addView(huntBox, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(16) })
        content.addView(inputCard, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(16) })
        statusHeader = TextView(this).apply {
            text = "Status"
            setTextColor(colTextSecondary)
            textSize = 13f
            typeface = fontMed
        }
        content2.addView(statusHeader, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8); leftMargin = dp(4) })

        emptyState = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(20), dp(22), dp(20), dp(22))
            background = roundedBox(colCard, 22, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        emptyState.addView(TextView(this).apply {
            text = "Tempel IP target, pilih mode, lalu tekan Cari IP"
            setTextColor(colTextPrimary)
            textSize = 15f
            typeface = fontMed
            gravity = Gravity.CENTER
        })
        emptyState.addView(TextView(this).apply {
            text = "Negara, provinsi, kota, dan ASN mengikuti IP yang kamu tempel."
            setTextColor(colTextSecondary)
            textSize = 13f
            gravity = Gravity.CENTER
            setLineSpacing(0f, 1.15f)
            setPadding(0, dp(6), 0, 0)
        })
        content2.addView(emptyState)

        candBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        content2.addView(candBox)
        listContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        content2.addView(listContainer)
        pageHunt.addView(content2)
        pageCari.addView(content)

        pageAkun = ScrollView(this).apply {
            isFillViewport = true
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        pageAkun.addView(buildAkunPage())
        pageSetting = ScrollView(this).apply {
            isFillViewport = true
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        pageSetting.addView(LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; settingBox = this })
        buildSettingsPage()
        for (pg in listOf(pageKoneksi, pageCari, pageHunt, pageAkun, pageSetting)) { pg.clipToPadding = false; pg.setPadding(0, 0, 0, dp(64)) }
        pages.addView(pageKoneksi, FrameLayout.LayoutParams(-1, -1))
        pages.addView(pageCari, FrameLayout.LayoutParams(-1, -1))
        pages.addView(pageHunt, FrameLayout.LayoutParams(-1, -1))
        pages.addView(pageAkun, FrameLayout.LayoutParams(-1, -1))
        pages.addView(pageSetting, FrameLayout.LayoutParams(-1, -1))
        root.addView(pages, LinearLayout.LayoutParams(-1, 0, 1f))

        // beri ruang bawah supaya konten tidak tertutup menu mengambang
        for (sv in listOf(pageKoneksi, pageCari, pageHunt, pageAkun, pageSetting)) {
            sv.clipToPadding = false
            sv.setPadding(sv.paddingLeft, sv.paddingTop, sv.paddingRight, dp(96))
        }

        val frame = FrameLayout(this)
        rootFrame = frame
        frame.addView(root, FrameLayout.LayoutParams(-1, -1))
        // menu bawah sebagai overlay mengambang di atas konten
        frame.addView(buildBottomNav(), FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM))
        // tombol Asisten CS mengambang (di atas menu bawah, tertutup layar login)
        fab = FrameLayout(this).apply {
            background = circle(colPrimary)
            elevation = dp(8).toFloat()
            setOnClickListener { showCs() }
            contentDescription = "Asisten CS"
            addView(ImageView(context).apply { setImageResource(R.drawable.ic_chat) }, FrameLayout.LayoutParams(dp(26), dp(26), Gravity.CENTER))
        }
        fabBadge = TextView(this).apply {
            setTextColor(Color.WHITE); textSize = 10.5f; typeface = fontBold; gravity = Gravity.CENTER
            background = circle(colDanger, Color.WHITE, 2)
            tag = I18n.NO_TR
            visibility = View.GONE
            elevation = dp(9).toFloat()
        }
        frame.addView(fab, FrameLayout.LayoutParams(dp(54), dp(54), Gravity.BOTTOM or Gravity.END).apply { rightMargin = dp(20); bottomMargin = dp(112) })
        frame.addView(fabBadge, FrameLayout.LayoutParams(dp(22), dp(22), Gravity.BOTTOM or Gravity.END).apply { rightMargin = dp(16); bottomMargin = dp(150) })
        // di Target & Cari IP tombol CS menyingkir saat halaman digeser ke bawah (supaya tidak menutupi tombol Hubungkan / hasil)
        for (pg in listOf(pageCari, pageHunt)) pg.setOnScrollChangeListener { _, _, y, _, _ -> updateFab() }
        gate = buildGate()
        frame.addView(gate, FrameLayout.LayoutParams(-1, -1))
        setContentView(frame)
        // habis ganti tema: kembali ke tab Setting
        if (prefs.getBoolean("reopen_setting", false)) { prefs.edit().remove("reopen_setting").apply(); showPage(4) } else showPage(0)
        try { applyWallpaper() } catch (_: Throwable) {}
        // bahasa: terjemahkan tampilan sekarang, lalu setiap kali tata letak berubah (teks baru dari kode)
        I18n.applyTree(frame)
        frame.viewTreeObserver.addOnGlobalLayoutListener { if (I18n.lang != "id") I18n.applyTree(frame) }
    }

    private var rootFrame: FrameLayout? = null
    private val appSig: String by lazy { AppGuard.sigHash(this) }
    private var rootView: LinearLayout? = null
    private var wallpaperView: ImageView? = null
    private var wallpaperScrim: View? = null
    private var musicBox: LinearLayout? = null
    private var musicShowAll = false
    private var refCodeView: TextView? = null
    private var coinsView: TextView? = null
    private var verifyCheck: View? = null
    private var musicSeek: android.widget.SeekBar? = null
    private var musicElapsed: TextView? = null
    private var musicDur: TextView? = null
    @Volatile private var musicSeekDragging = false

    private fun vec(res: Int, color: Int, sizeDp: Int = 18): android.graphics.drawable.Drawable {
        val d = resources.getDrawable(res, theme).mutate()
        d.setTint(color)
        d.setBounds(0, 0, dp(sizeDp), dp(sizeDp))
        return d
    }

    private fun iconView(res: Int, color: Int): ImageView = ImageView(this).apply {
        setImageResource(res)
        setColorFilter(color)
    }

    // warna util: ubah alpha, campur dua warna
    private fun withA(color: Int, a: Int) = (a shl 24) or (color and 0xFFFFFF)
    private fun mixCol(a: Int, b: Int, t: Float): Int {
        val ia = 1f - t
        return android.graphics.Color.rgb(
            (android.graphics.Color.red(a) * ia + android.graphics.Color.red(b) * t).toInt().coerceIn(0, 255),
            (android.graphics.Color.green(a) * ia + android.graphics.Color.green(b) * t).toInt().coerceIn(0, 255),
            (android.graphics.Color.blue(a) * ia + android.graphics.Color.blue(b) * t).toInt().coerceIn(0, 255)
        )
    }

    // Tombol daya: cakram mengkilap dengan glow lembut & simbol daya, digambar sendiri.
    inner class PowerView(ctx: Context) : View(ctx) {
        var on = false
            set(v) { field = v; invalidate() }
        private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
        private val f = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
        init { setLayerType(LAYER_TYPE_SOFTWARE, null) }
        override fun onDraw(c: Canvas) {
            val cx = width / 2f
            val cy = height / 2f
            val white = android.graphics.Color.WHITE
            val black = android.graphics.Color.BLACK
            val clamp = android.graphics.Shader.TileMode.CLAMP
            val R = minOf(cx, cy) - dp(16)
            val orbR = R * 0.74f

            // 1) glow halo di belakang (saat ON)
            if (on) {
                f.shader = android.graphics.RadialGradient(
                    cx, cy, R * 1.28f,
                    intArrayOf(withA(colPrimary, 0x4D), withA(colPrimary, 0x00)),
                    floatArrayOf(0.58f, 1f), clamp
                )
                c.drawCircle(cx, cy, R * 1.28f, f); f.shader = null
            }

            // 2) cincin track tipis (lingkaran penuh samar)
            p.shader = null
            p.color = tc("#DEE4EF", "#242834"); p.strokeWidth = dp(6).toFloat()
            c.drawCircle(cx, cy, R, p)

            // 3) cincin aksen dengan celah di bawah (gaya progress) + glow saat ON
            p.color = if (on) colPrimary else tc("#C3CDDC", "#343848")
            p.strokeWidth = dp(6).toFloat()
            if (on) p.setShadowLayer(dp(9).toFloat(), 0f, 0f, withA(colPrimary, 0x88))
            c.drawArc(RectF(cx - R, cy - R, cx + R, cy + R), 128f, 284f, false, p)
            p.clearShadowLayer()

            // 4) bola (orb) gradien 3D + bayangan jatuh
            val hiX = cx - orbR * 0.32f; val hiY = cy - orbR * 0.40f
            val cols = if (on) intArrayOf(
                mixCol(colPrimary, white, 0.62f), colPrimary, mixCol(colPrimary, black, 0.20f)
            ) else intArrayOf(
                tc("#FFFFFF", "#434651"), tc("#ECF0F7", "#2C2F3A"), tc("#D3DAE7", "#1F222B")
            )
            f.setShadowLayer(dp(14).toFloat(), 0f, dp(5).toFloat(),
                if (on) withA(colPrimary, 0x5A) else withA(black, 0x30))
            f.shader = android.graphics.RadialGradient(hiX, hiY, orbR * 1.55f, cols, floatArrayOf(0f, 0.55f, 1f), clamp)
            c.drawCircle(cx, cy, orbR, f)
            f.clearShadowLayer(); f.shader = null

            // 5) rim light di tepi atas bola
            p.color = withA(white, if (on) 0x70 else 0x40); p.strokeWidth = dp(2).toFloat()
            c.drawArc(RectF(cx - orbR + dp(3), cy - orbR + dp(3), cx + orbR - dp(3), cy + orbR - dp(3)), -168f, 128f, false, p)

            // 6) kilau (specular) lembut di kiri-atas
            f.shader = android.graphics.RadialGradient(
                hiX, hiY, orbR * 0.60f,
                intArrayOf(withA(white, if (on) 0x7A else 0x5A), withA(white, 0x00)),
                floatArrayOf(0f, 1f), clamp
            )
            c.drawCircle(hiX, hiY, orbR * 0.60f, f); f.shader = null

            // 7) ikon power (bercahaya saat ON)
            val g = orbR * 0.40f
            p.color = if (on) white else tc("#6E788F", "#AEB6CE")
            p.strokeWidth = dp(5).toFloat()
            if (on) p.setShadowLayer(dp(5).toFloat(), 0f, 0f, withA(white, 0x66))
            c.drawArc(RectF(cx - g, cy - g, cx + g, cy + g), -58f, 296f, false, p)
            c.drawLine(cx, cy - g * 1.2f, cx, cy - g * 0.05f, p)
            p.clearShadowLayer()
        }
    }

    // Grafik batang kecil: laju trafik 40 detik terakhir.
    inner class SparkView(ctx: Context) : View(ctx) {
        private val vals = FloatArray(40)
        private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
        fun push(v: Float) { System.arraycopy(vals, 1, vals, 0, vals.size - 1); vals[vals.size - 1] = v; invalidate() }
        fun clear() { vals.fill(0f); invalidate() }
        override fun onDraw(c: Canvas) {
            val mx = maxOf(vals.maxOrNull() ?: 0f, 2048f)
            val w = width.toFloat() / vals.size
            val hh = height.toFloat()
            val rad = dp(2).toFloat()
            for (i in vals.indices) {
                val h = maxOf(vals[i] / mx * hh, dp(3).toFloat())
                p.color = if (vals[i] > 0f) colPrimary else colCardElevated
                c.drawRoundRect(i * w + w * 0.16f, hh - h, (i + 1) * w - w * 0.16f, hh, rad, rad, p)
            }
        }
    }

    private fun setDot(tv: TextView, color: Int) {
        val d = circle(color)
        d.setSize(dp(8), dp(8))
        d.setBounds(0, 0, dp(8), dp(8))
        tv.setCompoundDrawables(d, null, null, null)
        tv.compoundDrawablePadding = dp(8)
    }

    private fun caps(t: String, color: Int = colTextSecondary, size: Float = 12f) = TextView(this).apply {
        text = t
        setTextColor(color)
        textSize = size
        typeface = fontMed
    }

    private fun buildKoneksiPage(): LinearLayout {
        val c = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(6), dp(16), dp(16))
        }
        // ---- info dari admin (tampil kalau admin menulis info) ----
        adminNoteCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(14), dp(16), dp(14))
            background = roundedBox(tc("#EEF3FE", "#172338"), 18, tc("#C9D8F6", "#2D4270"), 1)
            visibility = View.GONE
        }
        val noteHead = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        noteHead.addView(iconView(R.drawable.ic_info, colAccentCyan), LinearLayout.LayoutParams(dp(22), dp(22)).apply { rightMargin = dp(10) })
        noteHead.addView(TextView(this).apply {
            text = "Info dari admin"; setTextColor(colPrimary); textSize = 14.5f; typeface = fontBold
        })
        adminNoteCard.addView(noteHead)
        adminNoteText = TextView(this).apply { setTextColor(colTextPrimary); textSize = 13.5f; setLineSpacing(0f, 1.25f); setPadding(0, dp(9), 0, 0); tag = I18n.NO_TR }
        adminNoteCard.addView(adminNoteText)
        c.addView(adminNoteCard, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })

        // ---- panel utama ----
        val hero = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(20), dp(18), dp(20), dp(20))
            background = roundedBox(colCard, 20, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        val top = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        chipStatus = TextView(this).apply {
            text = "Tidak aktif"
            textSize = 12.5f
            typeface = fontMed
            setTextColor(colTextSecondary)
        }
        setDot(chipStatus, colTextMuted)
        // status dibungkus pill (seperti mockup)
        val statusPill = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(6), dp(14), dp(6))
            background = roundedBox(colCardElevated, 20, colStroke, 1)
            addView(chipStatus)
        }
        chipMode = TextView(this).apply {
            text = "Residential"; textSize = 12f; typeface = fontMed
            setTextColor(colTextSecondary)
            setPadding(dp(12), dp(6), dp(12), dp(6))
            background = roundedBox(colIndigoDark, 20)
        }
        top.addView(statusPill, LinearLayout.LayoutParams(-2, -2))
        top.addView(View(this), LinearLayout.LayoutParams(0, 1, 1f))
        top.addView(chipMode, LinearLayout.LayoutParams(-2, -2))
        hero.addView(top, LinearLayout.LayoutParams(-1, -2))

        btnConnect = PowerView(this).apply { setOnClickListener { onConnectClicked() } }
        hero.addView(btnConnect, LinearLayout.LayoutParams(dp(200), dp(200)).apply { topMargin = dp(10) })

        connectHint = TextView(this).apply {
            text = "Ketuk untuk menyambung"
            setTextColor(colTextSecondary)
            textSize = 13f
            typeface = fontMed
            gravity = Gravity.CENTER
        }
        hero.addView(connectHint, LinearLayout.LayoutParams(-2, -2).apply { topMargin = dp(10); bottomMargin = dp(14) })

        // ---- protokol + diagnosa (grid 2 kolom, seperti mockup) ----
        val grid = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        // kotak protokol
        val protoRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = roundedBox(colIndigoDark, 16, tc("#E6EAF2", "#242736"), 1)
            setOnClickListener { setProto((Relay.proto + 1) % 3) }   // ketuk "Ubah" -> ganti protokol langsung (siklus SOCKS5/HTTP/HTTPS)
        }
        val protoCol = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        protoCol.addView(caps("Protokol", colTextSecondary, 11.5f))
        tvProtoLine = TextView(this).apply {
            setTextColor(colTextPrimary); textSize = 14f; typeface = fontMed
            setPadding(0, dp(2), 0, 0)
        }
        protoCol.addView(tvProtoLine)
        protoRow.addView(protoCol, LinearLayout.LayoutParams(0, -2, 1f))
        protoRow.addView(TextView(this).apply {
            text = "Ubah"; setTextColor(colAccentCyan); textSize = 13f; typeface = fontMed
        })
        // kotak diagnosa
        val diagBox = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = roundedBox(colIndigoDark, 16, tc("#E6EAF2", "#242736"), 1)
            setOnClickListener { runDiag() }
        }
        diagBox.addView(iconView(R.drawable.ic_network_check, colAccentCyan), LinearLayout.LayoutParams(dp(20), dp(20)).apply { rightMargin = dp(8) })
        diagBox.addView(TextView(this).apply {
            text = "Diagnosa"; setTextColor(colTextPrimary); textSize = 14f; typeface = fontMed
        }, LinearLayout.LayoutParams(0, -2, 1f))
        diagBox.addView(TextView(this).apply {
            text = "\u203A"; setTextColor(colTextMuted); textSize = 18f; typeface = fontMed
        })
        grid.addView(protoRow, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        grid.addView(diagBox, LinearLayout.LayoutParams(0, -2, 1f))
        hero.addView(grid, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        refreshProtoChips()

        // ---- telemetry strip (3 kolom dalam satu kotak, seperti mockup) ----
        tvIp = TextView(this).apply {
            text = "-"; setTextColor(colTextPrimary); textSize = 13.5f
            typeface = fontMed; maxLines = 1
        }
        tvLoc = TextView(this).apply {
            text = "-"; setTextColor(colTextPrimary); textSize = 12.5f
            typeface = fontMed; maxLines = 2
        }
        tvDuration = TextView(this).apply {
            text = "00:00:00"; setTextColor(colAccentCyan); textSize = 13.5f
            typeface = fontMed; gravity = Gravity.END
        }
        fun teleCol(label: String, v: TextView, end: Boolean): LinearLayout {
            val l = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            val lab = caps(label, colTextSecondary, 11f)
            if (end) { lab.gravity = Gravity.END; v.gravity = Gravity.END }
            l.addView(lab, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(4) })
            l.addView(v, LinearLayout.LayoutParams(-1, -2))
            return l
        }
        val tele = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = roundedBox(colIndigoDark, 16, tc("#E6EAF2", "#242736"), 1)
        }
        tele.addView(teleCol("IP keluar", tvIp, false), LinearLayout.LayoutParams(0, -2, 1.1f))
        tele.addView(teleCol("Lokasi", tvLoc, false), LinearLayout.LayoutParams(0, -2, 1f))
        tele.addView(teleCol("Durasi", tvDuration, true), LinearLayout.LayoutParams(0, -2, 1f))
        hero.addView(tele, LinearLayout.LayoutParams(-1, -2))
        c.addView(hero, LinearLayout.LayoutParams(-1, -2))

        // ---- pesan info / error (ketuk untuk menutup) ----
        noticeCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(10), dp(14), dp(10))
            background = roundedBox(tc("#FFF6E3", "#2E2616"), 16, tc("#F1D9A2", "#5A4720"), 1)
            visibility = View.GONE
            setOnClickListener {
                pinnedNotice = null
                ProxyVpnService.lastError = ""
                updateConnectionUi()
            }
        }
        noticeTitle = TextView(this).apply {
            setTextColor(colWarning); textSize = 15f; typeface = fontMed
        }
        noticeText = TextView(this).apply {
            setTextColor(colTextPrimary); textSize = 13.5f; setPadding(0, dp(6), 0, 0)
        }
        noticeCard.addView(noticeTitle)
        noticeCard.addView(noticeText)
        c.addView(noticeCard, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })

        // ---- lalu lintas ----
        val tr = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(18), dp(20), dp(18))
            background = roundedBox(colCard, 20, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        val trHead = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        trHead.addView(caps("Lalu lintas sesi"), LinearLayout.LayoutParams(0, -2, 1f))
        tvTotal = TextView(this).apply {
            text = "total 0 B"; setTextColor(colTextSecondary); textSize = 12f
        }
        trHead.addView(tvTotal)
        tr.addView(trHead)

        fun col(label: String, accent: Int, icon: Int): Triple<LinearLayout, TextView, TextView> {
            val l = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            val h = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
            h.addView(iconView(icon, accent), LinearLayout.LayoutParams(dp(16), dp(16)).apply { rightMargin = dp(6) })
            h.addView(caps(label))
            l.addView(h)
            val v = TextView(this).apply {
                text = "0 B"; setTextColor(colTextPrimary); textSize = 22f
                typeface = fontBold; setPadding(0, dp(6), 0, 0)
            }
            l.addView(v)
            val r = TextView(this).apply {
                text = "0 B/s"; setTextColor(colTextSecondary); textSize = 12f
            }
            l.addView(r)
            return Triple(l, v, r)
        }
        val (dl, dv, dr) = col("Unduh", colLime, R.drawable.ic_arrow_down)
        val (ul, uv, ur) = col("Unggah", colAccentCyan, R.drawable.ic_arrow_up)
        tvDown = dv; tvDownRate = dr
        tvUp = uv; tvUpRate = ur
        // tiap kolom dibungkus sub-kartu berbingkai (seperti mockup)
        dl.setPadding(dp(14), dp(12), dp(14), dp(12)); dl.background = roundedBox(colIndigoDark, 16, tc("#E6EAF2", "#242736"), 1)
        ul.setPadding(dp(14), dp(12), dp(14), dp(12)); ul.background = roundedBox(colIndigoDark, 16, tc("#E6EAF2", "#242736"), 1)
        val cols = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        cols.addView(dl, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        cols.addView(ul, LinearLayout.LayoutParams(0, -2, 1f))
        tr.addView(cols, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })
        spark = SparkView(this)
        tr.addView(spark, LinearLayout.LayoutParams(-1, dp(40)).apply { topMargin = dp(14) })
        c.addView(tr, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })

        // ---- cara pakai ----
        val guide = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(18), dp(20), dp(18))
            background = roundedBox(colCard, 20, colStroke, 1)
        }
        // header accordion (ketuk buka/tutup)
        val guideHead = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        guideHead.addView(iconView(R.drawable.ic_book, colAccentCyan), LinearLayout.LayoutParams(dp(22), dp(22)).apply { rightMargin = dp(12) })
        val guideCol = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        guideCol.addView(TextView(this).apply { text = "Cara pakai"; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed })
        guideCol.addView(TextView(this).apply { text = "Panduan singkat & izin seluler"; setTextColor(colTextSecondary); textSize = 12.5f; setPadding(0, dp(2), 0, 0) })
        guideHead.addView(guideCol, LinearLayout.LayoutParams(0, -2, 1f))
        val guideChevron = TextView(this).apply { text = "\u2304"; setTextColor(colTextMuted); textSize = 20f; typeface = fontMed }
        guideHead.addView(guideChevron)
        guide.addView(guideHead)
        val guideBody = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; visibility = View.GONE }
        guideHead.setOnClickListener {
            val open = guideBody.visibility == View.VISIBLE
            guideBody.visibility = if (open) View.GONE else View.VISIBLE
            guideChevron.text = if (open) "\u2304" else "\u2303"
        }
        fun step(no: String, title: String, body: String) {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(12), 0, 0) }
            r.addView(TextView(this).apply {
                text = no; setTextColor(Color.WHITE); textSize = 12f; typeface = fontBold; gravity = Gravity.CENTER
                background = roundedBox(colPrimary, 12, colPrimary, 0)
            }, LinearLayout.LayoutParams(dp(24), dp(24)).apply { rightMargin = dp(12); topMargin = dp(1) })
            val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            col.addView(TextView(this).apply { text = title; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed })
            col.addView(TextView(this).apply { text = body; setTextColor(colTextSecondary); textSize = 13f; setPadding(0, dp(2), 0, 0) })
            r.addView(col, LinearLayout.LayoutParams(0, -2, 1f))
            guideBody.addView(r, LinearLayout.LayoutParams(-1, -2))
        }
        step("1", "Tempel IP target", "Salin IP yang lokasinya mau ditiru, lalu tempel di tab Target. App langsung membaca negara, provinsi, kota, ASN, dan kode posnya.")
        step("2", "Pilih cara mencari proxy", "Fleksibel: paling cepat, ikut stok yang tersedia dan memilih IP terdekat. Tercocok: lebih ketat, hanya tersambung kalau lokasinya sama.")
        step("3", "Tekan Sambungkan", "Butuh IP yang benar-benar mirip? Pakai tab Cari IP (Smart / Ultimate), lalu tekan Hubungkan pada hasil terbaik.")
        step("!", "Kalau gagal", "Ketuk Bersihkan sesi & port, lalu coba lagi. Stok kota kecil kadang kosong sementara; app otomatis mencari yang terdekat.")
        step("!", "Di data seluler tersambung tapi internet tidak jalan?", "HP sedang membatasi app di latar. Izinkan Proxy Pidz: Baterai = Tidak dibatasi, Data latar belakang = aktif, dan matikan Penghemat Data.")
        guideBody.addView(TextView(this).apply {
            text = "Buka pengaturan izin \u203A"
            setTextColor(colPrimary); textSize = 13.5f; typeface = fontMed
            setPadding(dp(36), dp(8), 0, dp(2))
            setOnClickListener {
                val pm = getSystemService(android.os.PowerManager::class.java)
                val ok = try { pm != null && pm.isIgnoringBatteryOptimizations(packageName) } catch (_: Throwable) { true }
                if (!ok) {
                    try { startActivity(Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:$packageName"))); return@setOnClickListener } catch (_: Throwable) {}
                }
                openAppSettings()
            }
        })
        guideBody.addView(TextView(this).apply {
            text = "Masih bingung? Tanya Asisten CS \u203A"
            setTextColor(colPrimary); textSize = 13.5f; typeface = fontMed
            setPadding(dp(36), dp(6), 0, dp(2))
            setOnClickListener { showCs() }
        })
        guide.addView(guideBody)
        c.addView(guide, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })

        val cleanBtn = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(0, dp(14), 0, dp(14))
            background = roundedBox(colCardElevated, 16, colStroke, 1)   // terisi (surface-container-high) seperti mockup
            setOnClickListener { cleanSession() }
        }
        cleanBtn.addView(iconView(R.drawable.ic_broom, colTextSecondary), LinearLayout.LayoutParams(dp(20), dp(20)).apply { rightMargin = dp(8) })
        cleanBtn.addView(TextView(this).apply {
            text = "Bersihkan sesi & port"; setTextColor(colTextPrimary); textSize = 14f; typeface = fontMed
        })
        c.addView(cleanBtn, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })

        return c
    }

    private fun buildBottomNav(): LinearLayout {
        val outer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), dp(6), dp(12), dp(12))
            // transparan: biar konten kelihatan di belakang bar (mengambang)
        }
        val card = FrameLayout(this).apply {
            setPadding(dp(5), dp(6), dp(5), dp(6))
            // liquid glass: mengambang & tembus pandang halus (konten di belakang samar terlihat), rim lembut
            background = roundedBox(tc("#ECFBFCFE", "#C8191B22"), 26, tc("#24000000", "#4A4A5466"), 1)
            elevation = dp(12).toFloat()
        }
        val glass = View(this).apply {
            // pil aktif: kaca biru lembut (secondary-container), seperti desain lama yang disukai
            background = roundedBox(tc("#242F6BEA", "#73364571"), 16)
        }
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        fun item(res: Int, name: String, page: Int) {
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                setPadding(0, dp(8), 0, dp(7))
            }
            val ic = iconView(res, colTextMuted)
            val tv = TextView(this).apply {
                text = name
                textSize = 11.5f
                gravity = Gravity.CENTER
                includeFontPadding = false
                typeface = fontMed
                letterSpacing = 0.02f
                setTextColor(colTextMuted)
                setPadding(0, dp(4), 0, 0)
            }
            box.addView(ic, LinearLayout.LayoutParams(dp(22), dp(22)))
            box.addView(tv, LinearLayout.LayoutParams(-1, -2))
            row.addView(box, LinearLayout.LayoutParams(0, -2, 1f))
            navBoxes.add(box); navIcons.add(ic); navLabels.add(tv)
        }
        item(R.drawable.ic_nav_power, "Koneksi", 0)
        item(R.drawable.ic_nav_target, "Target", 1)
        item(R.drawable.ic_nav_search, "Cari IP", 2)
        item(R.drawable.ic_nav_user, "Akun", 3)
        item(R.drawable.ic_settings, "Setting", 4)
        card.addView(glass, FrameLayout.LayoutParams(0, -1))
        card.addView(row, FrameLayout.LayoutParams(-1, -2))
        navIndicator = glass; navRow = row

        fun tabW(): Float { val w = row.width.toFloat(); return if (w > 0f) w / NAV_N else 0f }
        fun place(x: Float) { glass.translationX = x }
        row.addOnLayoutChangeListener { _, l, _, r, _, _, _, _, _ ->
            // lebar kaca = lebar satu tab dikurangi sela 3dp kiri-kanan, supaya tidak pernah keluar dari kartu
            val w = ((r - l) / NAV_N).toInt() - dp(6)
            val lp = glass.layoutParams as FrameLayout.LayoutParams
            if (w > 0 && (lp.width != w || lp.leftMargin != dp(3))) {
                lp.width = w; lp.leftMargin = dp(3); lp.topMargin = 0; lp.height = row.height
                glass.layoutParams = lp
            }
            if (navAnim?.isRunning != true) { glass.scaleX = 1f; glass.scaleY = 1f }
            if (navAnim?.isRunning != true) place(navCur * (r - l) / NAV_N)
        }
        fun nearest(x: Float): Int { val w = tabW(); return if (w <= 0f) 0 else ((x + w / 2f) / w).toInt().coerceIn(0, NAV_N.toInt() - 1) }
        fun slideTo(i: Int) {
            val tw = tabW()
            if (tw <= 0f) return   // belum di-layout (mis. saat restart ganti tema); layout listener yang menempatkan glass
            navAnim?.cancel()
            val from = glass.translationX
            val to = i * tw
            navAnim = android.animation.ValueAnimator.ofFloat(from, to).apply {
                duration = 420
                interpolator = android.view.animation.OvershootInterpolator(1.15f)
                addUpdateListener {
                    val v = it.animatedValue as Float
                    glass.translationX = v
                    val d = Math.abs(to - v) / tw
                    if (!d.isNaN() && !d.isInfinite()) {
                        glass.scaleX = 1f + (0.04f * d).coerceAtMost(0.06f)
                        glass.scaleY = 1f - (0.02f * d).coerceAtMost(0.04f)
                    }
                }
                addListener(object : android.animation.AnimatorListenerAdapter() {
                    override fun onAnimationEnd(a: android.animation.Animator) { glass.scaleX = 1f; glass.scaleY = 1f }
                })
                start()
            }
        }
        navSlide = { i -> slideTo(i) }
        var downX = 0f; var dragging = false; var startTx = 0f
        row.setOnTouchListener { v, ev ->
            when (ev.actionMasked) {
                android.view.MotionEvent.ACTION_DOWN -> {
                    downX = ev.x; dragging = false; startTx = glass.translationX
                    navAnim?.cancel(); true
                }
                android.view.MotionEvent.ACTION_MOVE -> {
                    if (Math.abs(ev.x - downX) > dp(8)) dragging = true
                    if (dragging) {
                        val tx = (ev.x - tabW() / 2f).coerceIn(0f, tabW() * (NAV_N - 1f))
                        glass.translationX = tx
                        glass.scaleX = 1.03f; glass.scaleY = 0.98f
                        val n = nearest(tx)
                        for (k in navBoxes.indices) {
                            navIcons[k].setColorFilter(if (k == n) colAccentCyan else colTextMuted)
                            navLabels[k].setTextColor(if (k == n) colAccentCyan else colTextMuted)
                        }
                    }
                    true
                }
                android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> {
                    val target = if (dragging) nearest(glass.translationX) else (ev.x / tabW()).toInt().coerceIn(0, NAV_N.toInt() - 1)
                    glass.scaleX = 1f; glass.scaleY = 1f
                    showPage(target)
                    if (ev.actionMasked == android.view.MotionEvent.ACTION_UP) v.performClick()
                    true
                }
                else -> false
            }
        }
        outer.addView(card)
        return outer
    }

    private var navSlide: ((Int) -> Unit)? = null
    private val NAV_N = 5f

    private var fab: View? = null
    private var curPage = 0
    private fun updateFab() {
        val f = fab ?: return
        val y = when (curPage) { 1 -> pageCari.scrollY; 2 -> pageHunt.scrollY; else -> 0 }
        val hide = curPage in setOf(1, 2) && y > dp(60)
        val target = if (hide) 0f else 1f
        fabBadge?.animate()?.alpha(target)?.setDuration(160)?.start()
        if (f.alpha != target) f.animate().alpha(target).scaleX(if (hide) 0.6f else 1f).scaleY(if (hide) 0.6f else 1f).setDuration(160).start()
        f.isClickable = !hide
    }

    private fun showPage(i: Int) {
        curPage = i
        ui.post { updateFab() }
        pageKoneksi.visibility = if (i == 0) View.VISIBLE else View.GONE
        pageCari.visibility = if (i == 1) View.VISIBLE else View.GONE
        pageHunt.visibility = if (i == 2) View.VISIBLE else View.GONE
        pageAkun.visibility = if (i == 3) View.VISIBLE else View.GONE
        pageSetting.visibility = if (i == 4) View.VISIBLE else View.GONE
        if (i == 4) { refreshProtoChips(); loadMusicList() }   // buka Setting -> segarkan daftar lagu (lagu baru admin muncul tanpa relog)
        if (i == 3) refreshAccountLabel()
        if (i != navCur || navIndicator?.translationX != i * ((navRow?.width ?: 0) / NAV_N)) navSlide?.invoke(i)
        navCur = i
        for (k in navBoxes.indices) {
            val on = k == i
            navIcons[k].setColorFilter(if (on) colAccentCyan else colTextMuted)
            navLabels[k].setTextColor(if (on) colAccentCyan else colTextMuted)
        }
    }

    private lateinit var tvDevName: TextView
    private lateinit var tvEmail: TextView
    private lateinit var bonusCard: LinearLayout
    private lateinit var adminNoteCard: LinearLayout
    private lateinit var adminNoteText: TextView
    private var fabBadge: TextView? = null
    private lateinit var tvUseToday: TextView
    private lateinit var tvAppVer: TextView
    private val langChips = ArrayList<Pair<String, TextView>>()

    private fun openWeb(path: String = "") {
        try { startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(SERVER_URL.trimEnd('/') + path))) }
        catch (_: Throwable) { LToast.makeText(this, "Tidak ada browser untuk membuka link", Toast.LENGTH_SHORT).show() }
    }

    private fun buildAkunPage(): LinearLayout {
        val c = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(6), dp(16), dp(16))
        }
        fun card(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(16), dp(18), dp(16))
            background = roundedBox(colCard, 22, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        fun line(box: LinearLayout, label: String): TextView {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(12), 0, 0) }
            r.addView(TextView(this).apply { text = label; setTextColor(colTextSecondary); textSize = 13.5f }, LinearLayout.LayoutParams(0, -2, 1f))
            val v = TextView(this).apply { setTextColor(colTextPrimary); textSize = 14f; gravity = Gravity.END; typeface = fontMed; text = "-" }
            r.addView(v, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(12) })
            box.addView(r)
            return v
        }
        // baris yang bisa diketuk: judul + keterangan kecil + panah
        fun link(box: LinearLayout, title: String, sub: String, onTap: () -> Unit) {
            val r = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(12), 0, dp(12))
                isClickable = true
                setOnClickListener { onTap() }
            }
            val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            col.addView(TextView(this).apply { text = title; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed })
            if (sub.isNotEmpty()) col.addView(TextView(this).apply { text = sub; setTextColor(colTextMuted); textSize = 12.5f; setPadding(0, dp(2), 0, 0) })
            r.addView(col, LinearLayout.LayoutParams(0, -2, 1f))
            r.addView(TextView(this).apply { text = "\u203A"; setTextColor(colTextMuted); textSize = 22f; setPadding(dp(10), 0, 0, dp(2)) })
            if (box.childCount > 1) box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))
            box.addView(r)
        }

        // pemisah tipis di dalam kartu
        fun sep(box: LinearLayout, top: Int = 0, bot: Int = 0) {
            box.addView(View(this).apply { setBackgroundColor(colStroke) },
                LinearLayout.LayoutParams(-1, dp(1)).apply { topMargin = dp(top); bottomMargin = dp(bot) })
        }
        // satu baris "label ... nilai" (nilai rata kanan) untuk ditaruh di dalam kotak manapun
        fun kv(box: LinearLayout, label: String, pad: Int = 10): TextView {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(pad), 0, dp(pad)) }
            r.addView(TextView(this).apply { text = label; setTextColor(colTextSecondary); textSize = 13.5f }, LinearLayout.LayoutParams(0, -2, 1f))
            val v = TextView(this).apply { setTextColor(colTextPrimary); textSize = 14f; gravity = Gravity.END; typeface = fontMed; text = "-" }
            r.addView(v, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(12) })
            box.addView(r)
            return v
        }

        // ---- profil ----
        val prof = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            background = roundedBox(colCard, 22, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        tvAvatar = TextView(this).apply {
            text = "?"
            gravity = Gravity.CENTER
            setTextColor(colPrimary)
            textSize = 20f
            typeface = fontBold
            background = circle(tc("#E6EEFD", "#1E2C47"), colPrimary, 2)
        }
        prof.addView(tvAvatar, LinearLayout.LayoutParams(dp(50), dp(50)))
        val pc = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(14), 0, 0, 0) }
        tvName = TextView(this).apply {
            text = "Belum login"
            setTextColor(colTextPrimary)
            textSize = 18f
            typeface = fontBold
        }
        val verRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(2), 0, 0) }
        verifyCheck = iconView(R.drawable.ic_verified, colSuccess).apply { visibility = View.GONE }
        verRow.addView(verifyCheck, LinearLayout.LayoutParams(dp(15), dp(15)).apply { rightMargin = dp(5) })
        tvAccount = TextView(this).apply { setTextColor(colTextSecondary); textSize = 12.5f; text = "Daftar lewat web, lalu login di sini." }
        verRow.addView(tvAccount)
        pc.addView(tvName)
        pc.addView(verRow)
        prof.addView(pc, LinearLayout.LayoutParams(0, -2, 1f))
        prof.addView(TextView(this).apply {
            text = appVer(); setTextColor(colTextMuted); textSize = 12.5f; typeface = Typeface.MONOSPACE
        }, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(8) })
        c.addView(prof, LinearLayout.LayoutParams(-1, -2))

        // ---- langganan ----
        val vip = card()
        val vipHead = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        vipHead.addView(caps("Langganan"), LinearLayout.LayoutParams(0, -2, 1f))
        tvVipState = TextView(this).apply {
            text = "-"; setTextColor(colSuccess); textSize = 12.5f; typeface = fontMed
            setPadding(dp(12), dp(5), dp(12), dp(5))
        }
        vipHead.addView(tvVipState)
        vip.addView(vipHead, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        val vipBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(2), dp(14), dp(2))
            background = roundedBox(colBg, 14, colStroke, 1)
        }
        tvVipLeft = kv(vipBox, "Sisa waktu")
        sep(vipBox)
        tvVipUntil = kv(vipBox, "Berlaku sampai")
        vip.addView(vipBox, LinearLayout.LayoutParams(-1, -2))
        vip.addView(TextView(this).apply {
            text = "Perpanjang lewat web"
            gravity = Gravity.CENTER
            setTextColor(colOnPrimary); textSize = 14f; typeface = fontMed
            setPadding(0, dp(12), 0, dp(12))
            background = roundedBox(colPrimary, 14)
            setOnClickListener { openWeb() }
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })
        vip.addView(TextView(this).apply {
            text = "Setelah pembayaran dikonfirmasi admin, masa aktif langsung bertambah. Cukup buka app lagi."
            setTextColor(colTextMuted); textSize = 12f; gravity = Gravity.CENTER; setLineSpacing(0f, 1.15f)
            setPadding(0, dp(10), 0, 0)
        })
        c.addView(vip, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // ---- ajak teman & koin ----
        val ref = card()
        val refHead = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        refHead.addView(caps("Ajak teman & koin"), LinearLayout.LayoutParams(0, -2, 1f))
        coinsView = TextView(this).apply {
            text = "0 koin"; setTextColor(colPrimary); textSize = 12.5f; typeface = fontBold
            setPadding(dp(10), dp(4), dp(10), dp(4)); background = roundedBox(tc("#E6EEFD", "#1E2C47"), 12)
        }
        refHead.addView(coinsView)
        ref.addView(refHead)
        ref.addView(TextView(this).apply {
            text = "Bagikan kodemu. Tiap teman yang daftar pakai kodemu lalu beli: kamu dapat 1 koin, temanmu dapat 1 jam gratis. 1 koin = 2 jam."
            setTextColor(colTextMuted); textSize = 12.5f; setLineSpacing(0f, 1.15f); setPadding(0, dp(10), 0, dp(12))
        })
        refCodeView = TextView(this).apply {
            text = "-"; setTextColor(colTextPrimary); textSize = 26f; typeface = Typeface.MONOSPACE; gravity = Gravity.CENTER
            letterSpacing = 0.2f; setPadding(0, dp(16), 0, dp(16))
            background = roundedBox(colBg, 14, colStroke, 1)
        }
        ref.addView(refCodeView, LinearLayout.LayoutParams(-1, -2))
        val refBtns = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(10), 0, 0) }
        val salinBtn = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER
            setPadding(0, dp(12), 0, dp(12)); background = roundedBox(colCardElevated, 14, colStroke, 1)
            setOnClickListener {
                val code = prefs.getString("ref_code", "") ?: ""
                if (code.isNotEmpty()) {
                    (getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager).setPrimaryClip(android.content.ClipData.newPlainText("kode", code))
                    LToast.makeText(this@MainActivity, "Kode referal disalin", Toast.LENGTH_SHORT).show()
                }
            }
        }
        salinBtn.addView(iconView(R.drawable.ic_copy, colTextPrimary), LinearLayout.LayoutParams(dp(16), dp(16)).apply { rightMargin = dp(6) })
        salinBtn.addView(TextView(this).apply { text = "Salin kode"; setTextColor(colTextPrimary); textSize = 14f; typeface = fontMed })
        refBtns.addView(salinBtn, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        refBtns.addView(TextView(this).apply {
            text = "Tukar koin"; gravity = Gravity.CENTER; setTextColor(colOnPrimary); textSize = 14f; typeface = fontMed
            setPadding(0, dp(12), 0, dp(12)); background = roundedBox(colPrimary, 14)
            setOnClickListener { openWeb("/akun") }
        }, LinearLayout.LayoutParams(0, -2, 1f))
        ref.addView(refBtns, LinearLayout.LayoutParams(-1, -2))
        c.addView(ref, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // ---- bonus dari admin (hanya tampil kalau ada yang bisa diklaim) ----
        bonusCard = card().apply { visibility = View.GONE; background = roundedBox(colCard, 22, colWarning, 2) }
        c.addView(bonusCard, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // ---- Gmail & perangkat (satu kartu) ----
        val mail = card()
        mail.addView(caps("Gmail & perangkat"))
        tvEmail = kv(mail, "Gmail")
        sep(mail)
        link(mail, "Tambah / ganti Gmail", "Untuk lupa password dan masuk web") { askEmail() }
        sep(mail, 2, 4)
        tvDevName = kv(mail, "HP ini")
        tvUseToday = kv(mail, "Data terpakai hari ini")
        mail.addView(TextView(this).apply {
            text = "Satu akun untuk 1 HP. Mau pindah HP? Minta admin melepas HP lama."
            setTextColor(colTextMuted); textSize = 12f; setLineSpacing(0f, 1.15f); setPadding(0, dp(8), 0, 0)
        })
        c.addView(mail, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // ---- bantuan & aplikasi (satu kartu) ----
        val help = card()
        help.addView(caps("Bantuan & aplikasi"))
        link(help, "Asisten CS", "Panduan cara pakai, saran mode, dan solusi masalah") { showCs() }
        link(help, "Chat dengan admin", "Langsung di app, bisa kirim foto") { showChat() }
        link(help, "Diagnosa jaringan", "Cek koneksi kalau internet tidak jalan") { runDiag() }
        link(help, "Cek pembaruan", "Versi terpasang " + appVer()) { checkAppUpdateNow() }
        link(help, "Bersihkan sesi & port", "Kalau sering gagal tersambung") { cleanSession() }
        c.addView(help, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // warna lembut, tidak menyilaukan, enak di tema terang & gelap
        val logoutColor = tc("#C0392B", "#FFB4AB")
        btnLogout = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(0, dp(14), 0, dp(14))
            background = roundedBox(tc("#FCEDED", "#2C2026"), 18, tc("#EFD3D3", "#4A3038"), 1)
            setOnClickListener { logoutAccount() }
            addView(iconView(R.drawable.ic_logout, logoutColor), LinearLayout.LayoutParams(dp(18), dp(18)).apply { rightMargin = dp(8) })
            addView(TextView(this@MainActivity).apply {
                text = "Keluar akun"; setTextColor(logoutColor); textSize = 14f; typeface = fontMed
            })
        }
        c.addView(btnLogout, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(16) })
        return c
    }

    private fun decodeWallpaper(f: java.io.File): android.graphics.Bitmap? = try {
        val dm = resources.displayMetrics
        val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
        android.graphics.BitmapFactory.decodeFile(f.absolutePath, o)
        if (o.outWidth <= 0) null else {
            var smp = 1
            while (o.outWidth / smp > dm.widthPixels * 2 || o.outHeight / smp > dm.heightPixels * 2) smp *= 2
            android.graphics.BitmapFactory.decodeFile(f.absolutePath, android.graphics.BitmapFactory.Options().apply { inSampleSize = smp })
        }
    } catch (_: Throwable) { null }

    // Wallpaper: foto pilihan user ditaruh di belakang seluruh app, dengan lapisan peneduh (scrim)
    // warna tema supaya teks & kartu tetap terbaca. Dimatikan -> latar kembali polos colBg.
    private fun applyWallpaper() {
        val frame = rootFrame ?: return
        wallpaperView?.let { frame.removeView(it) }
        wallpaperScrim?.let { frame.removeView(it) }
        wallpaperView = null; wallpaperScrim = null
        val f = java.io.File(filesDir, "wallpaper.jpg")
        if (!prefs.getBoolean("wp_on", false) || !f.exists()) { rootView?.setBackgroundColor(colBg); return }
        val bmp = decodeWallpaper(f) ?: run { rootView?.setBackgroundColor(colBg); return }
        val iv = ImageView(this).apply { scaleType = ImageView.ScaleType.CENTER_CROP; setImageBitmap(bmp) }
        val rgb = colBg and 0xFFFFFF
        // peneduh gradien: pekat di atas (header terbaca) & bawah (nav terbaca), agak tipis di tengah.
        // membuat wallpaper jadi latar lembut sehingga kartu tidak terlihat "mengambang".
        val aTop = if (isDark) 0xB4 else 0xC4
        val aMid = if (isDark) 0x5E else 0x74
        val scrim = View(this).apply {
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
                intArrayOf((aTop shl 24) or rgb, (aMid shl 24) or rgb, (aTop shl 24) or rgb)
            )
        }
        frame.addView(iv, 0, FrameLayout.LayoutParams(-1, -1))
        frame.addView(scrim, 1, FrameLayout.LayoutParams(-1, -1))
        wallpaperView = iv; wallpaperScrim = scrim
        rootView?.background = null
    }

    private fun mmss(ms: Int): String { val s = (ms / 1000).coerceAtLeast(0); return "%d:%02d".format(java.util.Locale.US, s / 60, s % 60) }

    private fun loadMusicList() {
        Thread({
            try {
                val r = Backend.post("/api/music", JSONObject())
                val j = r.json
                val list = ArrayList<MusicService.Track>()
                if (j != null && j.optBoolean("on", false)) {
                    val arr = j.optJSONArray("tracks")
                    if (arr != null) for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        val u = o.optString("u", "")
                        if (u.isNotEmpty()) list.add(MusicService.Track(o.optString("t", "Lagu"), o.optString("a", ""), u))
                    }
                }
                MusicService.tracks = list
                runOnUiThread { renderMusic() }
            } catch (_: Throwable) {}
        }, "ProxyPidz-Music").apply { isDaemon = true }.start()
    }

    private fun renderMusic() {
        val box = musicBox ?: return
        box.removeAllViews()
        musicSeek = null; musicElapsed = null; musicDur = null
        val tr = MusicService.tracks
        if (tr.isEmpty()) {
            box.addView(TextView(this).apply {
                text = "Belum ada musik. Lagu ditambahkan admin lewat panel server, lalu muncul di sini otomatis."
                setTextColor(colTextMuted); textSize = 12.5f; setLineSpacing(0f, 1.15f); setPadding(0, dp(8), 0, dp(4))
            })
            return
        }
        // sedang diputar + kontrol
        val now = if (MusicService.index in tr.indices) tr[MusicService.index] else null
        box.addView(TextView(this).apply {
            text = when {
                MusicService.loading -> "Memuat lagu\u2026"
                now != null -> now.title
                else -> "${tr.size} lagu · ketuk untuk memutar"
            }
            setTextColor(colTextPrimary); textSize = 14f; typeface = fontMed; setPadding(0, dp(8), 0, dp(8))
        })
        if (MusicService.errMsg.isNotEmpty()) box.addView(TextView(this).apply {
            text = MusicService.errMsg; setTextColor(colDanger); textSize = 12.5f; setPadding(0, 0, 0, dp(6))
        })
        musicSeek = android.widget.SeekBar(this).apply {
            max = if (MusicService.durMs > 0) MusicService.durMs else 1000
            progress = MusicService.posMs.coerceIn(0, max)
            progressTintList = android.content.res.ColorStateList.valueOf(colPrimary)
            thumbTintList = android.content.res.ColorStateList.valueOf(colPrimary)
            setOnSeekBarChangeListener(object : android.widget.SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(sb: android.widget.SeekBar, p: Int, fromUser: Boolean) { if (fromUser) musicElapsed?.text = mmss(p) }
                override fun onStartTrackingTouch(sb: android.widget.SeekBar) { musicSeekDragging = true }
                override fun onStopTrackingTouch(sb: android.widget.SeekBar) { musicSeekDragging = false; if (MusicService.durMs > 0) MusicService.seek(this@MainActivity, sb.progress) }
            })
        }
        box.addView(musicSeek, LinearLayout.LayoutParams(-1, -2))
        val times = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        musicElapsed = TextView(this).apply { text = mmss(MusicService.posMs); setTextColor(colTextMuted); textSize = 11.5f; tag = I18n.NO_TR }
        musicDur = TextView(this).apply { text = mmss(MusicService.durMs); setTextColor(colTextMuted); textSize = 11.5f; gravity = Gravity.END; tag = I18n.NO_TR }
        times.addView(musicElapsed, LinearLayout.LayoutParams(0, -2, 1f))
        times.addView(musicDur, LinearLayout.LayoutParams(0, -2, 1f))
        box.addView(times, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        MusicService.onTick = {
            runOnUiThread {
                if (!musicSeekDragging) {
                    musicSeek?.let { it.max = if (MusicService.durMs > 0) MusicService.durMs else 1000; it.progress = MusicService.posMs.coerceIn(0, it.max) }
                    musicElapsed?.text = mmss(MusicService.posMs)
                }
                musicDur?.text = mmss(MusicService.durMs)
            }
        }
        val ctrl = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        fun iconBtn(kind: String, px: Int, accent: Boolean, tap: () -> Unit) = ImageView(this).apply {
            val pad = px / 4
            setPadding(pad, pad, pad, pad)
            setImageDrawable(PlayerIcon(kind, if (accent) colOnPrimary else colPrimary))
            background = circle(if (accent) colPrimary else colCardElevated)
            if (accent) elevation = dp(3).toFloat()
            isClickable = true; isFocusable = true
            setOnClickListener { tap() }
        }
        ctrl.addView(iconBtn("prev", dp(46), false) { MusicService.prev(this) }, LinearLayout.LayoutParams(dp(46), dp(46)).apply { rightMargin = dp(12) })
        ctrl.addView(iconBtn(if (MusicService.playing) "pause" else "play", dp(56), true) {
            if (MusicService.index < 0) MusicService.playIndex(this, 0) else MusicService.toggle(this)
        }, LinearLayout.LayoutParams(dp(56), dp(56)).apply { rightMargin = dp(12) })
        ctrl.addView(iconBtn("next", dp(46), false) { MusicService.next(this) }, LinearLayout.LayoutParams(dp(46), dp(46)).apply { rightMargin = dp(12) })
        if (MusicService.running) ctrl.addView(iconBtn("stop", dp(46), false) { MusicService.stop(this) }, LinearLayout.LayoutParams(dp(46), dp(46)))
        box.addView(ctrl, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4); bottomMargin = dp(10) })
        // daftar lagu: tampil sebagian dulu biar tidak memanjang; "Lihat semua" buka sisanya.
        // (TANPA ScrollView bertingkat -> dulu bikin daftar macet tidak bisa digeser.)
        val limit = 5
        val showAll = musicShowAll || tr.size <= limit
        val shown = if (showAll) tr.size else limit
        box.addView(TextView(this).apply {
            text = "${tr.size} lagu"; setTextColor(colTextMuted); textSize = 11.5f; setPadding(0, 0, 0, dp(4)); tag = I18n.NO_TR
        })
        for (i in 0 until shown) {
            val t = tr[i]
            box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))
            box.addView(LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(11), 0, dp(11)); isClickable = true
                setOnClickListener { MusicService.playIndex(this@MainActivity, i) }
                if (i == MusicService.index) addView(ImageView(this@MainActivity).apply {
                    setImageDrawable(PlayerIcon("play", colPrimary)); val q = dp(5); setPadding(q, q, q, q)
                }, LinearLayout.LayoutParams(dp(26), dp(26)))
                else addView(TextView(this@MainActivity).apply {
                    text = (i + 1).toString(); tag = I18n.NO_TR
                    setTextColor(colTextMuted); textSize = 13f; gravity = Gravity.CENTER
                }, LinearLayout.LayoutParams(dp(26), -2))
                addView(LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.VERTICAL
                    addView(TextView(this@MainActivity).apply { text = t.title; setTextColor(colTextPrimary); textSize = 14f })
                    if (t.artist.isNotEmpty()) addView(TextView(this@MainActivity).apply { text = t.artist; setTextColor(colTextMuted); textSize = 12f; tag = I18n.NO_TR })
                }, LinearLayout.LayoutParams(0, -2, 1f).apply { leftMargin = dp(8) })
            }, LinearLayout.LayoutParams(-1, -2))
        }
        if (tr.size > limit) {
            box.addView(TextView(this).apply {
                text = if (showAll) "Tutup" else "Lihat semua (${tr.size} lagu)"
                setTextColor(colPrimary); textSize = 13.5f; gravity = Gravity.CENTER
                setPadding(0, dp(12), 0, dp(6)); isClickable = true
                setOnClickListener { musicShowAll = !musicShowAll; renderMusic() }
            }, LinearLayout.LayoutParams(-1, -2))
        }
    }

    private fun restartApp() {
        ui.post {
            try {
                val i = Intent(this@MainActivity, MainActivity::class.java)
                i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                finish(); startActivity(i); overridePendingTransition(0, 0)
            } catch (_: Throwable) { themeSwitching = false; try { recreate() } catch (_: Throwable) {} }
        }
    }

    private fun openSettings() = showPage(4)

    // ---- tab Setting: tema, protokol, bahasa, alat bantu ----
    private fun buildSettingsPage() {
        val c = settingBox ?: return
        c.removeAllViews()
        c.setPadding(dp(16), dp(6), dp(16), dp(16))
        fun card(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(16), dp(18), dp(16))
            background = roundedBox(colCard, 22, colStroke, 1)
        }
        fun seg(): LinearLayout = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(4), dp(4), dp(4), dp(4))
            background = roundedBox(colBg, 14, colStroke, 1)
        }
        fun chip(t: String, on: Boolean, noTr: Boolean = false, tap: () -> Unit): TextView = TextView(this).apply {
            text = t; gravity = Gravity.CENTER; textSize = 13.5f; typeface = fontMed
            setPadding(0, dp(10), 0, dp(10))
            if (noTr) tag = I18n.NO_TR
            background = if (on) roundedBox(colCardElevated, 11) else null
            setTextColor(if (on) colPrimary else colTextSecondary)
            setOnClickListener { tap() }
        }
        fun note(t: String) = TextView(this).apply { text = t; setTextColor(colTextMuted); textSize = 12.5f; setLineSpacing(0f, 1.15f); setPadding(0, dp(10), 0, 0) }
        // sub-judul di dalam kartu gabungan
        fun subTitle(t: String) = TextView(this).apply { text = t; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed }

        // ---- Preferensi (Tampilan + Protokol + Bahasa dalam 1 kartu) ----
        val pref = card()
        // Tampilan
        pref.addView(subTitle("Tampilan"))
        val ts = seg()
        val cur = themePref()
        for ((k, n) in listOf("light" to "Terang", "dark" to "Gelap", "system" to "Ikuti HP")) {
            ts.addView(chip(n, cur == k) {
                if (themePref() != k) {
                    if (themeSwitching) return@chip
                    themeSwitching = true
                    prefs.edit().putString("theme", k).putBoolean("reopen_setting", true).apply()
                    restartApp()
                }
            }, LinearLayout.LayoutParams(0, -2, 1f))
        }
        pref.addView(ts, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        pref.addView(note("Tema langsung diganti. Koneksi yang sedang jalan tidak terputus."))
        // garis pemisah + Protokol
        pref.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)).apply { topMargin = dp(16); bottomMargin = dp(16) })
        pref.addView(subTitle("Protokol koneksi"))
        val ps = seg()
        protoChips.clear()
        for ((k, n) in listOf(0 to "SOCKS5", 1 to "HTTP", 2 to "HTTPS")) {
            val b = chip(n, Relay.proto == k, true) { setProto(k) }
            ps.addView(b, LinearLayout.LayoutParams(0, -2, 1f))
            protoChips.add(k to b)
        }
        pref.addView(ps, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        val ph = note("")
        tvProtoHint = ph
        pref.addView(ph)
        // garis pemisah + Bahasa
        pref.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)).apply { topMargin = dp(16); bottomMargin = dp(16) })
        pref.addView(subTitle("Bahasa"))
        val ls = seg()
        langChips.clear()
        for ((code, name) in listOf("id" to "Indonesia", "en" to "English", "zh" to "\u4E2D\u6587")) {
            val b = chip(name, code == I18n.lang, true) { changeLang(code) }
            ls.addView(b, LinearLayout.LayoutParams(0, -2, 1f))
            langChips.add(code to b)
        }
        pref.addView(ls, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        c.addView(pref, LinearLayout.LayoutParams(-1, -2))
        refreshProtoChips()

        // Wallpaper
        val wp = card()
        wp.addView(caps("Wallpaper"))
        wp.addView(TextView(this).apply { text = "Pakai fotomu sendiri sebagai latar aplikasi."; setTextColor(colTextMuted); textSize = 12.5f; setLineSpacing(0f, 1.15f); setPadding(0, dp(8), 0, dp(12)) })
        val wrow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        wrow.addView(TextView(this).apply {
            text = "Pilih dari galeri"; gravity = Gravity.CENTER; typeface = fontMed; textSize = 13.5f
            setTextColor(colOnPrimary); background = roundedBox(colPrimary, 12); setPadding(dp(14), dp(11), dp(14), dp(11))
            setOnClickListener {
                try { startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), 4343) }
                catch (_: Throwable) { LToast.makeText(this@MainActivity, "Tidak ada galeri untuk memilih foto", Toast.LENGTH_SHORT).show() }
            }
        }, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        wrow.addView(TextView(this).apply {
            text = "Hapus"; gravity = Gravity.CENTER; typeface = fontMed; textSize = 13.5f
            setTextColor(colTextSecondary); background = roundedBox(colCardElevated, 12); setPadding(dp(14), dp(11), dp(14), dp(11))
            setOnClickListener {
                prefs.edit().putBoolean("wp_on", false).putBoolean("reopen_setting", true).apply()
                try { java.io.File(filesDir, "wallpaper.jpg").delete() } catch (_: Throwable) {}
                LToast.makeText(this@MainActivity, "Wallpaper dihapus", Toast.LENGTH_SHORT).show()
                restartApp()
            }
        }, LinearLayout.LayoutParams(0, -2, 1f))
        wp.addView(wrow, LinearLayout.LayoutParams(-1, -2))
        c.addView(wp, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

        // Musik (lagu disediakan admin lewat server; aplikasi hanya memutar)
        val mu = card()
        mu.addView(caps("Musik"))
        val muBody = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        musicBox = muBody
        mu.addView(muBody, LinearLayout.LayoutParams(-1, -2))
        c.addView(mu, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        renderMusic()

        // Kirim saran ke admin
        val sg = card()
        sg.addView(caps("Kirim saran"))
        sg.addView(TextView(this).apply { text = "Punya masukan? Tulis di sini, langsung masuk ke admin."; setTextColor(colTextMuted); textSize = 12.5f; setPadding(0, dp(8), 0, dp(10)) })
        val sgIn = EditText(this).apply {
            hint = "Tulis saranmu..."; setHintTextColor(colTextMuted); setTextColor(colTextPrimary); textSize = 14f
            setPadding(dp(14), dp(12), dp(14), dp(12)); minLines = 2; gravity = Gravity.TOP
            background = roundedBox(colCardElevated, 12); maxLines = 6
            setHorizontallyScrolling(false)
        }
        sg.addView(sgIn, LinearLayout.LayoutParams(-1, -2))
        val sgBtn = TextView(this).apply {
            text = "Kirim"; gravity = Gravity.CENTER; typeface = fontMed; textSize = 14f
            setTextColor(colOnPrimary); background = roundedBox(colPrimary, 12); setPadding(0, dp(12), 0, dp(12))
        }
        sg.addView(sgBtn, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) })
        sgBtn.setOnClickListener {
            val txt = sgIn.text.toString().trim()
            if (txt.length < 3) { LToast.makeText(this, "Tulis saranmu dulu.", Toast.LENGTH_SHORT).show(); return@setOnClickListener }
            sgBtn.isEnabled = false; sgBtn.text = "Mengirim..."
            Thread({
                val r = Backend.post("/api/suggest", JSONObject().put("text", txt), prefs.getString("acc_token", "") ?: "")
                runOnUiThread {
                    sgBtn.isEnabled = true; sgBtn.text = "Kirim"
                    if (r.code == 200) { sgIn.setText(""); LToast.makeText(this, "Saran terkirim. Terima kasih!", Toast.LENGTH_SHORT).show() }
                    else LToast.makeText(this, Backend.errorText(r), Toast.LENGTH_LONG).show()
                }
            }, "ProxyPidz-Suggest").apply { isDaemon = true }.start()
        }
        c.addView(sg, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        MusicService.onChange = { runOnUiThread { renderMusic() } }
        loadMusicList()

        // Alat bantu
        val tl = card()
        tl.addView(caps("Lainnya"))
        fun link(title: String, sub: String, onTap: () -> Unit) {
            val r = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(12), 0, dp(12)); isClickable = true
                setOnClickListener { onTap() }
            }
            val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            col.addView(TextView(this).apply { text = title; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed })
            if (sub.isNotEmpty()) col.addView(TextView(this).apply { text = sub; setTextColor(colTextMuted); textSize = 12.5f; setPadding(0, dp(2), 0, 0) })
            r.addView(col, LinearLayout.LayoutParams(0, -2, 1f))
            r.addView(TextView(this).apply { text = "\u203A"; setTextColor(colTextMuted); textSize = 22f; setPadding(dp(10), 0, 0, dp(2)) })
            if (tl.childCount > 1) tl.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))
            tl.addView(r)
        }
        link("Diagnosa jaringan", "Cek koneksi kalau internet tidak jalan") { runDiag() }
        link("Bersihkan sesi & port", "Kalau sering gagal tersambung") { cleanSession() }
        link("Cek pembaruan", appVer()) { checkAppUpdateNow() }
        c.addView(tl, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })

    }

    private fun refreshLangChips() {
        for ((code, v) in langChips) {
            val on = code == I18n.lang
            v.background = if (on) roundedBox(colCardElevated, 11) else null
            v.setTextColor(if (on) colPrimary else colTextSecondary)
        }
    }

    private fun changeLang(code: String) {
        if (code == I18n.lang) return
        I18n.setLang(this, code)
        refreshLangChips()
        refreshAccountLabel()
        refreshModeChips()
        refreshHunt()
        I18n.applyTree(rootFrame)
        LToast.makeText(this, "Bahasa diganti", Toast.LENGTH_SHORT).show()
    }

    // cek pembaruan dari tombol (bukan otomatis): selalu ada jawaban
    private fun checkAppUpdateNow() {
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty()) { LToast.makeText(this, "Login dulu untuk cek pembaruan", Toast.LENGTH_SHORT).show(); return }
        LToast.makeText(this, "Mengecek pembaruan...", Toast.LENGTH_SHORT).show()
        Thread({
            val info = try { Updater.check(token, curVersionCode()) } catch (_: Throwable) { null }
            runOnUiThread {
                if (isFinishing) return@runOnUiThread
                if (info != null) { if (!updateShowing) showUpdateDialog(info) }
                else LToast.makeText(this, "Aplikasi sudah versi terbaru", Toast.LENGTH_SHORT).show()
            }
        }, "ProxyPidz-Update").apply { isDaemon = true }.start()
    }

    // ================= info admin, chat admin, Gmail =================
    private fun applyServerInfo(j: JSONObject) {
        val e = prefs.edit()
        if (j.has("email")) e.putString("acc_email", j.optString("email"))
        if (j.has("ref_code")) e.putString("ref_code", j.optString("ref_code"))
        if (j.has("coins")) e.putInt("coins", j.optInt("coins"))
        if (j.has("day_mb")) e.putInt("day_mb", j.optInt("day_mb", 0))   // batas data harian (MB; 0 = tanpa batas)
        if (j.has("chat_unread")) e.putInt("chat_unread", j.optInt("chat_unread"))
        if (j.has("bonus")) e.putString("bonus_json", (j.optJSONArray("bonus") ?: org.json.JSONArray()).toString())
        if (j.has("notice")) {
            val n = j.optJSONObject("notice")
            if (n != null && n.optString("text").isNotBlank()) e.putString("notice_text", n.optString("text")).putLong("notice_t", n.optLong("t"))
            else e.remove("notice_text").remove("notice_t")
        }
        e.apply()
        runOnUiThread { if (!isFinishing) { refreshNotice(); refreshChatBadge(); refreshAccountLabel(); refreshBonus() } }
    }

    // ---- bonus masa aktif dari admin: tampil di Akun + pop-up sekali, ditekan Klaim ----
    private var bonusDlg: android.app.Dialog? = null
    private var bonusBusy = false
    private fun bonusList(): List<JSONObject> = try {
        val a = org.json.JSONArray(prefs.getString("bonus_json", "[]") ?: "[]")
        val now = System.currentTimeMillis()
        // bonus yang dibatasi tanggal (until) dan tanggalnya sudah lewat: jangan ditampilkan lagi
        (0 until a.length()).mapNotNull { a.optJSONObject(it) }.filter { val u = it.optLong("until", 0L); u <= 0L || u > now }
    } catch (_: Throwable) { emptyList() }
    private fun bonusAmount(b: JSONObject): String {
        val h = Math.round(b.optLong("ms") / 3_600_000.0).toInt()
        val d = h / 24; val r = h % 24
        return "+" + listOf(if (d > 0) "$d hari" else "", if (r > 0) "$r jam" else "").filter { it.isNotEmpty() }.joinToString(" ").ifEmpty { "0 jam" }
    }
    private fun refreshBonus() {
        val list = bonusList()
        if (::bonusCard.isInitialized) {
            bonusCard.removeAllViews()
            bonusCard.visibility = if (list.isEmpty()) View.GONE else View.VISIBLE
            if (list.isNotEmpty()) {
                bonusCard.addView(caps("Bonus untukmu"))
                for (b in list) {
                    val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(12), 0, 0) }
                    row.addView(TextView(this).apply { text = "\uD83C\uDF81"; tag = I18n.NO_TR; textSize = 24f; setPadding(0, 0, dp(12), 0) })
                    val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
                    // judul ditulis admin: tidak diterjemahkan
                    col.addView(TextView(this).apply { text = b.optString("title"); tag = I18n.NO_TR; setTextColor(colTextPrimary); textSize = 14.5f; typeface = fontMed })
                    col.addView(TextView(this).apply { text = bonusAmount(b); setTextColor(colWarning); textSize = 13f; typeface = fontMed; setPadding(0, dp(2), 0, 0) })
                    row.addView(col, LinearLayout.LayoutParams(0, -2, 1f))
                    val id = b.optLong("id")
                    row.addView(TextView(this).apply {
                        text = "Klaim"; setTextColor(colOnPrimary); textSize = 14f; typeface = fontMed; gravity = Gravity.CENTER
                        setPadding(dp(18), dp(9), dp(18), dp(9))
                        background = roundedBox(colPrimary, 14)
                        isClickable = true
                        setOnClickListener { claimBonus(id) }
                    })
                    bonusCard.addView(row)
                }
                bonusCard.addView(TextView(this).apply {
                    text = "Tekan Klaim, masa aktif langsung bertambah."
                    setTextColor(colTextMuted); textSize = 12f; setPadding(0, dp(10), 0, 0)
                })
            }
        }
        val newest = list.maxByOrNull { it.optLong("id") } ?: return
        val nid = newest.optLong("id")
        if (nid > prefs.getLong("bonus_seen", 0L) && bonusDlg?.isShowing != true && noticeDlg?.isShowing != true && gate.visibility != View.VISIBLE) {
            prefs.edit().putLong("bonus_seen", nid).apply()
            bonusDlg = android.app.AlertDialog.Builder(this)
                .setTitle(I18n.tr("Bonus dari admin"))
                .setMessage(newest.optString("title") + "\n\n" + I18n.tr("Tambah masa aktif") + " " + I18n.tr(bonusAmount(newest)))
                .setPositiveButton(I18n.tr("Klaim sekarang")) { _, _ -> claimBonus(nid) }
                .setNegativeButton(I18n.tr("Nanti"), null)
                .show()
        }
    }
    private fun claimBonus(id: Long) {
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty() || bonusBusy) return
        bonusBusy = true
        LToast.makeText(this, "Mengklaim bonus…", Toast.LENGTH_SHORT).show()
        Thread({
            val r = try { Backend.post("/api/bonus/claim", JSONObject().put("id", id), token) } catch (_: Throwable) { null }
            runOnUiThread {
                bonusBusy = false
                if (isFinishing) return@runOnUiThread
                val j = r?.json
                if (r != null && r.code == 200 && j != null && j.optBoolean("ok")) {
                    prefs.edit().putLong("acc_until", j.optLong("vip_until", prefs.getLong("acc_until", 0L)))
                        .putString("bonus_json", (j.optJSONArray("bonus") ?: org.json.JSONArray()).toString()).apply()
                    LToast.makeText(this, I18n.tr("Bonus diklaim") + ": " + I18n.tr(bonusAmount(j)), Toast.LENGTH_LONG).show()
                    refreshAccountLabel(); refreshBonus()
                } else {
                    val msg = j?.optString("error").orEmpty().ifBlank { if (r == null) "Tidak bisa menghubungi server. Cek internet." else Backend.errorText(r) }
                    LToast.makeText(this, msg, Toast.LENGTH_LONG).show()
                    if (r?.code == 400) { prefs.edit().putString("bonus_json", org.json.JSONArray(bonusList().filter { it.optLong("id") != id }).toString()).apply(); refreshBonus() }
                }
            }
        }, "ProxyPidz-Bonus").apply { isDaemon = true }.start()
    }

    private var noticeDlg: android.app.Dialog? = null
    private fun refreshNotice() {
        if (!::adminNoteCard.isInitialized) return
        val text = prefs.getString("notice_text", "") ?: ""
        val t = prefs.getLong("notice_t", 0L)
        adminNoteCard.visibility = if (text.isBlank()) View.GONE else View.VISIBLE
        adminNoteText.text = text
        // info baru: tampil sekali sebagai pop-up (teks info tidak diterjemahkan, ditulis admin)
        if (text.isNotBlank() && t > prefs.getLong("notice_seen", 0L) && noticeDlg?.isShowing != true && gate.visibility != View.VISIBLE) {
            // teks tulisan admin ditampilkan apa adanya (tidak diterjemahkan)
            noticeDlg = android.app.AlertDialog.Builder(this)
                .setTitle(I18n.tr("Info dari admin"))
                .setMessage(text)
                .setPositiveButton(I18n.tr("Oke")) { _, _ -> prefs.edit().putLong("notice_seen", t).apply() }
                .setOnCancelListener { prefs.edit().putLong("notice_seen", t).apply() }
                .show()
        }
    }

    private fun refreshChatBadge() {
        val n = prefs.getInt("chat_unread", 0)
        fabBadge?.let { b -> b.text = if (n > 9) "9+" else n.toString(); b.visibility = if (n > 0) View.VISIBLE else View.GONE }
    }

    // ---- layar chat admin di dalam app ----
    private var chatSendHook: (() -> Unit)? = null
    private fun showChat() {
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty()) { LToast.makeText(this, "Login dulu untuk chat admin", Toast.LENGTH_SHORT).show(); return }
        val dlg = android.app.Dialog(this)
        dlg.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply { setColor(colBg); val r = dp(26).toFloat(); cornerRadii = floatArrayOf(r, r, r, r, 0f, 0f, 0f, 0f) }
        }
        val head = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(18), dp(16), dp(12), dp(12)) }
        head.addView(ImageView(this).apply { setImageResource(R.drawable.logo_proxypidz) }, LinearLayout.LayoutParams(dp(40), dp(40)))
        val hc = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(10), 0, 0, 0) }
        hc.addView(TextView(this).apply { text = "Chat admin"; setTextColor(colTextPrimary); textSize = 16f; typeface = fontBold })
        hc.addView(TextView(this).apply { text = "Biasanya dibalas dalam beberapa menit"; setTextColor(colTextMuted); textSize = 12f })
        head.addView(hc, LinearLayout.LayoutParams(0, -2, 1f))
        head.addView(TextView(this).apply {
            text = "\u2715"; tag = I18n.NO_TR; setTextColor(colTextSecondary); textSize = 18f; gravity = Gravity.CENTER
            background = circle(colCardElevated); setOnClickListener { dlg.dismiss() }
        }, LinearLayout.LayoutParams(dp(36), dp(36)))
        box.addView(head)
        box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))

        val msgs = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(14), dp(10), dp(14), dp(10)) }
        val sv = ScrollView(this).apply { addView(msgs); overScrollMode = View.OVER_SCROLL_NEVER }
        box.addView(sv, LinearLayout.LayoutParams(-1, 0, 1f))
        val empty = TextView(this).apply {
            text = "Belum ada pesan. Tulis pertanyaanmu, admin akan membalas di sini."
            setTextColor(colTextMuted); textSize = 13f; gravity = Gravity.CENTER; setPadding(dp(20), dp(40), dp(20), dp(20))
        }
        msgs.addView(empty)

        // baris tulis pesan
        box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))
        val inRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(10), dp(8), dp(10), dp(12)) }
        val photo = TextView(this).apply {
            text = "\uD83D\uDCF7"; tag = I18n.NO_TR; textSize = 20f; gravity = Gravity.CENTER
            background = circle(colCardElevated)
            setOnClickListener {
                try { startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), 4242) }
                catch (_: Throwable) { LToast.makeText(this@MainActivity, "Tidak ada galeri untuk memilih foto", Toast.LENGTH_SHORT).show() }
            }
        }
        inRow.addView(photo, LinearLayout.LayoutParams(dp(44), dp(44)))
        val input = EditText(this).apply {
            hint = "Tulis pesan..."
            setTextColor(colTextPrimary); setHintTextColor(colTextMuted); textSize = 14.5f
            maxLines = 4; inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
            setPadding(dp(14), dp(10), dp(14), dp(10))
            background = roundedBox(colCard, 22, colStroke, 1)
        }
        inRow.addView(input, LinearLayout.LayoutParams(0, -2, 1f).apply { leftMargin = dp(8); rightMargin = dp(8) })
        val send = TextView(this).apply {
            text = "Kirim"; setTextColor(colOnPrimary); textSize = 14f; typeface = fontMed; gravity = Gravity.CENTER
            setPadding(dp(16), dp(11), dp(16), dp(11)); background = roundedBox(colPrimary, 22)
        }
        inRow.addView(send)
        box.addView(inRow)

        var lastId = 0
        val imgCache = HashMap<Int, android.graphics.Bitmap?>()
        fun down() { sv.post { sv.fullScroll(View.FOCUS_DOWN) } }
        fun bubble(o: JSONObject) {
            if (empty.parent != null) msgs.removeView(empty)
            val mine = o.optInt("a") == 0
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = if (mine) Gravity.END else Gravity.START; setPadding(0, dp(4), 0, dp(4)) }
            val col = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(12), dp(9), dp(12), dp(7))
                background = GradientDrawable().apply {
                    setColor(if (mine) colPrimary else colCard)
                    val r = dp(18).toFloat(); val s0 = dp(5).toFloat()
                    cornerRadii = if (mine) floatArrayOf(r, r, s0, s0, r, r, r, r) else floatArrayOf(s0, s0, r, r, r, r, r, r)
                    if (!mine) setStroke(dp(1), colStroke)
                }
                tag = I18n.NO_TR
            }
            val fid = o.optInt("f")
            if (fid > 0) {
                val iv = ImageView(this).apply { adjustViewBounds = true; scaleType = ImageView.ScaleType.FIT_CENTER; minimumHeight = dp(60) }
                col.addView(iv, LinearLayout.LayoutParams(dp(200), -2))
                val cached = imgCache[fid]
                if (cached != null) iv.setImageBitmap(cached)
                else Thread({
                    val r = try { Backend.post("/api/chat/file", JSONObject().put("id", fid), token) } catch (_: Throwable) { null }
                    val bm = try { r?.json?.optString("data")?.let { d -> val by = android.util.Base64.decode(d, android.util.Base64.DEFAULT); android.graphics.BitmapFactory.decodeByteArray(by, 0, by.size) } } catch (_: Throwable) { null }
                    imgCache[fid] = bm
                    runOnUiThread { if (bm != null) iv.setImageBitmap(bm) }
                }, "ProxyPidz-ChatImg").apply { isDaemon = true }.start()
            }
            val t = o.optString("t")
            if (t.isNotEmpty()) col.addView(TextView(this).apply {
                text = t; textSize = 14f; setLineSpacing(0f, 1.2f); setTextIsSelectable(true)
                setTextColor(if (mine) colOnPrimary else colTextPrimary)
            })
            col.addView(TextView(this).apply {
                text = java.text.SimpleDateFormat("d MMM, HH:mm", java.util.Locale.getDefault()).format(java.util.Date(o.optLong("ts")))
                textSize = 10.5f; setTextColor(if (mine) Color.parseColor("#D6E2FB") else colTextMuted)
                gravity = Gravity.END; setPadding(0, dp(3), 0, 0)
            })
            row.addView(col, LinearLayout.LayoutParams(-2, -2).apply { if (mine) leftMargin = dp(48) else rightMargin = dp(48) })
            msgs.addView(row)
        }
        var busy = false
        fun load() {
            if (busy) return
            busy = true
            Thread({
                val r = try { Backend.post("/api/chat/list", JSONObject().put("after", lastId), token) } catch (_: Throwable) { null }
                val arr = r?.json?.optJSONArray("msgs")
                runOnUiThread {
                    busy = false
                    if (r != null && r.code == 401) { dlg.dismiss(); kickedOut(r); return@runOnUiThread }
                    if (arr != null && arr.length() > 0) {
                        for (i in 0 until arr.length()) { val o = arr.getJSONObject(i); if (o.optInt("id") > lastId) { bubble(o); lastId = o.optInt("id") } }
                        down()
                    }
                    prefs.edit().putInt("chat_unread", 0).apply(); refreshChatBadge()
                }
            }, "ProxyPidz-Chat").apply { isDaemon = true }.start()
        }
        fun sendBody(body: JSONObject, onDone: (Boolean) -> Unit) {
            Thread({
                val r = try { Backend.post("/api/chat/send", body, token) } catch (_: Throwable) { null }
                runOnUiThread {
                    val ok = r != null && r.code == 200
                    if (!ok) LToast.makeText(this, r?.json?.optString("error")?.ifEmpty { null } ?: "Pesan gagal terkirim. Cek internet.", Toast.LENGTH_SHORT).show()
                    onDone(ok); load()
                }
            }, "ProxyPidz-ChatSend").apply { isDaemon = true }.start()
        }
        send.setOnClickListener {
            val t = input.text.toString().trim()
            if (t.isEmpty()) return@setOnClickListener
            send.isEnabled = false; send.alpha = 0.5f
            sendBody(JSONObject().put("text", t)) { ok -> send.isEnabled = true; send.alpha = 1f; if (ok) input.setText("") }
        }
        chatSendHook = { load() }
        chatPhotoSender = { dataUrl -> sendBody(JSONObject().put("img", dataUrl)) {} }
        val poll = object : Runnable { override fun run() { if (dlg.isShowing) { load(); ui.postDelayed(this, 4000) } } }
        dlg.setOnDismissListener { chatSendHook = null; chatPhotoSender = null; ui.removeCallbacks(poll) }

        I18n.applyTree(box)
        dlg.setContentView(box)
        dlg.window?.let { w ->
            w.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
            w.setGravity(Gravity.BOTTOM)
            w.setLayout(-1, (resources.displayMetrics.heightPixels * 0.9f).toInt())
            w.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        }
        dlg.show()
        load()
        ui.postDelayed(poll, 4000)
    }

    private var chatPhotoSender: ((String) -> Unit)? = null
    // foto dari galeri: diperkecil (sisi terpanjang 1280 px, JPEG) supaya cepat terkirim dan muat di batas server
    private fun sendChatPhoto(uri: android.net.Uri) {
        val sender = chatPhotoSender ?: return
        LToast.makeText(this, "Mengirim foto...", Toast.LENGTH_SHORT).show()
        Thread({
            val dataUrl = try {
                val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
                contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it, null, o) }
                var sample = 1
                while (maxOf(o.outWidth, o.outHeight) / sample > 2560) sample *= 2
                val bm0 = contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it, null, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample }) }
                    ?: throw IllegalStateException()
                val sc = minOf(1f, 1280f / maxOf(bm0.width, bm0.height))
                val bm = if (sc < 1f) android.graphics.Bitmap.createScaledBitmap(bm0, (bm0.width * sc).toInt(), (bm0.height * sc).toInt(), true) else bm0
                var q = 80
                var out: String
                do {
                    val bos = java.io.ByteArrayOutputStream()
                    bm.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, bos)
                    out = "data:image/jpeg;base64," + android.util.Base64.encodeToString(bos.toByteArray(), android.util.Base64.NO_WRAP)
                    q -= 15
                } while (out.length > 880_000 && q >= 20)
                if (out.length > 880_000) null else out
            } catch (_: Throwable) { null }
            runOnUiThread {
                if (dataUrl == null) LToast.makeText(this, "Foto tidak bisa dikirim", Toast.LENGTH_SHORT).show()
                else sender(dataUrl)
            }
        }, "ProxyPidz-ChatPhoto").apply { isDaemon = true }.start()
    }

    // ---- tautkan Gmail: isi email -> kode OTP dikirim -> masukkan kode ----
    private fun askEmail() {
        val token = prefs.getString("acc_token", "") ?: ""
        if (token.isEmpty()) { LToast.makeText(this, "Login dulu", Toast.LENGTH_SHORT).show(); return }
        val et = EditText(this).apply {
            hint = "nama@gmail.com"; inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
            setPadding(dp(16), dp(12), dp(16), dp(12))
        }
        val wrap = FrameLayout(this).apply { setPadding(dp(20), dp(8), dp(20), 0); addView(et) }
        I18n.applyTree(wrap)
        LAlert(this)
            .setTitle("Tambah / ganti Gmail")
            .setMessage("Kode 6 digit akan dikirim ke Gmail ini. Gmail dipakai untuk lupa password dan masuk web.")
            .setView(wrap)
            .setPositiveButton("Kirim kode") { _, _ ->
                val email = et.text.toString().trim()
                if (email.isEmpty()) return@setPositiveButton
                LToast.makeText(this, "Mengirim kode...", Toast.LENGTH_SHORT).show()
                Thread({
                    val r = try { Backend.post("/api/email/start", JSONObject().put("email", email), token) } catch (_: Throwable) { null }
                    runOnUiThread {
                        val rid = r?.json?.optLong("rid", 0L) ?: 0L
                        if (r != null && r.code == 200 && rid > 0) askEmailCode(rid, r.json?.optString("email") ?: email)
                        else LToast.makeText(this, r?.json?.optString("error")?.ifEmpty { null } ?: "Gagal mengirim kode. Cek internet.", Toast.LENGTH_LONG).show()
                    }
                }, "ProxyPidz-Email").apply { isDaemon = true }.start()
            }
            .setNegativeButton("Batal", null)
            .show()
    }

    private fun askEmailCode(rid: Long, masked: String) {
        val token = prefs.getString("acc_token", "") ?: ""
        val et = EditText(this).apply {
            hint = "6 digit"; inputType = InputType.TYPE_CLASS_NUMBER
            filters = arrayOf(android.text.InputFilter.LengthFilter(6))
            textSize = 20f; gravity = Gravity.CENTER; letterSpacing = 0.3f
            setPadding(dp(16), dp(12), dp(16), dp(12))
        }
        val wrap = FrameLayout(this).apply { setPadding(dp(20), dp(8), dp(20), 0); addView(et) }
        I18n.applyTree(wrap)
        LAlert(this)
            .setTitle("Masukkan kode")
            .setMessage("Kode dikirim ke $masked. Cek juga folder spam. Berlaku 10 menit.")
            .setView(wrap)
            .setPositiveButton("Simpan") { _, _ ->
                val code = et.text.toString().trim()
                Thread({
                    val r = try { Backend.post("/api/email/verify", JSONObject().put("rid", rid).put("code", code), token) } catch (_: Throwable) { null }
                    runOnUiThread {
                        if (r != null && r.code == 200 && r.json?.optBoolean("ok") == true) {
                            prefs.edit().putString("acc_email", r.json.optString("email")).apply()
                            refreshAccountLabel()
                            LToast.makeText(this, "Gmail tersimpan", Toast.LENGTH_SHORT).show()
                        } else {
                            LToast.makeText(this, r?.json?.optString("error")?.ifEmpty { null } ?: "Gagal menyimpan. Cek internet.", Toast.LENGTH_LONG).show()
                            askEmailCode(rid, masked)
                        }
                    }
                }, "ProxyPidz-EmailOk").apply { isDaemon = true }.start()
            }
            .setNegativeButton("Batal", null)
            .show()
    }

    // ================= Asisten CS =================
    // Tanya-jawab berpilihan: pengguna mengetuk pilihan, asisten menjawab, memberi saran, dan bisa langsung menjalankan
    // langkahnya (tempel IP, pilih mode, sambungkan, buka izin, diagnosa, chat admin).
    private fun showCs() {
        val dlg = android.app.Dialog(this)
        dlg.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply {
                setColor(colBg)
                val r = dp(26).toFloat()
                cornerRadii = floatArrayOf(r, r, r, r, 0f, 0f, 0f, 0f)
            }
        }
        // garis pegangan (drag handle) seperti bottom-sheet di mockup
        box.addView(View(this).apply {
            background = roundedBox(colTextMuted, 4)
        }, LinearLayout.LayoutParams(dp(40), dp(4)).apply { topMargin = dp(10); bottomMargin = dp(4); gravity = Gravity.CENTER_HORIZONTAL })
        // kepala: logo + nama + tutup
        val head = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(18), dp(10), dp(12), dp(12))
        }
        // avatar CS: agen berheadset di lingkaran biru
        head.addView(FrameLayout(this).apply {
            background = circle(colPrimary)
            addView(ImageView(context).apply { setImageResource(R.drawable.ic_chat) }, FrameLayout.LayoutParams(dp(26), dp(26), Gravity.CENTER))
        }, LinearLayout.LayoutParams(dp(42), dp(42)))
        val hc = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(10), 0, 0, 0) }
        hc.addView(TextView(this).apply { text = "CS Proxy Pidz"; setTextColor(colTextPrimary); textSize = 16f; typeface = fontBold })
        hc.addView(LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            addView(View(context).apply { background = circle(colSuccess) }, LinearLayout.LayoutParams(dp(7), dp(7)).apply { rightMargin = dp(6) })
            addView(TextView(context).apply { text = "Online, langsung dijawab"; setTextColor(colTextMuted); textSize = 12f })
        })
        head.addView(hc, LinearLayout.LayoutParams(0, -2, 1f))
        head.addView(TextView(this).apply {
            text = "\u2715"; tag = I18n.NO_TR; setTextColor(colTextSecondary); textSize = 18f; gravity = Gravity.CENTER
            background = circle(colCardElevated)
            setOnClickListener { dlg.dismiss() }
        }, LinearLayout.LayoutParams(dp(36), dp(36)))
        box.addView(head)
        box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))

        val msgs = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(14), dp(10), dp(14), dp(6)) }
        val sv = ScrollView(this).apply { addView(msgs); overScrollMode = View.OVER_SCROLL_NEVER }
        box.addView(sv, LinearLayout.LayoutParams(-1, 0, 1f))
        val opts = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(14), dp(8), dp(14), dp(16)) }
        val optMax = (resources.displayMetrics.heightPixels * 0.40f).toInt()
        val optScroll = object : ScrollView(this) {
            override fun onMeasure(w: Int, h: Int) = super.onMeasure(w, View.MeasureSpec.makeMeasureSpec(optMax, View.MeasureSpec.AT_MOST))
        }.apply { addView(opts); overScrollMode = View.OVER_SCROLL_NEVER }
        box.addView(View(this).apply { setBackgroundColor(colStroke) }, LinearLayout.LayoutParams(-1, dp(1)))
        box.addView(TextView(this).apply {
            text = "Pilih topik bantuan"; setTextColor(colTextMuted); textSize = 12f
            setPadding(dp(18), dp(12), dp(18), dp(0))
        })
        box.addView(optScroll, LinearLayout.LayoutParams(-1, -2))

        fun down() { sv.post { sv.fullScroll(View.FOCUS_DOWN) } }
        fun bubble(t: String, mine: Boolean) {
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = if (mine) Gravity.END else Gravity.START; setPadding(0, dp(5), 0, dp(5)) }
            val b = TextView(this).apply {
                text = t; textSize = 14f; setLineSpacing(0f, 1.2f)
                setTextColor(if (mine) colOnPrimary else colTextPrimary)
                setPadding(dp(14), dp(10), dp(14), dp(10))
                background = GradientDrawable().apply {
                    setColor(if (mine) colPrimary else colCard)
                    val r = dp(18).toFloat(); val s0 = dp(5).toFloat()
                    cornerRadii = if (mine) floatArrayOf(r, r, s0, s0, r, r, r, r) else floatArrayOf(s0, s0, r, r, r, r, r, r)
                    if (!mine) setStroke(dp(1), colStroke)
                }
            }
            row.addView(b, LinearLayout.LayoutParams(-2, -2).apply { if (mine) leftMargin = dp(48) else rightMargin = dp(36) })
            I18n.applyTree(row)
            msgs.addView(row)
            down()
        }
        fun bot(t: String) = bubble(t, false)
        fun me(t: String) = bubble(t, true)
        // pilihan jawaban: tombol lebar; yang pertama (utama) berwarna
        fun choose(vararg items: Pair<String, () -> Unit>) {
            opts.removeAllViews()
            items.forEachIndexed { i, (label, act) ->
                val isBack = label.startsWith("\u2190")
                val main = i == 0 && items.size > 1 && !isBack
                val isAdmin = label.contains("admin", true)
                val row = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                    setPadding(dp(16), dp(13), dp(14), dp(13))
                    background = if (main) roundedBox(colPrimary, 16) else roundedBox(colCard, 16, tc("#C9D8F6", "#2D4270"), 1)
                    isClickable = true
                    setOnClickListener {
                        me(I18n.tr(label))
                        opts.removeAllViews()
                        ui.postDelayed({ if (dlg.isShowing) act() }, 350)
                    }
                }
                row.addView(TextView(this).apply {
                    text = label; textSize = 14f; typeface = fontMed
                    setTextColor(if (main) colOnPrimary else if (isAdmin) colTextPrimary else colPrimary)
                }, LinearLayout.LayoutParams(0, -2, 1f))
                // ikon buntut: utama = panah; "Chat dengan admin" = ikon chat; sisanya = chevron; tombol kembali = tanpa ikon
                if (!isBack) {
                    val icRes = if (main) R.drawable.ic_arrow_fwd else if (isAdmin) R.drawable.ic_chat else R.drawable.ic_chevron_right
                    val icCol = if (main) colOnPrimary else if (isAdmin) colPrimary else colTextMuted
                    row.addView(iconView(icRes, icCol), LinearLayout.LayoutParams(dp(18), dp(18)).apply { leftMargin = dp(8) })
                }
                opts.addView(row, LinearLayout.LayoutParams(-1, -2).apply { topMargin = if (i == 0) 0 else dp(8) })
            }
            I18n.applyTree(opts)
            down()
        }

        lateinit var menu: () -> Unit
        val back = "\u2190 Kembali ke menu" to { menu() }
        val name = (prefs.getString("acc_user", "") ?: "").trim()

        // ---- alur Cara pakai: 1 tempel IP -> 2 saran mode -> 3 sambungkan ----
        fun step3Target() {
            bot("Langkah 3 dari 3: tekan Sambungkan. App mencari proxy lalu langsung tersambung; hasilnya tampil di tab Target dan Koneksi.")
            choose("Sambungkan sekarang" to { dlg.dismiss(); showPage(1); connectFromInput() }, back)
        }
        fun step3Hunt() {
            bot("Langkah 3 dari 3: tekan Cari IP. Tunggu sampai muncul hasil terbaik, lalu tekan Hubungkan di kartu hasilnya.")
            choose("Mulai Cari IP sekarang" to { dlg.dismiss(); showPage(2); if (!searching) btnList.performClick() }, back)
        }
        fun setTargetMode(m: String) { matchMode = m; prefs.edit().putString("match_mode", m).apply(); refreshModeChips() }
        fun setHunt(m: String) { huntMode = m; prefs.edit().putString("hunt_mode", m).apply(); refreshHunt() }
        fun step2(ip: String) {
            var t = "Langkah 2 dari 3: pilih cara mencari proxy.\n\nSaranku: Fleksibel. Paling cepat, ikut stok yang ada, dan otomatis memilih IP terdekat dari target.\nKalau kota dan ASN harus sama persis, pakai Cari IP \u2013 Smart Mode."
            if (ip.contains(':')) t += "\n\nTarget IPv6: app mencari IP keluar IPv6; kalau stoknya tidak ada, otomatis memakai IPv4."
            bot(t)
            choose(
                "Fleksibel (disarankan)" to { setTargetMode("fleksi"); step3Target() },
                "Tercocok (lebih ketat)" to { setTargetMode("cocok"); step3Target() },
                "Cari IP \u2013 Smart Mode (kota & ASN sama; Maksimal = oktet paling mirip)" to { setHunt("smart"); step3Hunt() },
                "Cari IP \u2013 Akurat (IP nyasar)" to { setHunt("akurat"); step3Hunt() },
                back
            )
        }
        fun afterPaste(ip: String, tries: Int) {
            val g = targetGeo
            if (g != null && targetIp == ip) {
                bot("Lokasi target: " + listOf(g.city, g.region, g.country).filter { it.isNotBlank() }.joinToString(", ") +
                    (if (g.asn.isNotBlank()) " \u00B7 " + g.asn else ""))
                step2(ip)
            } else if (tries < 16) ui.postDelayed({ if (dlg.isShowing) afterPaste(ip, tries + 1) }, 400)
            else { bot("Lokasinya belum terbaca, tapi kamu tetap bisa lanjut."); step2(ip) }
        }
        lateinit var step1: () -> Unit
        fun paste() {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = cm.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString()?.trim() ?: ""
            val ip = extractTargetIp(clip)
            if (ip == null) {
                bot("Clipboard belum berisi IP. Salin dulu IP-nya (contoh: 182.8.179.5), lalu tekan lagi.")
                choose("Tempel IP dari clipboard" to { paste() }, "Aku ketik sendiri di tab Target" to { dlg.dismiss(); showPage(1); inputIp.requestFocus() }, back)
                return
            }
            inputIp.setText(ip); inputIp.setSelection(ip.length)
            bot("IP $ip sudah ditempel. Membaca lokasinya...")
            afterPaste(ip, 0)
        }
        step1 = {
            val cur = extractTargetIp(inputIp.text.toString())
            bot("Langkah 1 dari 3: salin IP target (IP yang lokasinya mau ditiru), lalu tekan tombol di bawah.")
            if (cur != null) choose("Tempel IP dari clipboard" to { paste() }, "Pakai IP yang sudah ada ($cur)" to { afterPaste(cur, 0) }, back)
            else choose("Tempel IP dari clipboard" to { paste() }, "Aku ketik sendiri di tab Target" to { dlg.dismiss(); showPage(1); inputIp.requestFocus() }, back)
        }

        // ---- saran mode ----
        fun modes() {
            bot("Kebutuhanmu yang mana? Pilih salah satu, nanti kusarankan modenya.")
            choose(
                "Cepat tersambung, lokasi kira-kira dekat" to {
                    setTargetMode("fleksi")
                    bot("Pakai Fleksibel di tab Target. Ikut stok provider, dan dari IP yang tersedia dipilih yang paling dekat dengan target. Mode sudah kupilihkan.")
                    choose("Lanjut: tempel IP" to { step1() }, back)
                },
                "Kota & ASN harus sama persis" to {
                    setHunt("smart")
                    bot("Pakai Cari IP \u2013 Smart Mode. Hanya menampilkan IP yang negara, provinsi, kota, dan ASN-nya sama, dicek dengan 2 sumber lokasi. Mode sudah kupilihkan.")
                    choose("Lanjut: tempel IP" to { step1() }, back)
                },
                "IP harus mirip (oktet depan sama)" to {
                    setHunt("smart")
                    bot("Pakai Cari IP \u2013 Smart Mode dengan intensitas Maksimal. Kota + ASN sama, lalu terus diburu yang oktetnya paling mirip. Mode sudah kupilihkan.")
                    choose("Lanjut: tempel IP" to { step1() }, back)
                },
                "Saring sendiri (negara, provinsi, kota, ISP)" to {
                    setHunt("custom")
                    bot("Pakai Cari IP \u2013 Custom. Isi negara (wajib), lalu provinsi, kota, ISP/ASN, atau kode pos sesuai kebutuhan. Mode sudah kupilihkan.")
                    choose("Buka Cari IP" to { dlg.dismiss(); showPage(2) }, back)
                },
                back
            )
        }

        menu = {
            bot("Mau dibantu apa?")
            choose(
                "Cara pakai, langkah demi langkah" to { step1() },
                "Mode mana yang cocok untukku?" to { modes() },
                "Tersambung tapi internet tidak jalan" to {
                    bot("Biasanya karena HP membatasi app di latar. Coba:\n1. Baterai Proxy Pidz = Tidak dibatasi\n2. Data latar belakang = aktif, Penghemat Data = mati\n3. Buka Setting (ikon roda gigi di atas) > Protokol, pilih HTTP atau HTTPS, lalu sambung ulang\n4. Masih gagal? Jalankan Diagnosa jaringan dan kirim screenshot-nya ke admin.")
                    choose(
                        "Buka pengaturan izin" to {
                            val pm = getSystemService(android.os.PowerManager::class.java)
                            val ok = try { pm != null && pm.isIgnoringBatteryOptimizations(packageName) } catch (_: Throwable) { true }
                            var done = false
                            if (!ok) try { startActivity(Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:$packageName"))); done = true } catch (_: Throwable) {}
                            if (!done) openAppSettings()
                            menu()
                        },
                        "Jalankan Diagnosa jaringan" to { dlg.dismiss(); runDiag() },
                        back
                    )
                },
                "Lokasi tidak sesuai target" to {
                    bot("IP dari provider diambil acak dari stok lokasi itu. Fleksibel memilih yang paling dekat; kalau stok kota kosong, dipakai kota terdekat di provinsi yang sama (jaraknya tertulis di layar).\n\nKalau kota harus sama persis, pakai Cari IP \u2013 Smart Mode: hanya menampilkan IP yang kota dan ASN-nya sama.")
                    choose("Buka Cari IP \u2013 Smart Mode" to { setHunt("smart"); dlg.dismiss(); showPage(2) }, back)
                },
                "Gagal tersambung" to {
                    bot("Coba urutan ini:\n1. Ketuk Bersihkan sesi & port, lalu sambung lagi\n2. Pastikan VIP masih aktif (lihat tab Akun)\n3. Pakai mode Fleksibel, karena stok kota kecil kadang kosong sementara\n4. Kalau tetap gagal, screenshot pesannya dan kirim ke admin.")
                    choose(
                        "Bersihkan sesi & port sekarang" to { cleanSession(); bot("Sesi dibersihkan. Silakan sambungkan lagi."); choose(back) },
                        "Chat dengan admin" to { dlg.dismiss(); showChat() },
                        back
                    )
                },
                "Beli / perpanjang VIP" to {
                    bot("Paket dibeli atau diperpanjang lewat web. Setelah admin mengonfirmasi pembayaran, masa aktif langsung bertambah. Cukup buka app lagi.")
                    choose("Buka web pembelian" to { openWeb(); menu() }, back)
                },
                "Ganti HP / login ditolak" to {
                    bot("Satu akun hanya untuk 1 HP. Kalau ganti HP atau login ditolak, minta admin melepas HP lama, lalu login lagi di HP baru.")
                    choose("Chat dengan admin" to { dlg.dismiss(); showChat() }, back)
                },
                "Chat dengan admin" to {
                    bot("Chat admin ada langsung di app ini, bisa kirim teks dan foto. Balasan admin muncul di sana, dan tombol bantuan diberi tanda angka kalau ada pesan baru.")
                    choose("Buka chat admin" to { dlg.dismiss(); showChat() }, back)
                }
            )
        }

        bot(if (name.isNotEmpty()) "Halo, $name! Aku asisten Proxy Pidz." else "Halo! Aku asisten Proxy Pidz.")
        menu()

        I18n.applyTree(box)
        dlg.setContentView(box)
        dlg.window?.let { w ->
            w.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
            w.setGravity(Gravity.BOTTOM)
            w.setLayout(-1, (resources.displayMetrics.heightPixels * 0.82f).toInt())
            w.attributes = w.attributes.apply { windowAnimations = android.R.style.Animation_InputMethod }
        }
        dlg.show()
    }

    private fun cleanSession() {
        if (ProxyVpnService.running) {
            startService(Intent(this, ProxyVpnService::class.java).setAction(ProxyVpnService.ACTION_STOP))
        }
        selectedRow = null
        pendingRow = null
        pinnedNotice = null
        ProxyVpnService.lastError = ""
        Relay.resetStats()
        ui.postDelayed({ updateConnectionUi() }, 400)
        LToast.makeText(this, "Sesi dibersihkan", Toast.LENGTH_SHORT).show()
    }

    private fun pasteFromClipboard() {
        val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        val clip = cm.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString()?.trim()
        if (!clip.isNullOrEmpty()) {
            inputIp.setText(clip)
            inputIp.setSelection(clip.length)
            LToast.makeText(this, "IP ditempel", Toast.LENGTH_SHORT).show()
        } else {
            LToast.makeText(this, "Clipboard kosong", Toast.LENGTH_SHORT).show()
        }
    }

    // Alur: tempel IP -> jabat tangan SOCKS5 -> langsung nyalakan VPN. Tidak ada mode cadangan
    // lewat IP asli HP, jadi kalau tersambung berarti memang lewat proxy.
    private fun refreshCountryLabel() {
        val name = diCountries.firstOrNull { it.second == diCc }?.first ?: "Indonesia"
        btnCountry.text = "Negara: $name  \u25BE"
    }

    // nama HP yang mudah dikenali (mis. "Infinix HOT 30 (X6831)"): nama perangkat dari pengaturan HP kalau ada, plus kode model
    private val devName: String by lazy {
        val model = "${Build.MANUFACTURER} ${Build.MODEL}".trim()
        val nice = try {
            (android.provider.Settings.Global.getString(contentResolver, "device_name")
                ?: android.provider.Settings.Secure.getString(contentResolver, "bluetooth_name") ?: "").trim()
        } catch (_: Throwable) { "" }
        val m = Build.MODEL.trim()
        val name = when {
            nice.isEmpty() || nice.equals(m, true) || nice.equals(model, true) -> model
            nice.contains(m, true) -> nice
            else -> "$nice ($m)"
        }
        name.replace(Regex("[^\\w .()+\\-]"), "").take(60)
    }

    private val deviceId: String by lazy {
        try { android.provider.Settings.Secure.getString(contentResolver, android.provider.Settings.Secure.ANDROID_ID) ?: "x" } catch (_: Throwable) { "x" }
    }

    // ---------- layar wajib login ----------
    private lateinit var gate: LinearLayout
    private lateinit var gateUser: EditText
    private lateinit var gatePass: EditText
    private lateinit var gateMsg: TextView
    private lateinit var gateBtn: TextView

    private fun buildGate(): LinearLayout {
        val g = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(colBg)
            setPadding(dp(28), dp(24), dp(28), dp(24))
            isClickable = true
        }
        g.addView(ImageView(this).apply {
            setImageResource(R.drawable.logo_proxypidz)
            scaleType = ImageView.ScaleType.FIT_CENTER
        }, LinearLayout.LayoutParams(dp(112), dp(112)))
        g.addView(TextView(this).apply {
            text = "Proxy Pidz"
            setTextColor(colTextPrimary)
            textSize = 26f
            typeface = fontBold
            gravity = Gravity.CENTER
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8) })
        g.addView(TextView(this).apply {
            text = "Masuk dengan akun VIP kamu"
            setTextColor(colTextSecondary)
            textSize = 14.5f
            gravity = Gravity.CENTER
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4); bottomMargin = dp(28) })

        fun field(h: String, secret: Boolean) = EditText(this).apply {
            hint = h
            setHintTextColor(colTextMuted)
            setTextColor(colTextPrimary)
            textSize = 16f
            maxLines = 1
            inputType = if (secret) InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            else InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setPadding(dp(18), dp(15), dp(18), dp(15))
            background = roundedBox(colCard, 16, colStroke, 1)
            elevation = dp(2).toFloat()
        }
        gateUser = field("Username", false)
        gatePass = field("Password", true)
        g.addView(gateUser, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        g.addView(gatePass, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })

        gateMsg = TextView(this).apply {
            setTextColor(colDanger)
            textSize = 13.5f
            gravity = Gravity.CENTER
        }
        g.addView(gateMsg, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4); bottomMargin = dp(12) })

        gateBtn = TextView(this).apply {
            text = "Masuk"
            gravity = Gravity.CENTER
            setTextColor(colOnPrimary)
            textSize = 16f
            typeface = fontMed
            setPadding(0, dp(15), 0, dp(15))
            background = roundedBox(colPrimary, 16)
            setOnClickListener { gateLogin() }
        }
        g.addView(gateBtn, LinearLayout.LayoutParams(-1, -2))
        g.addView(TextView(this).apply {
            text = "Belum punya akun? Daftar dan beli paket di\n" + SERVER_URL.removePrefix("https://")
            setTextColor(colTextSecondary)
            textSize = 13f
            gravity = Gravity.CENTER
            setLineSpacing(0f, 1.2f)
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(22) })
        return g
    }

    private fun gateLogin() {
        val user = gateUser.text.toString().trim().replace(Regex("\\s+"), " ")
        val pass = gatePass.text.toString()
        if (user.isEmpty() || pass.isEmpty()) {
            gateMsg.text = "Isi username dan password."
            return
        }
        gateMsg.text = ""
        gateBtn.text = "Memeriksa..."
        gateBtn.isEnabled = false
        Thread({
            val l = Backend.post("/api/login", JSONObject().put("username", user).put("password", pass).put("device", deviceId).put("dname", devName).put("sig", appSig).put("ver", appVer().removePrefix("v")).put("manual", true))
            val lj = l.json
            runOnUiThread {
                gateBtn.text = "Masuk"
                gateBtn.isEnabled = true
                if (l.code == 200 && lj != null) {
                    if (!lj.optBoolean("active", false)) {
                        gateMsg.text = "Akun belum VIP atau sudah habis. Hubungi admin."
                    } else {
                        prefs.edit()
                            .putString("acc_user", user).putString("acc_pass", pass)
                            .putString("acc_token", lj.getString("token"))
                            .putLong("acc_until", lj.optLong("vip_until")).putInt("auto_off", lj.optInt("auto_off", prefs.getInt("auto_off", 3)))
                            .putString("ref_code", lj.optString("ref_code", prefs.getString("ref_code", "") ?: "")).putInt("coins", lj.optInt("coins", prefs.getInt("coins", 0)))
                            .putString("last_mode", "di").apply()
                        lastMode = "di"
                        diLogin.setText(user)
                        diPass.setText(pass)
                        gatePass.setText("")
                        refreshAccountLabel()
                        gate.visibility = View.GONE
                    }
                } else {
                    gateMsg.text = Backend.errorText(l)
                    val url = lj?.optString("url") ?: ""
                    if (url.startsWith("http")) {
                        gateMsg.append("\n\nKetuk di sini untuk unduh / update aplikasi resmi.")
                        gateMsg.setOnClickListener { try { startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url))) } catch (_: Throwable) {} }
                    } else gateMsg.setOnClickListener(null)
                }
            }
        }, "ProxyPidz-Gate").apply { isDaemon = true }.start()
    }

    // balasan server "dikeluarkan/diblokir admin": hapus sesi + password tersimpan (tidak boleh login otomatis), tampilkan layar login
    private fun kickedOut(r: ApiResult): Boolean {
        val e = r.json?.optString("error") ?: ""
        if (e == "vip_expired") { vipOut(); return true }
        if (e != "kicked" && e != "blocked") return false
        prefs.edit().remove("acc_token").remove("acc_pass").putString("kick_msg", Backend.errorText(r)).apply()
        stopVpnIfRunning()
        runOnUiThread { checkKickedOut() }
        return true
    }

    // masa VIP habis: keluar dari akun, tidak bisa masuk lagi sebelum diperpanjang
    private fun vipOut() {
        prefs.edit().remove("acc_token").putString("kick_msg", "Masa VIP kamu sudah habis. Perpanjang lewat web, lalu login lagi.").apply()
        stopVpnIfRunning()
        runOnUiThread { checkKickedOut() }
    }

    private fun stopVpnIfRunning() {
        if (ProxyVpnService.running) {
            try { startService(Intent(this, ProxyVpnService::class.java).setAction(ProxyVpnService.ACTION_STOP)) } catch (_: Throwable) {}
        }
    }

    // saat app dibuka: cek apakah sesi ini masih berlaku (maks sekali per menit)
    private var lastSessionCheck = 0L
    private fun checkSessionAlive() {
        val token = prefs.getString("acc_token", "") ?: ""
        val now = System.currentTimeMillis()
        if (token.isEmpty() || now - lastSessionCheck < 15_000L) return
        lastSessionCheck = now
        Thread({
            val r = (try { Backend.post("/api/me", JSONObject(), token) } catch (_: Throwable) { null }) ?: return@Thread
            if (r.code == 401) { kickedOut(r); return@Thread }
            val j = r.json
            if (r.code == 200 && j != null) {
                prefs.edit().putLong("acc_until", j.optLong("vip_until", prefs.getLong("acc_until", 0L))).putInt("auto_off", j.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                applyServerInfo(j)
                if (!j.optBoolean("active", true)) vipOut()
            }
        }, "ProxyPidz-Session").apply { isDaemon = true }.start()
    }

    // dikeluarkan dari server (kick admin / akun login di HP lain): tampilkan layar login dengan alasannya
    private fun checkKickedOut() {
        val msg = prefs.getString("kick_msg", "") ?: ""
        if (msg.isEmpty() || !::gate.isInitialized) return
        prefs.edit().remove("kick_msg").apply()
        diPass.setText("")
        gateUser.setText(prefs.getString("acc_user", "") ?: "")
        gateMsg.text = msg
        gate.visibility = View.VISIBLE
    }

    private fun refreshAccountLabel() {
        if (::tvEmail.isInitialized) tvEmail.text = (prefs.getString("acc_email", "") ?: "").ifEmpty { "Belum ada" }
        refCodeView?.text = (prefs.getString("ref_code", "") ?: "").ifEmpty { "—" }
        coinsView?.text = "${prefs.getInt("coins", 0)} koin"
        if (::tvDevName.isInitialized) {
            tvDevName.text = devName.ifBlank { Build.MODEL }
            val today = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
            val used = if (prefs.getString("use_day", "") == today) prefs.getLong("use_today", 0L) else 0L
            val capMb = prefs.getInt("day_mb", 0)
            tvUseToday.text = if (capMb > 0) fmtBytes(used) + " / " + fmtBytes(capMb.toLong() * 1048576L) else fmtBytes(used)
        }
        val until = prefs.getLong("acc_until", 0L)
        val has = (prefs.getString("acc_token", "") ?: "").isNotEmpty()
        val user = prefs.getString("acc_user", "") ?: ""
        val now = System.currentTimeMillis()
        if (has) {
            val active = until > now
            val left = ((until - now) / 86400000L).toInt() + 1
            tvName.text = user
            tvAvatar.text = user.take(1).uppercase()
            tvAccount.text = "Akun terverifikasi"
            verifyCheck?.visibility = View.VISIBLE
            tvVipState.text = if (active) "VIP aktif" else "Habis"
            tvVipState.setTextColor(if (active) colSuccess else colDanger)
            tvVipState.background = roundedBox((0x24 shl 24) or ((if (active) colSuccess else colDanger) and 0xFFFFFF), 20)
            // paket jam-an (mis. 12 jam): sisa di bawah 1 hari ditampilkan dalam jam
            val hoursLeft = ((until - now + 3599999L) / 3600000L).toInt()
            val leftTxt = if (until - now < 86400000L) "$hoursLeft jam" else "$left hari"
            tvVipLeft.text = if (active) leftTxt else "-"
            tvVipUntil.text = if (active) java.text.SimpleDateFormat(if (I18n.lang == "zh") "yyyy\u5E74M\u6708d\u65E5 HH:mm" else "d MMM yyyy, HH:mm",
                when (I18n.lang) { "en" -> java.util.Locale.ENGLISH; "zh" -> java.util.Locale.CHINA; else -> java.util.Locale("id", "ID") }).format(java.util.Date(until)) else "-"
            tvVipPill.text = if (active) "VIP $leftTxt" else "VIP habis"
            tvVipPill.setTextColor(if (active) colSuccess else colDanger)
            btnLogout.visibility = View.VISIBLE
        } else {
            tvName.text = "Belum login"
            tvAvatar.text = "?"
            tvAccount.text = "Daftar lewat web, lalu login di sini."
            verifyCheck?.visibility = View.GONE
            tvVipState.text = "-"; tvVipState.setTextColor(colTextPrimary); tvVipState.background = null
            tvVipLeft.text = "-"; tvVipUntil.text = "-"
            tvVipPill.text = "Belum login"
            tvVipPill.setTextColor(colPrimary)
            btnLogout.visibility = View.GONE
        }
    }

    private fun logoutAccount() {
        if (ProxyVpnService.running) {
            startService(Intent(this, ProxyVpnService::class.java).setAction(ProxyVpnService.ACTION_STOP))
        }
        prefs.edit().remove("acc_token").remove("acc_pass").remove("acc_until").apply()
        diPass.setText("")
        refreshAccountLabel()
        gateUser.setText(prefs.getString("acc_user", "") ?: "")
        gate.visibility = View.VISIBLE
        ui.postDelayed({ updateConnectionUi() }, 400)
    }

    private fun connectDi() {
        if (isChecking) return
        val user = diLogin.text.toString().trim().lowercase()
        val pass = diPass.text.toString()
        if (user.isEmpty() || pass.isEmpty()) {
            LToast.makeText(this, "Isi username dan password", Toast.LENGTH_SHORT).show()
            return
        }
        val city = ""
        val asn = ""
        lastMode = "di"
        prefs.edit()
            .putString("acc_user", user).putString("acc_pass", pass)
            .putString("last_mode", "di").apply()

        isChecking = true
        pinnedNotice = null
        ProxyVpnService.lastError = ""
        btnDi.text = "MENYAMBUNGKAN..."
        btnCheck.text = "Menyambungkan..."
        showPage(0)
        updateConnectionUi()

        Thread({
            var error = ""
            var chosen: ProxyRow? = null
            // Negara mengikuti IP HP saat ini (sebelum VPN menyala). Kalau gagal dideteksi, pakai yang terakhir.
            val detected = try { Geo.myCountryCode() } catch (_: Throwable) { "" }
            if (detected.isNotEmpty()) prefs.edit().putString("last_cc", detected).apply()
            diCc = detected.ifEmpty { prefs.getString("last_cc", "id") ?: "id" }
            val reqText = diCc
            try {
                var token = prefs.getString("acc_token", "") ?: ""
                val loginBody = JSONObject().put("username", user).put("password", pass).put("device", deviceId).put("dname", devName).put("sig", appSig).put("ver", appVer().removePrefix("v"))
                if (token.isEmpty()) {
                    val l = Backend.post("/api/login", loginBody)
                    if (l.code != 200) { kickedOut(l); throw IllegalStateException(Backend.errorText(l)) }
                    val lj = l.json ?: throw IllegalStateException("Respons server kosong")
                    token = lj.getString("token")
                    prefs.edit().putString("acc_token", token).putLong("acc_until", lj.optLong("vip_until")).putInt("auto_off", lj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                }
                val body = JSONObject().put("cc", diCc).put("city", city).put("asn", asn)
                var r = Backend.post("/api/connect", body, token)
                if (r.code == 401) {
                    if (kickedOut(r)) throw IllegalStateException(Backend.errorText(r))
                    // sesi habis: login ulang otomatis
                    val l = Backend.post("/api/login", loginBody)
                    if (l.code != 200) { kickedOut(l); throw IllegalStateException(Backend.errorText(l)) }
                    val lj = l.json ?: throw IllegalStateException("Respons server kosong")
                    token = lj.getString("token")
                    prefs.edit().putString("acc_token", token).putLong("acc_until", lj.optLong("vip_until")).putInt("auto_off", lj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                    r = Backend.post("/api/connect", body, token)
                }
                if (r.code != 200) throw IllegalStateException(Backend.errorText(r))
                val rj = r.json ?: throw IllegalStateException("Respons server kosong")
                prefs.edit().putLong("acc_until", rj.optLong("vip_until")).putInt("auto_off", rj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()

                val arr = rj.getJSONArray("candidates")
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    val id = o.getInt("id")
                    val cfg = ProxyConfig(ProxyType.SOCKS5, o.getString("host"), o.getInt("port"), o.getString("user"), o.getString("pass"))
                    val err = Relay.probe(cfg)
                    if (err == null) {
                        chosen = ProxyRow(cfg, null)
                        val tkA = token; val rA = reqText
                        Thread({ try { Backend.post("/api/report", JSONObject().put("id", id).put("result", "ok").put("req", rA), tkA) } catch (_: Throwable) {} }, "ProxyPidz-Rep").apply { isDaemon = true }.start()
                        break
                    } else {
                        // gagal dites: laporkan lalu coba proxy cadangan berikutnya
                        val kind = if (err.contains("connect gagal") || err.contains("SOCKS5")) "nomatch" else "dead"
                        val tkB = token; val rB = reqText
                        Thread({ try { Backend.post("/api/report", JSONObject().put("id", id).put("result", kind).put("req", rB), tkB) } catch (_: Throwable) {} }, "ProxyPidz-Rep").apply { isDaemon = true }.start()
                    }
                }
                if (chosen == null) error = "Belum ada proxy yang cocok. Coba lagi atau ubah lokasi."
            } catch (e: IllegalStateException) {
                error = e.message ?: "Gagal"
            } catch (e: Exception) {
                error = "Gagal menyambung"
            }
            runOnUiThread {
                isChecking = false
                btnDi.text = "LOGIN & SAMBUNGKAN"
                btnCheck.text = "Sambungkan"
                refreshAccountLabel()
                val f = chosen
                if (f != null) {
                    selectedRow = f
                    prepareAndStartVpn()
                } else {
                    pinnedNotice = Pair("Tidak bisa tersambung", error)
                    updateConnectionUi()
                }
            }
        }, "ProxyPidz-Account").apply { isDaemon = true }.start()
    }


    private fun netInfo(): List<String> {
        val out = ArrayList<String>()
        try {
            val cm = getSystemService(android.net.ConnectivityManager::class.java) ?: return out
            var found = false
            @Suppress("DEPRECATION")
            for (n in cm.allNetworks) {
                val nc = cm.getNetworkCapabilities(n) ?: continue
                if (nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_VPN)) continue
                if (!nc.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)) continue
                found = true
                val kind = when {
                    nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI) -> "WiFi"
                    nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_CELLULAR) -> "Data seluler"
                    else -> "Lainnya"
                }
                val lp = cm.getLinkProperties(n)
                val v4 = lp?.linkAddresses?.any { it.address is java.net.Inet4Address } == true
                val v6 = lp?.linkAddresses?.any { it.address is java.net.Inet6Address && !it.address.isLinkLocalAddress } == true
                val ip = when { v4 && v6 -> "IPv4 + IPv6"; v4 -> "IPv4"; v6 -> "IPv6 saja"; else -> "-" }
                val valid = nc.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                out.add("Jaringan: $kind, $ip" + if (valid) "" else " (belum tervalidasi)")
                if (Build.VERSION.SDK_INT >= 28 && lp != null) {
                    out.add("DNS pribadi aktif: " + if (lp.isPrivateDnsActive) "ya" + (lp.privateDnsServerName?.let { " ($it)" } ?: " (otomatis)") else "tidak")
                }
                out.add("Server DNS jaringan: " + (lp?.dnsServers?.size ?: 0))
            }
            if (!found) out.add("Jaringan: tidak ada")
            val mode = try { android.provider.Settings.Global.getString(contentResolver, "private_dns_mode") } catch (_: Throwable) { null }
            out.add("Pengaturan DNS pribadi: " + (mode ?: "default"))
            val limited = try { cm.restrictBackgroundStatus == android.net.ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED } catch (_: Throwable) { false }
            if (limited) out.add("PERINGATAN: Penghemat data membatasi app ini")
            val pm = getSystemService(android.os.PowerManager::class.java)
            val bat = try { pm != null && !pm.isIgnoringBatteryOptimizations(packageName) } catch (_: Throwable) { false }
            if (bat) out.add("Catatan: penghemat baterai masih aktif untuk app ini")
        } catch (e: Throwable) { out.add("Info jaringan gagal: " + e.javaClass.simpleName) }
        return out
    }

    private fun relayStats(): List<String> {
        val d = Relay.Companion.D
        val ok = d.connOk.get(); val fail = d.connFail.get()
        val avg = if (ok > 0) d.connMs.get() / ok else 0
        val l = arrayListOf(
            "Koneksi app: berhasil $ok, gagal $fail, rata-rata ${avg} ms, aktif ${d.active.get()}, slot penuh ${d.busy.get()}",
            "IPv6: lewat proxy ${d.v6Ok.get()}, ditolak ${d.v6Rej.get()}" + if (System.currentTimeMillis() < Relay.v6BadUntil) " (provider menolak IPv6)" else "",
            "Alamat internal ditolak: ${d.tunRej.get()}",
            "DNS: cache ${d.dnsCache.get()}, terenkripsi ${d.dnsDoh.get()}, lewat proxy ${d.dnsProxy.get()}, bawaan HP ${d.dnsSys.get()}, GAGAL ${d.dnsFail.get()}, IPv6 dikosongkan ${d.dnsV6.get()}",
            "UDP: sesi DNS ${d.udpSess.get()}, paket non-DNS dibuang ${d.udpDrop.get()}"
        )
        if (Relay.upResolveErr.isNotEmpty()) l.add("Alamat server terakhir gagal: " + Relay.upResolveErr)
        if (d.fails.isNotEmpty()) { l.add("Koneksi gagal terakhir:"); d.fails.forEach { l.add("  • " + Relay.hide(it)) } }
        if (d.dnsFails.isNotEmpty()) { l.add("DNS gagal terakhir:"); d.dnsFails.forEach { l.add("  • $it") } }
        if (d.udpPorts.isNotEmpty()) {
            l.add("UDP dibuang (tujuan: jumlah):")
            d.udpPorts.entries.sortedByDescending { it.value }.take(10).forEach { l.add("  • ${it.key}: ${it.value}") }
        }
        if (d.recent.isNotEmpty()) {
            l.add("")
            l.add("— Tujuan terakhir (terbaru di atas) —")
            d.recent.take(60).forEach { l.add(Relay.hide(it)) }
        }
        return l
    }

    private fun runDiag() {
        val tv = TextView(this).apply {
            setTextColor(colTextPrimary); textSize = 12.5f
            typeface = Typeface.MONOSPACE
            setPadding(dp(18), dp(10), dp(18), dp(10))
            setTextIsSelectable(true)
            text = "Menguji… (bisa sampai 30 detik)"
            tag = I18n.NO_TR   // laporan untuk admin: tetap bahasa Indonesia
        }
        val sv = ScrollView(this).apply { addView(tv) }
        val dlg = LAlert(this)
            .setTitle("Diagnosa jaringan")
            .setView(sv)
            .setPositiveButton("Tutup", null)
            .setNeutralButton("Reset hitungan") { _, _ -> Relay.Companion.D.reset() }
            .show()
        val sb = StringBuilder()
        fun push(line: String) { sb.append(line).append('\n'); val txt = sb.toString(); runOnUiThread { if (dlg.isShowing) tv.text = txt } }
        Thread {
            push("App ${appVer()} · Android ${Build.VERSION.RELEASE} · ${Build.MANUFACTURER} ${Build.MODEL}")
            push("Protokol: " + Relay.protoName())
            push("VPN: " + (if (ProxyVpnService.running) "tersambung" else "TIDAK tersambung") + " · IPv6 diblokir, app pakai IPv4")
            netInfo().forEach { push(it) }
            push("")
            push("— Sejak tersambung —")
            relayStats().forEach { push(it) }
            push("")
            push("— Uji jalur —")
            val cfg = Relay.upstreamCfg
            if (cfg == null) push("Sambungkan dulu, lalu buka diagnosa lagi.")
            else {
                if (ProxyVpnService.running) Relay.diagRelay().forEach { push(it) }
                Relay.diagPaths(cfg).forEach { push(it) }
            }
            push("")
            push("Selesai. Screenshot layar ini (geser ke bawah juga) & kirim ke admin.")
        }.apply { isDaemon = true }.start()
    }

    private fun protoHint(p: Int): String = when (p) {
        1 -> "HTTP: tersambung ke server lewat HTTP CONNECT. Situs HTTPS tetap terenkripsi ujung ke ujung. Coba ini kalau SOCKS5 sering gagal atau diblokir jaringan."
        2 -> "HTTPS: sambungan dari HP ke server proxy ikut dienkripsi (TLS), jadi operator/WiFi tidak bisa melihat isi permintaan ke proxy. Kalau server tidak mendukung TLS, otomatis memakai HTTP supaya tetap tersambung."
        else -> "SOCKS5: protokol bawaan, paling cocok untuk game dan semua jenis app."
    }

    private fun refreshProtoChips() {
        for ((k, v) in protoChips) {
            val on = k == Relay.proto
            v.background = if (on) roundedBox(colCardElevated, 11) else null
            v.setTextColor(if (on) colPrimary else colTextSecondary)
        }
        tvProtoHint?.text = protoHint(Relay.proto)
        if (::tvProtoLine.isInitialized) tvProtoLine.text = Relay.protoName()
    }

    private fun setProto(p: Int) {
        if (p == Relay.proto) return
        Relay.proto = p
        Relay.tlsState = -1
        prefs.edit().putInt("proto", p).putBoolean("proto_http", p != 0).apply()
        Relay.clearDnsCache()
        refreshProtoChips()
        if (ProxyVpnService.running) LToast.makeText(this, "Protokol diganti. Berlaku untuk koneksi baru; putus & sambung lagi supaya semua app ikut.", Toast.LENGTH_LONG).show()
    }

    private fun refreshModeChips() {
        fun st(v: TextView, on: Boolean) {
            v.background = if (on) roundedBox(colCard, 12) else null
            v.elevation = if (on) dp(2).toFloat() else 0f
            v.setTextColor(if (on) colPrimary else colTextSecondary)
        }
        st(chipCocok, matchMode == "cocok")
        st(chipCepat, matchMode == "fleksi")
        tvModeHint.text = if (matchMode == "cocok")
            "Tercocok: hanya tersambung kalau kota atau provinsinya sama dengan target, dan IP-nya bersih (bukan proxy/hosting). Lebih ketat, sedikit lebih lama."
        else
            "Fleksibel: ikut stok provider. Dicari mulai dari kota + ASN target, lalu kota, provinsi, ASN, dan terakhir negara. Dari IP yang tersedia, dipilih yang paling dekat dengan target."
    }

    private fun showTarget(g: GeoInfo?, note: String = "") {
        if (g == null) {
            targetRows.visibility = View.GONE
            tvTarget.visibility = View.VISIBLE
            tvTarget.setTextColor(colTextSecondary)
            tvTarget.text = note
            tvSum2.text = note
            return
        }
        tvSum2.text = listOf(g.city, g.region, g.country).filter { it.isNotBlank() }.joinToString(", ") + if (g.asn.isNotBlank()) "  \u00B7  " + g.asn else ""
        targetRows.visibility = View.VISIBLE
        tvTCountry.text = g.country.ifBlank { "-" } + if (g.cc.isNotBlank()) " (${g.cc.uppercase()})" else ""
        tvTProv.text = g.region.ifBlank { "-" }
        tvTCity.text = g.city.ifBlank { "-" }
        tvTZip.text = g.zip.ifBlank { "-" }
        tvTAsn.text = if (g.asn.isNotBlank()) g.asn + (if (g.isp.isNotBlank()) " \u00B7 ${g.isp}" else "") else "-"
        tvTarget.visibility = if (note.isBlank()) View.GONE else View.VISIBLE
        tvTarget.text = note
        tvTarget.setTextColor(colSuccess)
    }

    // Hanya IPv4 / IPv6 polos (tanpa port / user:pass) dianggap IP target.
    private fun extractTargetIp(raw: String): String? {
        val t = raw.trim().removePrefix("[").removeSuffix("]").substringBefore("%")
        if (t.count { it == ':' } >= 2 && Regex("^[0-9a-fA-F:.]+$").matches(t)) {
            val ok = try { java.net.InetAddress.getByName(t) is java.net.Inet6Address } catch (_: Exception) { false }
            return if (ok) t else null
        }
        val m = Regex("^(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})$").find(t) ?: return null
        return if (m.groupValues.drop(1).all { it.toInt() in 0..255 }) t else null
    }

    private fun targetText(g: GeoInfo): String {
        val kota = g.city.ifBlank { "-" }
        val prov = g.region.ifBlank { "-" }
        val asn = if (g.asn.isNotBlank()) g.asn + (if (g.isp.isNotBlank()) " \u00B7 ${g.isp}" else "") else "-"
        return "Negara   : ${g.country.ifBlank { "-" }} (${g.cc.uppercase()})\nProvinsi : $prov\nKota     : $kota\nASN      : $asn"
    }

    // kelompokkan lokasi yang sebenarnya sama ("Jakarta, Java" = "North Jakarta, Jakarta"); wakil = nama paling spesifik
    private fun placeGroups(xs: List<GeoInfo>): List<GeoInfo> {
        val out = ArrayList<GeoInfo>()
        for (x in xs) {
            val i = out.indexOfFirst { Geo.samePlace(it, x) }
            if (i < 0) out.add(x)
            else if (Geo.normPlace(x.city).length > Geo.normPlace(out[i].city).length || (Geo.isCoarseRegion(out[i].region) && !Geo.isCoarseRegion(x.region))) out[i] = x
        }
        return out
    }
    private fun placeOf(x: GeoInfo) = listOf(x.city, x.region).filter { it.isNotBlank() }.joinToString(", ").ifBlank { "-" }

    private fun toggleDb() {
        val open = dbDetails.visibility == View.VISIBLE
        dbDetails.visibility = if (open) View.GONE else View.VISIBLE
        dbChevron.text = if (open) "\u2304" else "\u2303"
    }

    // baris di bawah kartu target: lokasi menurut tiap database + tombol ganti
    private fun showTargetSrc(ip: String, note: String) {
        if (targetSrcs.isEmpty()) { dbHeaderWrap.visibility = View.GONE; dbDetails.visibility = View.GONE; return }
        dbHeaderWrap.visibility = View.VISIBLE
        val distinct = placeGroups(targetSrcs.map { it.second })
        val sb = StringBuilder()
        sb.append(when {
            geoPick.containsKey(ip) -> "Lokasi dipilih manual."
            note.isNotEmpty() -> note
            distinct.size == 1 -> "\u2713 ${targetSrcs.size} database sepakat: ${placeOf(distinct[0])}."
            else -> "Database beda-beda, dipakai yang paling disepakati."
        })
        if (distinct.size > 1) {
            for ((n, x) in targetSrcs) sb.append("\n\u2022 $n: ${placeOf(x)}")
            sb.append("\nKetuk di sini kalau lokasi aslinya beda, lalu pilih yang benar.")
        }
        tvTargetSrc.text = sb.toString()
        tvTargetSrc.setTextColor(if (distinct.size > 1 && !geoPick.containsKey(ip)) colPrimary else colTextSecondary)
        tvTargetSrc.visibility = View.VISIBLE
    }

    // pilih lokasi target sendiri (mis. ip-api bilang Semarang padahal aslinya Surabaya); berlaku di Target & Cari IP
    private fun pickTargetLoc() {
        val ip = targetIp
        val base = targetRaw ?: return
        if (ip.isEmpty() || targetSrcs.isEmpty()) return
        val opts = placeGroups(targetSrcs.map { it.second })
        if (opts.size < 2) return
        val labels = opts.map { x -> placeOf(x) + "  (" + targetSrcs.filter { Geo.samePlace(it.second, x) }.joinToString(", ") { it.first } + ")" }.toMutableList()
        labels.add("Otomatis (paling disepakati)")
        android.app.AlertDialog.Builder(this)
            .setTitle("Lokasi asli IP $ip")
            .setItems(labels.toTypedArray()) { _, w ->
                if (w >= opts.size) {
                    geoPick.remove(ip)
                    val c = Geo.pickConsensus(base, targetSrcs.map { it.second }.filter { it !== base })
                    synchronized(consCache) { consCache[ip] = c }
                    targetGeo = c.first; showTarget(c.first); showTargetSrc(ip, c.second)
                } else {
                    val x = opts[w]
                    // ASN/ISP tetap dari database 1; kota, provinsi, koordinat, kode pos dari pilihan
                    val chosen = base.copy(city = x.city, region = x.region, lat = x.lat, lon = x.lon, zip = x.zip.ifBlank { base.zip })
                    geoPick[ip] = chosen
                    synchronized(consCache) { consCache[ip] = chosen to "Lokasi dipilih manual: ${placeOf(chosen)}" }
                    targetGeo = chosen; showTarget(chosen); showTargetSrc(ip, "")
                }
            }.show()
    }

    private fun lookupTarget(ip: String) {
        showTarget(null, "Membaca lokasi $ip ...")
        checkSessionAlive() // sekalian membangunkan server (Vercel) supaya Cari IP / Sambungkan tidak menunggu server "bangun"
        Thread({
            val g = try { Geo.lookup(ip) } catch (_: Throwable) { null }
            runOnUiThread {
                if (extractTargetIp(inputIp.text.toString()) != ip) return@runOnUiThread
                if (g != null && g.valid) {
                    targetRaw = g; targetSrcs = emptyList()
                    targetGeo = geoPick[ip] ?: g; targetIp = ip
                    showTarget(targetGeo)
                    dbHeaderWrap.visibility = View.VISIBLE
                    tvTargetSrc.text = "Mengecek lokasi ke 3 database..."
                } else {
                    targetGeo = null; targetRaw = null
                    showTarget(null, "Lokasi IP ini tidak terbaca")
                }
            }
            if (g == null || !g.valid) return@Thread
            // 2 database lain dibaca bersamaan; lokasi yang dipakai = yang paling disepakati (atau pilihan manual)
            var s2: GeoInfo? = null; var s3: GeoInfo? = null
            val t2 = Thread { s2 = try { Geo.lookupSecond(ip) } catch (_: Throwable) { null } }
            val t3 = Thread { s3 = try { Geo.lookupThird(ip) } catch (_: Throwable) { null } }
            t2.start(); t3.start(); t2.join(5000); t3.join(5000)
            val others = listOfNotNull(s2, s3).filter { it.valid }
            val cons = Geo.pickConsensus(g, others)
            synchronized(consCache) { if (!geoPick.containsKey(ip)) consCache[ip] = cons }
            val srcs = listOfNotNull("Database 1" to g, s2?.let { "Database 2" to it }, s3?.let { "Database 3" to it })
            runOnUiThread {
                if (extractTargetIp(inputIp.text.toString()) != ip) return@runOnUiThread
                targetSrcs = srcs
                targetGeo = geoPick[ip] ?: cons.first
                showTarget(targetGeo)
                showTargetSrc(ip, cons.second)
            }
        }, "ProxyPidz-Lookup").apply { isDaemon = true }.start()
    }

    // ---- Daftar pilihan proxy: tampilkan beberapa kandidat + seberapa cocok dengan target ----
    private class Cand(
        val cfg: ProxyConfig, val ms: Long, val g2: GeoInfo,
        val asnOk: Boolean, val cityOk: Boolean, val regOk: Boolean, val oct: Int, val v4: Boolean,
        val dist: Double = Double.NaN, val pid: Int = 0, val req: String = "", val octFirst: Boolean = false,
        val akurat: Boolean = false,
        val strict: Boolean = false,  // mode Akurat: diurutkan dari skor kecocokan
        val tgt: GeoInfo? = null      // lokasi target (hasil kesepakatan 3 database), dipakai menghitung skor
    ) {
        // lokasi proxy menurut kesepakatan 3 database (null = belum dicek)
        @Volatile var cons: GeoInfo? = null
        // skor kecocokan 0-100: lokasi + jarak, ASN, jenis jaringan, oktet, bersih, nyasar/tidak
        val score: Int get() = tgt?.let { Geo.matchScore(it, cons ?: g2, oct, v2) } ?: 0
        // IPv4 keluar proxy (g2.ip bisa berisi IPv6 kalau yang dinilai lokasi IPv6-nya)
        var ip4: String = ""
        // mode Akurat: hasil cek kota ke 3 database, mis. "3 dari 3"
        @Volatile var votes: String = ""
        // Smart Mode: v2 0=belum dicek, 1=sumber kedua setuju, 2=sumber kedua beda; work 0=belum, 1=lolos tes koneksi, 2=gagal
        @Volatile var zipOk: Boolean = false
        // IP keluar IPv6 proxy ini (kalau ada); dipakai VPN untuk IPv6
        @Volatile var ip6: String = ""
        // lokasi menurut provider (IP diminta dengan filter kota target dan diterima gateway); kosong = pakai bacaan ip-api
        @Volatile var provLoc: String = ""
        @Volatile var v2: Int = 0
        @Volatile var work: Int = 0
        @Volatile var workMs: Long = 0
        val verified: Boolean get() = v2 == 1 && work == 1
        val hits: Int get() = listOf(asnOk, cityOk, regOk).count { it }
        // mutu lokasi: ASN paling berat, lalu kota, lalu provinsi
        val quality: Int get() = (if (asnOk) 4 else 0) + (if (cityOk) 2 else 0) + (if (regOk) 1 else 0)
        // 3/4 ke atas selalu paling atas. Di bawah itu (0-2/4) yang paling cocok ASN+kota dulu, baru oktet,
        // karena oktet 1-2/4 hampir kebetulan, sedangkan ASN dan kota yang sama yang membuat IP terasa "work".
        // IP yang ditandai proxy/hosting oleh database lokasi turun sedikit dalam kelompoknya.
        val shownIp: String get() = ip6.ifEmpty { g2.ip }
        val rank: Int get() {
            val clean = if (g2.flagged) 0 else 5
            // Semua mode (kecuali Country): kota sama paling utama, lalu oktet paling mirip, lalu ASN sama.
            // Verifikasi database kedua hanya penentu di antara yang setara (dulu bonusnya terlalu besar sampai 2/4 "terverifikasi"
            // mengalahkan 3/4 yang kota + ASN-nya sama).
            // Akurat: yang kotanya disepakati mayoritas database (tidak nyasar) selalu di atas, lalu oktet
            // Akurat: SKOR tidak diubah. Kalau skornya sama, urutannya: oktet, lolos tes koneksi, cepat (ping), 2 database setuju, bersih.
            // (dulu yang skornya sama diurutkan menurut jarak beberapa km saja, jadi IP lambat/mati bisa di atas yang cepat & work)
            if (strict) return score * 1_000_000 + oct * 100_000 + (if (work == 2) 0 else 50_000) + (if (work == 1) 25_000 else 0) +
                (if (ms in 1..1200) 12_000 else 0) + (if (v2 == 1) 6_000 else 0) + (if (clean > 0) 3_000 else 0) + (2_999 - ms.toInt().coerceIn(0, 2_999))
            // ASN sama + beda kota tapi <=25 km (mis. Jatibarang untuk target Indramayu) disetarakan dengan sekota; ASN sama lalu jadi penentu
            val nearAsn = asnOk && !cityOk && ((!dist.isNaN() && dist <= 25.0) || (regOk && Geo.localAsn(tgt?.asn ?: "")) || oct >= 2)   // oct>=2: blok jaringan sama
            if (akurat) return (if (cityOk || nearAsn) 50_000_000 else 0) + oct * 5_000_000 + (if (asnOk) 1_000_000 else 0) +
                (if (tgt != null && tgt.mobile == g2.mobile) 500_000 else 0) +   // jenis jaringan sama (seluler vs rumahan/kantor)
                (if (regOk) 300_000 else 0) + (if (zipOk) 100_000 else 0) + (if (verified) 50_000 else 0) + (if (v2 == 2) -40_000 else 0) +
                (if (g2.hosting) -200_000 else 0) + clean
            // hosting (server) turun jauh; tanda "proxy" saja (wajar untuk IP residential) hanya turun sedikit
            val vb = (if (ip6.isNotEmpty()) 5000000 else 0) + (if (zipOk) 300000 else 0) + (if (verified) 2000000 else 0) + (if (v2 == 2) -500000 else 0) + (if (g2.hosting) -2500000 else if (g2.flagged) -200000 else 0)
            return vb + if (octFirst) oct * 1000 + quality * 10 + clean
            else if (oct >= 3) 100000 + oct * 1000 + quality * 10 + clean
            else quality * 100 + oct * 10 + clean
        }
    }

    private class Hunt(val key: String, val tag: String, val title: String, val desc: String, val scale: Int = 3)
    private val hunts = listOf(
        Hunt("smart", "PALING PINTAR", "Smart Mode", "Cari IP yang provinsi, kota, dan providernya (ASN) sama persis dengan IP kamu, dicek 2 sumber biar yakin. Di intensitas Maksimal, dia juga terus memburu angka IP (oktet) yang paling mirip \u2014 jadi dapat yang paling mirip sekaligus. Keluar yang terbaik + 2 cadangan.", 5),
        Hunt("akurat", "IP NYASAR", "Akurat", "Pakai ini kalau lokasi IP kamu sering nyasar. Lokasi IP kamu dan tiap hasil dicek ke 3 database, lalu tiap hasil diberi skor kecocokan: lokasi & jarak, provider (ASN), jenis jaringan (seluler/rumahan), dan angka IP. Kota/provinsi lain boleh, yang skornya paling tinggi ditaruh paling atas.", 5),
        Hunt("city", "KUNCI KOTA", "City Only", "Yang penting kotanya sama. Diurutkan dari angka IP yang paling mirip.", 3),
        Hunt("prov", "KUNCI PROVINSI", "Province Only", "Yang penting provinsinya sama, kota boleh beda.", 3),
        Hunt("asn", "KUNCI ASN", "ASN Only", "Yang penting providernya sama (mis. sama-sama Telkomsel).", 3),
        Hunt("custom", "FILTER MANUAL", "Custom", "Pilih sendiri provinsinya (semua provinsi ada), kota, atau provider. Dicek 2 kali, keluar maksimal 3 yang paling pas.", 4)
    )
    private var huntMode = "smart"
    private val huntEff: String get() = huntMode
    @Volatile private var akuratGeo: GeoInfo? = null
    @Volatile private var akuratIp: String = ""
    @Volatile private var tgtGeo6: GeoInfo? = null   // lokasi target untuk mencocokkan IPv6 proxy di tab Target
    private val consCache = HashMap<String, Pair<GeoInfo, String>>()
    // hasil terbaik terakhir per target (Akurat/Custom), dicek ulang di pencarian berikutnya
    private val prevBest = HashMap<String, List<Cand>>()
    private lateinit var akuratNote: TextView
    private lateinit var tvHuntTitle: TextView
    private lateinit var tvHuntDesc: TextView

    private fun refreshHunt() {
        val h = hunts.firstOrNull { it.key == huntMode } ?: hunts[0]
        tvHuntTitle.text = h.title
        tvHuntDesc.text = h.desc
        if (::customBox.isInitialized) customBox.visibility = if (huntMode == "custom") View.VISIBLE else View.GONE
    }

    private fun showHuntDialog() {
        val dlg = android.app.Dialog(this)
        dlg.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            background = roundedBox(colBg, 24)
        }
        box.addView(TextView(this).apply {
            text = "Pilih mode pencarian"; textSize = 17f; typeface = fontBold
            setTextColor(colTextPrimary); setPadding(dp(4), 0, 0, dp(12))
        })
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        for (h in hunts) {
            val on = h.key == huntMode
            list.addView(LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(16), dp(12), dp(16), dp(12))
                background = roundedBox(colCard, 20, if (on) colPrimary else colStroke, if (on) 2 else 1)
                addView(TextView(context).apply { text = h.tag; textSize = 10.5f; typeface = fontBold; letterSpacing = 0.08f; setTextColor(if (on) colPrimary else colTextMuted) })
                addView(TextView(context).apply { text = h.title; textSize = 15.5f; typeface = fontBold; setTextColor(colTextPrimary) })
                addView(TextView(context).apply { text = h.desc; textSize = 12.5f; setTextColor(colTextSecondary); setPadding(0, dp(2), 0, 0) })
                addView(LinearLayout(context).apply {
                    orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                    setPadding(0, dp(8), 0, 0)
                    for (i in 0 until 5) addView(View(context).apply {
                        background = roundedBox(if (i < h.scale) colPrimary else colStroke, 3)
                    }, LinearLayout.LayoutParams(0, dp(5), 1f).apply { rightMargin = dp(4) })
                    addView(TextView(context).apply { text = "Ketat ${h.scale}/5"; textSize = 11f; setTextColor(colTextMuted); setPadding(dp(6), 0, 0, 0) })
                })
                setOnClickListener {
                    huntMode = h.key
                    prefs.edit().putString("hunt_mode", h.key).apply()
                    refreshHunt()
                    dlg.dismiss()
                }
            }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        }
        box.addView(ScrollView(this).apply { addView(list) }, LinearLayout.LayoutParams(-1, 0, 1f))
        I18n.applyTree(box)
        dlg.setContentView(box)
        dlg.window?.apply {
            setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
            setLayout((resources.displayMetrics.widthPixels * 0.92f).toInt(), (resources.displayMetrics.heightPixels * 0.8f).toInt())
        }
        dlg.show()
    }

    private lateinit var customBox: LinearLayout
    private lateinit var tvCcPick: TextView
    private lateinit var fCity: EditText
    private lateinit var fAsn: EditText
    private lateinit var fZip: EditText

    private val cityLists: Map<String, List<String>> = mapOf(
        "ID" to listOf("Jakarta", "Surabaya", "Bandung", "Medan", "Semarang", "Makassar", "Palembang", "Depok", "Tangerang", "Bekasi", "Bogor", "Batam", "Pekanbaru", "Bandar Lampung", "Malang", "Padang", "Denpasar", "Samarinda", "Balikpapan", "Banjarmasin", "Pontianak", "Yogyakarta", "Manado", "Mataram", "Jambi", "Cirebon", "Surakarta", "Serang", "Kupang", "Ambon", "Jayapura", "Palu", "Kendari", "Banda Aceh", "Lhokseumawe", "Bengkulu", "Sukabumi", "Magelang", "Kediri", "Jember", "Banyuwangi"),
        "MY" to listOf("Kuala Lumpur", "Johor Bahru", "George Town", "Ipoh", "Shah Alam", "Kota Kinabalu", "Kuching", "Petaling Jaya"),
        "SG" to listOf("Singapore"),
        "US" to listOf("New York", "Los Angeles", "Chicago", "Houston", "Miami", "Dallas", "Seattle", "Atlanta", "Phoenix", "San Jose"),
        "TH" to listOf("Bangkok", "Chiang Mai", "Phuket", "Pattaya"),
        "PH" to listOf("Manila", "Quezon City", "Cebu City", "Davao City"),
        "VN" to listOf("Ho Chi Minh City", "Hanoi", "Da Nang"),
        "IN" to listOf("Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata"),
        "JP" to listOf("Tokyo", "Osaka", "Nagoya", "Fukuoka"),
        "GB" to listOf("London", "Manchester", "Birmingham"),
        "DE" to listOf("Berlin", "Frankfurt", "Munich", "Hamburg")
    )

    private fun showPicker(title: String, items: List<Pair<String, String>>, onPick: (String, String) -> Unit) {
        val dlg = android.app.Dialog(this)
        dlg.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            background = roundedBox(colBg, 24)
        }
        box.addView(TextView(this).apply { text = title; textSize = 17f; typeface = fontBold; setTextColor(colTextPrimary); setPadding(dp(4), 0, 0, dp(10)) })
        val search = EditText(this).apply {
            hint = "Cari..."; textSize = 15f; setTextColor(colTextPrimary); setHintTextColor(colTextMuted)
            setSingleLine(true); setPadding(dp(14), dp(11), dp(14), dp(11))
            background = roundedBox(colCard, 14, colStroke, 1)
        }
        box.addView(search, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        fun fill(q: String) {
            list.removeAllViews()
            val f = items.filter { q.isBlank() || it.first.contains(q, true) || it.second.contains(q, true) }
            for (row in f.take(300)) list.addView(TextView(this).apply {
                text = if (row.second.isNotEmpty() && row.second != row.first) "${row.first}  (${row.second})" else row.first
                textSize = 15f; typeface = fontMed; setTextColor(colTextPrimary)
                setPadding(dp(14), dp(12), dp(14), dp(12))
                background = roundedBox(colCard, 12, colStroke, 1)
                setOnClickListener { onPick(row.first, row.second); dlg.dismiss() }
            }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(6) })
            if (f.isEmpty()) list.addView(TextView(this).apply { text = "Tidak ada yang cocok."; textSize = 13.5f; setTextColor(colTextSecondary); setPadding(dp(6), dp(10), 0, 0) })
        }
        fill("")
        search.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun onTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
            override fun afterTextChanged(e: android.text.Editable?) { fill(e?.toString() ?: "") }
        })
        box.addView(ScrollView(this).apply { addView(list) }, LinearLayout.LayoutParams(-1, 0, 1f))
        I18n.applyTree(box)
        dlg.setContentView(box)
        dlg.window?.apply {
            setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
            setLayout((resources.displayMetrics.widthPixels * 0.92f).toInt(), (resources.displayMetrics.heightPixels * 0.8f).toInt())
            setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        }
        dlg.show()
    }

    private fun refreshCcPick() {
        val cc = (prefs.getString("c_cc", "") ?: "").uppercase()
        tvCcPick.text = if (cc.length == 2) {
            val n = try { java.util.Locale("", cc).getDisplayCountry(java.util.Locale("id")) } catch (_: Exception) { cc }
            "$n ($cc)"
        } else "Pilih negara (wajib)"
        tvCcPick.setTextColor(if (cc.length == 2) colTextPrimary else colTextMuted)
    }

    private fun buildCustomBox(): LinearLayout {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(14), dp(16), dp(14))
            background = roundedBox(colIndigoDark, 16, colStroke, 1)
            visibility = View.GONE
        }
        fun label(t: String) = TextView(this).apply {
            text = t; textSize = 10.5f; typeface = fontBold; letterSpacing = 0.08f; setTextColor(colTextMuted)
            setPadding(0, dp(10), 0, dp(6))
        }
        fun field(hint: String, key: String, kb: Int = InputType.TYPE_CLASS_TEXT): EditText = EditText(this).apply {
            this.hint = hint
            setText(prefs.getString(key, "") ?: "")
            inputType = kb
            textSize = 15f; setTextColor(colTextPrimary); setHintTextColor(colTextMuted)
            setSingleLine(true); setPadding(dp(14), dp(11), dp(14), dp(11))
            background = roundedBox(colCard, 14, colStroke, 1)
            addTextChangedListener(object : android.text.TextWatcher {
                override fun beforeTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
                override fun onTextChanged(p0: CharSequence?, p1: Int, p2: Int, p3: Int) {}
                override fun afterTextChanged(e: android.text.Editable?) { prefs.edit().putString(key, e?.toString()?.trim() ?: "").apply() }
            })
        }
        fun pickBtn(t: String, onClick: () -> Unit) = TextView(this).apply {
            text = t; textSize = 13f; typeface = fontMed; setTextColor(colPrimary)
            setPadding(dp(14), dp(11), dp(14), dp(11)); gravity = Gravity.CENTER
            background = roundedBox(tc("#E6EEFD", "#1E2C47"), 14)
            setOnClickListener { onClick() }
        }

        box.addView(label("NEGARA (WAJIB)"))
        val rowCc = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        tvCcPick = TextView(this).apply {
            textSize = 15f; typeface = fontMed
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = roundedBox(colCard, 14, colStroke, 1)
        }
        rowCc.addView(tvCcPick, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        rowCc.addView(pickBtn("Pilih negara") {
            val items = java.util.Locale.getISOCountries().map { c ->
                val n = try { java.util.Locale("", c).getDisplayCountry(java.util.Locale("id")) } catch (_: Exception) { c }
                Pair(n.ifBlank { c }, c)
            }.sortedBy { it.first }
            showPicker("Pilih negara", items) { _, code ->
                prefs.edit().putString("c_cc", code).apply()
                refreshCcPick()
            }
        })
        box.addView(rowCc)

        box.addView(label("PROVINSI (OPSIONAL)"))
        val rowReg = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        val fReg = field("Pilih atau ketik provinsi", "c_reg")
        rowReg.addView(fReg, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        rowReg.addView(pickBtn("Pilih provinsi") {
            val cc = (prefs.getString("c_cc", "") ?: "").uppercase()
            if (cc != "ID") LToast.makeText(this, "Daftar provinsi baru ada untuk Indonesia. Negara lain: ketik nama provinsi/state dalam bahasa Inggris.", Toast.LENGTH_LONG).show()
            else showPicker("Pilih provinsi", idProvinces.map { Pair(it.first, it.second) }) { _, en -> fReg.setText(en) }
        })
        box.addView(rowReg)

        box.addView(label("KOTA (OPSIONAL)"))
        val rowCity = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        fCity = field("Pilih atau ketik kota", "c_city")
        rowCity.addView(fCity, LinearLayout.LayoutParams(0, -2, 1f).apply { rightMargin = dp(8) })
        rowCity.addView(pickBtn("Pilih kota") {
            val cc = (prefs.getString("c_cc", "") ?: "").uppercase()
            val cities = cityLists[cc]
            if (cc.length != 2) LToast.makeText(this, "Pilih negara dulu", Toast.LENGTH_SHORT).show()
            else if (cities == null) LToast.makeText(this, "Daftar kota negara ini belum ada, ketik manual saja.", Toast.LENGTH_LONG).show()
            else showPicker("Pilih kota", cities.map { Pair(it, "") }) { name, _ -> fCity.setText(name) }
        })
        box.addView(rowCity)

        box.addView(label("ISP / ASN (OPSIONAL)"))
        fAsn = field("Nama ISP atau ASN, contoh: Telkom / 7713", "c_asn")
        box.addView(fAsn)

        box.addView(label("KODE POS (OPSIONAL)"))
        fZip = field("Contoh: 60111", "c_zip")
        box.addView(fZip)
        box.addView(TextView(this).apply {
            text = "Kode pos hanya menyaring hasil, jadi bisa lebih sedikit yang cocok."
            textSize = 11.5f; setTextColor(colTextMuted); setPadding(0, dp(6), 0, 0)
        })
        customBox = box
        refreshCcPick()
        return box
    }

    private fun distKm(a: GeoInfo, b: GeoInfo): Double {
        if (a.lat.isNaN() || a.lon.isNaN() || b.lat.isNaN() || b.lon.isNaN()) return Double.NaN
        val r = 6371.0
        val dLat = Math.toRadians(b.lat - a.lat); val dLon = Math.toRadians(b.lon - a.lon)
        val x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(Math.toRadians(a.lat)) * Math.cos(Math.toRadians(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
        return r * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
    }

    // Pecahan IP untuk dibandingkan dari depan: IPv4 = 4 oktet, IPv6 = 8 kelompok (dibuka tanpa "::").
    private fun units(ip: String): List<String>? {
        if (ip.isBlank()) return null
        if (ip.count { it == '.' } == 3 && !ip.contains(':')) {
            val x = ip.trim().split("."); return if (x.size == 4) x else null
        }
        if (!ip.contains(':')) return null
        return try {
            val by = java.net.InetAddress.getByName(ip.trim()).address
            if (by.size != 16) return null
            (0 until 8).map { i -> Integer.toHexString(((by[2 * i].toInt() and 0xff) shl 8) or (by[2 * i + 1].toInt() and 0xff)) }
        } catch (_: Exception) { null }
    }

    private fun octets(a: String, b: String): Int {
        val x = units(a) ?: return 0; val y = units(b) ?: return 0
        if (x.size != y.size) return 0
        var n = 0
        for (i in x.indices) { if (x[i] == y[i]) n++ else break }
        // IPv6: 4 hextet pertama (blok /64, bagian jaringan) disetarakan dengan 4 oktet IPv4, jadi skalanya sama: 1/4 sampai 4/4
        return if (x.size == 8) minOf(n, 4) else n
    }

    private lateinit var candBox: LinearLayout
    private lateinit var btnList: TextView
    private var searching = false

    private fun normGeo(t: String) = t.lowercase()
        .replace(Regex("^(kota|kabupaten|kab\\.|daerah istimewa|special region of|province of)\\s+"), "")
        .replace(Regex("[^a-z0-9]"), "")

    // provinsi sama? (nama ip-api bahasa Inggris; beberapa sebutan lain disamakan)
    private fun regMatch(a: String, b: String): Boolean {
        fun k(t: String): String {
            val n = normGeo(t)
            return when (n) {
                "dkijakarta", "jakartaraya", "specialcapitalregionofjakarta" -> "jakarta"
                "diyogyakarta", "daerahistimewayogyakarta" -> "yogyakarta"
                "kepulauanbangkabelitung", "bangkabelitung" -> "bangkabelitungislands"
                "kepulauanriau" -> "riauislands"
                else -> n
            }
        }
        val x = k(a); val y = k(b)
        return x.isNotEmpty() && x == y
    }

    // Provinsi Indonesia: nama tampil (Indonesia) -> nama yang dipakai ip-api & provider
    private val idProvinces = listOf(
        "Aceh" to "Aceh", "Sumatera Utara" to "North Sumatra", "Sumatera Barat" to "West Sumatra", "Riau" to "Riau",
        "Kepulauan Riau" to "Riau Islands", "Jambi" to "Jambi", "Bengkulu" to "Bengkulu", "Sumatera Selatan" to "South Sumatra",
        "Kepulauan Bangka Belitung" to "Bangka-Belitung Islands", "Lampung" to "Lampung", "Banten" to "Banten", "DKI Jakarta" to "Jakarta",
        "Jawa Barat" to "West Java", "Jawa Tengah" to "Central Java", "DI Yogyakarta" to "Yogyakarta", "Jawa Timur" to "East Java",
        "Bali" to "Bali", "Nusa Tenggara Barat" to "West Nusa Tenggara", "Nusa Tenggara Timur" to "East Nusa Tenggara",
        "Kalimantan Barat" to "West Kalimantan", "Kalimantan Tengah" to "Central Kalimantan", "Kalimantan Selatan" to "South Kalimantan",
        "Kalimantan Timur" to "East Kalimantan", "Kalimantan Utara" to "North Kalimantan", "Sulawesi Utara" to "North Sulawesi",
        "Gorontalo" to "Gorontalo", "Sulawesi Tengah" to "Central Sulawesi", "Sulawesi Barat" to "West Sulawesi",
        "Sulawesi Selatan" to "South Sulawesi", "Sulawesi Tenggara" to "Southeast Sulawesi", "Maluku" to "Maluku",
        "Maluku Utara" to "North Maluku", "Papua Barat" to "West Papua", "Papua" to "Papua"
    )

    @Volatile private var stopSearch = false
    // port (akun:port) yang sudah mengikat IP hasil temuan di pencarian ini
    private val hitPorts = HashSet<String>()

    private fun searchCandidates(ip: String) {
        if (isChecking || searching) return
        val user = prefs.getString("acc_user", "") ?: ""
        val pass = prefs.getString("acc_pass", "") ?: ""
        if (user.isEmpty() || pass.isEmpty()) { gate.visibility = View.VISIBLE; return }
        // batas data harian: kalau kuota hari ini sudah habis, jangan cari (server juga menolak sebagai cadangan)
        run {
            val capMb = prefs.getInt("day_mb", 0)
            if (capMb > 0) {
                val today = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
                val usedNow = if (prefs.getString("use_day", "") == today) prefs.getLong("use_today", 0L) else 0L
                if (usedNow >= capMb.toLong() * 1048576L) {
                    android.app.AlertDialog.Builder(this)
                        .setTitle("Kuota data harian habis")
                        .setMessage("Pemakaian data kamu hari ini sudah mencapai batas (" + fmtBytes(capMb.toLong() * 1048576L) + "). Jatah baru otomatis jam 00.00 WIB.")
                        .setPositiveButton("OK", null).show()
                    return
                }
            }
        }
        searching = true
        stopSearch = false
        synchronized(hitPorts) { hitPorts.clear() }
        btnList.text = "Berhenti"
        candBox.removeAllViews()
        candAll = emptyList()
        candFilter = -1
        emptyState.visibility = View.GONE
        statusHeader.text = "Mencari proxy..."
        searchT0 = System.currentTimeMillis()
        firstHitAt = 0L

        Thread({
            val found = ArrayList<Cand>()
            val loose = ArrayList<Cand>()
            var scanned = 0
            var error = ""
            var gg: GeoInfo? = null
            try {
                val g0 = if (ip.isEmpty()) {
                    val c0 = (prefs.getString("c_cc", "") ?: "").uppercase()
                    GeoInfo("", try { java.util.Locale("", c0).getDisplayCountry(java.util.Locale("id")) } catch (_: Exception) { c0 }, "", prefs.getString("c_city", "") ?: "", "", "", true, c0)
                } else ((if (targetRaw != null && targetIp == ip) targetRaw else null)
                    ?: Geo.lookup(ip).takeIf { it.valid }
                    ?: throw IllegalStateException("Lokasi IP $ip tidak terbaca. Coba lagi."))
                if (ip.isNotEmpty() && targetIp != ip) runOnUiThread { targetRaw = g0; targetGeo = g0; targetIp = ip; showTarget(g0) }
                // mode Akurat: lokasi target = suara terbanyak dari 3 database (IP yang lokasinya "nyasar" dikoreksi)
                var g = g0
                akuratGeo = null
                // SEMUA mode (kecuali Custom & Country): lokasi target dicek ke 3 database, dipakai yang paling disepakati.
                // Hasilnya disimpan per IP supaya pencarian berikutnya tidak menunggu lagi dan lokasinya tidak berubah-ubah.
                if (huntEff !in setOf("custom", "country") && ip.isNotEmpty()) {
                    val cached = synchronized(consCache) { consCache[ip] }
                    if (cached == null) runOnUiThread { statusHeader.text = "Mengecek lokasi asli IP ke 3 database..." }
                    val (gc0, note0) = cached ?: (try { Geo.consensus(ip, g0) } catch (_: Throwable) { g0 to "" }).also { r -> synchronized(consCache) { consCache[ip] = r } }
                    // Koreksi lewat KOORDINAT: kalau titik IP ada di dalam kota besar, nama kelurahan/kecamatan kecil
                    // (mis. "Sukadana Pasar" = Sukadanaham di dalam Bandar Lampung) dikoreksi ke nama kotanya,
                    // supaya cari stok tepat sasaran. Ini presisi (pakai titik), bukan asal lempar ke ibu kota.
                    val mc = Geo.majorCity(gc0.lat, gc0.lon)
                    val corrected = mc != null && normGeo(mc) != normGeo(gc0.city)
                    val gc = if (corrected) gc0.copy(city = mc!!) else gc0
                    val note = if (corrected) "Lokasi IP dikoreksi dari titik koordinat: ${gc0.city.ifBlank { "?" }} \u2192 $mc${if (gc.region.isNotBlank()) ", " + gc.region else ""}." else note0
                    g = gc
                    akuratGeo = gc
                    akuratIp = ip
                    runOnUiThread { if (targetIp == ip) { targetGeo = gc; showTarget(gc) } }
                    runOnUiThread { akuratNote.text = if (note.isNotEmpty()) note else "Lokasi IP sudah benar (database sepakat): " + listOf(gc.city, gc.region).filter { it.isNotBlank() }.joinToString(", "); akuratNote.visibility = View.VISIBLE }
                } else runOnUiThread { akuratNote.visibility = View.GONE }
                gg = g
                val cc = g.cc.lowercase()
                val city = g.city.lowercase().replace(Regex("[^a-z0-9]"), "_").trim('_')
                val asn = g.asn.replace(Regex("[^0-9]"), "")

                var token = prefs.getString("acc_token", "") ?: ""
                val loginBody = JSONObject().put("username", user).put("password", pass).put("device", deviceId).put("dname", devName).put("sig", appSig).put("ver", appVer().removePrefix("v"))
                fun login() {
                    val l = Backend.post("/api/login", loginBody)
                    if (l.code != 200) { kickedOut(l); throw IllegalStateException(Backend.errorText(l)) }
                    val lj = l.json ?: throw IllegalStateException("Respons server kosong")
                    token = lj.getString("token")
                    prefs.edit().putString("acc_token", token).putLong("acc_until", lj.optLong("vip_until")).putInt("auto_off", lj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                }
                if (token.isEmpty()) login()

                val mode = huntEff
                val cCc = (prefs.getString("c_cc", "") ?: "").lowercase().replace(Regex("[^a-z]"), "").take(2)
                val cCity = (prefs.getString("c_city", "") ?: "").lowercase().replace(Regex("[^a-z0-9]"), "_").trim('_')
                val cAsnRaw = (prefs.getString("c_asn", "") ?: "").trim()
                val cAsn = if (cAsnRaw.all { it.isDigit() || it in "ASNasn" }) cAsnRaw.replace(Regex("[^0-9]"), "") else ""
                val cIsp = if (cAsn.isEmpty()) cAsnRaw.lowercase() else ""
                val cZip = (prefs.getString("c_zip", "") ?: "").trim()
                val cReg = if (mode == "custom") (prefs.getString("c_reg", "") ?: "").trim() else ""
                val cRegH = cReg.lowercase().replace(Regex("[^a-z0-9]"), "")
                val cZip5 = if (mode == "custom" && cZip.length == 5 && cZip.all { it.isDigit() }) cZip else ""
                // Custom: hasil dibandingkan dengan kota/provinsi/kode pos YANG DIPILIH, bukan dengan lokasi IP target
                // (dulu: pilih Surabaya, hasil Surabaya, tapi ditandai "Kota beda, 257 km" karena IP target terbaca Semarang)
                if (mode == "custom" && (cCity.isNotEmpty() || cReg.isNotEmpty() || cZip.isNotEmpty())) {
                    g = g.copy(city = if (cCity.isNotEmpty()) cCity.replace('_', ' ') else "", region = cReg,
                        lat = Double.NaN, lon = Double.NaN, zip = cZip5)
                    gg = g
                }
                // target IPv6 -> hasil juga IPv6 (kecuali mode "IPv6 ke IPv4")
                val want6 = ip.contains(':') && mode != "v6"
                val qcc = if (mode == "custom" && cCc.isNotEmpty()) cCc else cc
                val qcity = if (mode == "custom") cCity else city
                val qasn = if (mode == "custom") cAsn else asn
                val localTgt = mode == "akurat" && qasn.isNotEmpty() && Geo.localAsn(qasn)
                val v4 = ip.count { it == '.' } == 3
                val ultimate = mode == "auto" && v4   // Ultimate: terus memburu oktet 3/4 sampai 4/4
                val smart = mode == "smart"
                val tZip = g.zip.trim().take(5).takeIf { it.length == 5 && it.all { c -> c.isDigit() } } ?: ""
                val tStateH = g.region.lowercase().replace(Regex("[^a-z0-9]"), "")

                val lvls = ArrayList<Triple<String, String, Boolean>>()
                when (mode) {
                    "full" -> { if (qcity.isNotEmpty() && qasn.isNotEmpty()) lvls.add(Triple(qcity, qasn, true)) else if (qasn.isNotEmpty()) lvls.add(Triple("", qasn, true)) else lvls.add(Triple(qcity, "", true)) }
                    "city" -> lvls.add(Triple(qcity, "", qcity.isNotEmpty()))
                    "asn" -> lvls.add(Triple("", qasn, qasn.isNotEmpty()))
                    "prov" -> {
                        if (qcity.isNotEmpty()) lvls.add(Triple(qcity, "", true))
                        if (tStateH.isNotEmpty()) lvls.add(Triple("", "", true)) // tingkat khusus provinsi (state dikirim ke provider)
                        lvls.add(Triple("", "", false))
                    }
                    "country" -> lvls.add(Triple("", "", false))
                    // Akurat: kota + ASN, lalu kota saja, lalu provinsi (state dikirim ke provider). ASN boleh beda.
                    "akurat" -> {
                        // ISP lokal: cari ASN yang sama DULU (provinsi + ASN, lalu ASN saja), 2x giliran; kota di provider bisa beda
                        // dengan kota target (Jatibarang vs Indramayu) sehingga "kota + ASN" sering kosong
                        if (localTgt) { lvls.add(Triple("", qasn, true)); lvls.add(Triple("", qasn, true)) }
                        if (qcity.isNotEmpty() && qasn.isNotEmpty()) lvls.add(Triple(qcity, qasn, true))
                        if (qcity.isNotEmpty()) lvls.add(Triple(qcity, "", true))
                        if (tStateH.isNotEmpty()) lvls.add(Triple("", "", true))
                        if (qasn.isNotEmpty()) lvls.add(Triple("", qasn, true))       // provider sama di kota lain
                        if (lvls.isEmpty()) lvls.add(Triple("", "", false))
                    }
                    "smart" -> {
                        if (qcity.isNotEmpty() && qasn.isNotEmpty()) lvls.add(Triple(qcity, qasn, true))
                        if (qasn.isNotEmpty()) lvls.add(Triple("", qasn, true))
                        if (qcity.isNotEmpty()) lvls.add(Triple(qcity, "", true))
                        if (lvls.isEmpty()) lvls.add(Triple("", "", false))
                    }
                    else -> {
                        if (qcity.isNotEmpty() && qasn.isNotEmpty()) lvls.add(Triple(qcity, qasn, true))
                        if (qasn.isNotEmpty()) lvls.add(Triple("", qasn, true))
                        if (qcity.isNotEmpty()) lvls.add(Triple(qcity, "", true))
                        lvls.add(Triple("", "", false))
                    }
                }

                // lokasi target dikoreksi (3 database): nama kota hasil koreksi belum tentu dikenal provider. Tiap tingkat kota juga
                // diminta dengan nama kota asli (yang dikenal provider), supaya permintaan tidak kosong semua.
                val city0 = g0.city.lowercase().replace(Regex("[^a-z0-9]"), "_").trim('_')
                if (mode != "custom" && city0.isNotEmpty() && qcity.isNotEmpty() && city0 != qcity) {
                    val ext = ArrayList<Triple<String, String, Boolean>>()
                    for (t in lvls) { ext.add(t); if (t.first == qcity) ext.add(Triple(city0, t.second, t.third)) }
                    lvls.clear(); lvls.addAll(ext)
                }
                // kode pos: tingkat paling atas = kota + ASN + kode pos (kalau server mendukung); tingkat lain tetap sebagai cadangan
                // Pola Super Proxy (terbukti dapat blok IP yang sama, mis. 182.5.x): provinsi + kota + ASN, TANPA kode pos.
                // Kode pos target sering beda dengan IP yang cocok (45155 vs 45122), jadi kode pos tidak dipakai lagi sebagai filter.
                // Tiap tingkat kota diminta dulu dengan provinsi; versi tanpa provinsi tetap ada sebagai cadangan.
                val zipLv = false
                val stLv = HashSet<Int>()
                if (mode != "custom" && tStateH.isNotEmpty()) {
                    val ext = ArrayList<Triple<String, String, Boolean>>()
                    for (t in lvls) { if (t.first.isNotEmpty()) { stLv.add(ext.size); ext.add(t) }; ext.add(t) }
                    lvls.clear(); lvls.addAll(ext)
                }
                class Hit(val cfg: ProxyConfig, val eip: String, val ms: Long, val pid: Int = 0, val req: String = "", val provCity: Boolean = false, val provAsn: Boolean = false) { var eip6: String? = null; var g6: GeoInfo? = null }
                val hits = ArrayList<Hit>()
                val seen = HashSet<String>()
                val checked = HashSet<String>()

                val votePool = java.util.concurrent.Executors.newFixedThreadPool(6)
                val voteBudget = java.util.concurrent.atomic.AtomicInteger(40)   // batas cek 2 database lain per pencarian (kuota gratis)
                fun voteCity(c: Cand) {
                    val ipc = c.g2.ip
                    var s2: GeoInfo? = null; var s3: GeoInfo? = null
                    val ta = Thread { s2 = try { Geo.lookupSecond(ipc) } catch (_: Throwable) { null } }
                    val tb = Thread { s3 = try { Geo.lookupThird(ipc) } catch (_: Throwable) { null } }
                    ta.start(); tb.start(); ta.join(6000); tb.join(6000)
                    // lokasi IP proxy yang sebenarnya = kesepakatan 3 database. "Nyasar" = ip-api dikoreksi oleh 2 database lain.
                    val (yes, n) = Geo.cityVote(c.g2.city, listOf(c.g2, s2, s3))
                    val (cg, note) = Geo.pickConsensus(c.g2, listOfNotNull(s2, s3))
                    c.cons = cg
                    c.votes = "$yes dari $n"
                    c.v2 = if (n < 2) 0 else if (note.startsWith("Lokasi IP dikoreksi")) 2 else if (yes * 2 > n) 1 else 0
                }
                // cek lokasi IP lalu terapkan aturan mode; hasil yang lolos masuk ke daftar
                fun evalGeo(h: Hit, g4: GeoInfo) {
                    // proxy punya IPv6 (target IPv6): nilai lokasi IPv6-nya. Lokasi IPv6 belum terbaca = belum bisa dipastikan (cadangan saja)
                    val v6Unknown = h.eip6 != null && h.g6 == null
                    val g2 = h.g6 ?: g4
                    if (!g2.valid) return
                    val a2 = g2.asn.replace(Regex("[^0-9]"), "")
                    // IP yang diminta ke provider dengan filter kota (+ ASN) target dan diterima gateway: lokasinya ikut label provider,
                    // karena ip-api sering salah baca kota IP seluler (mis. Telkomsel Palembang terbaca Banjarmasin)
                    // Lokasi dinilai dari database lokasi (yang juga dipakai pengecek IP), bukan dari label provider:
                    // label provider sering beda dengan yang terbaca di pengecek IP, dan itu yang membuat hasil terasa "nyasar".
                    val trustProv = false
                    val aOk = asn.isNotEmpty() && (a2 == asn || (trustProv && h.provAsn))
                    // kota sama persis, ATAU kecamatan/kota satu kabupaten (mis. target Indramayu, IP kebaca "Jatibarang" ~16 km):
                    // provinsi sama + jarak sangat dekat (<=25 km) dihitung SEKOTA, biar hasil yang sebenarnya benar tidak dicap "kota beda".
                    // (Skor & urutan tidak berubah: Geo.matchScore/rank sudah menyetarakan area ini; ini hanya menyelaraskan label "Kota".)
                    val cityExact = normGeo(g2.city).isNotEmpty() && (normGeo(g2.city) == normGeo(g.city) || Geo.sameCity(g2.city, g.city))
                    val sameArea = !g.lat.isNaN() && !g2.lat.isNaN() && distKm(g, g2) <= 25.0 && normGeo(g2.region).isNotEmpty() && normGeo(g2.region) == normGeo(g.region)
                    val cOk = trustProv || cityExact || sameArea
                    val rOk = (normGeo(g2.region).isNotEmpty() && (normGeo(g2.region) == normGeo(g.region) || (mode == "custom" && cReg.isNotEmpty() && regMatch(g2.region, cReg)))) || trustProv ||
                        (mode == "custom" && cReg.isEmpty() && cCity.isNotEmpty() && cOk)   // Custom tanpa provinsi: kota sama = provinsi ikut sama
                    val ccOk = g2.cc.equals(if (mode == "custom" && cCc.isNotEmpty()) cCc else g.cc, true)
                    val cityPass = normGeo(g.city).isEmpty() || cOk
                    val regPass = normGeo(g.region).isEmpty() || rOk
                    val asnPass = asn.isEmpty() || aOk
                    // IP yang ditandai proxy/hosting oleh ip-api tidak lolos di mode manapun; tetap muncul sebagai cadangan terakhir (loose) kalau tidak ada yang bersih
                    val pass = ccOk && (!g2.flagged || mode == "smart" || mode == "auto" || mode == "akurat") && when (mode) {
                        "full" -> cityPass && asnPass
                        "city" -> cityPass
                        "asn" -> asnPass
                        "prov" -> regPass
                        "akurat" -> true   // semua IP di negara yang sama dinilai dengan skor kecocokan (kota/provinsi lain boleh, skornya lebih rendah)
                        "country" -> true
                        "custom" -> (cCity.isEmpty() || normGeo(g2.city) == normGeo(cCity.replace("_", " "))) && (cReg.isEmpty() || regMatch(g2.region, cReg)) && (cAsn.isEmpty() || a2 == cAsn) && (cIsp.isEmpty() || g2.isp.lowercase().contains(cIsp) || g2.asn.lowercase().contains(cIsp)) && (cZip.isEmpty() || g2.zip.startsWith(cZip))
                        "v6" -> cityPass && regPass && asnPass
                        "smart" -> cityPass && regPass && asnPass
                        else -> cityPass && regPass && asnPass   // Ultimate: ASN wajib sama juga; yang ASN-nya beda hanya jadi cadangan (loose)
                    }
                    // target IPv6 + proxy punya IPv6: yang ditampilkan & dibandingkan oktetnya adalah IPv6-nya
                    val showIp = h.eip6 ?: h.eip
                    val cmp = units(ip) != null && units(showIp)?.size == units(ip)?.size
                    val cand = Cand(h.cfg, h.ms, g2, aOk, cOk, rOk, octets(showIp, ip), cmp, if (trustProv) 0.0 else distKm(g, g2), h.pid, h.req, mode == "country", mode != "country", mode == "akurat", g)
                    if (trustProv) cand.provLoc = listOf(g.city, g.region).filter { it.isNotBlank() }.joinToString(", ")
                    cand.ip6 = h.eip6 ?: ""
                    cand.zipOk = tZip.isNotEmpty() && g2.zip.trim().take(5) == tZip
                    cand.ip4 = h.eip
                    if (pass && !v6Unknown) synchronized(found) { found.add(cand) }
                    else if (ccOk) synchronized(loose) { loose.add(cand) }
                    // Akurat: kota IP proxy langsung dicek ke 2 database lain; "nyasar" = mayoritas database bilang kota lain
                    if (mode == "akurat" && pass && cand.score >= 40 && voteBudget.getAndDecrement() > 0) votePool.execute { try { voteCity(cand) } catch (_: Throwable) {} }
                }
                // hasil: IP yang belum bisa dicek (layanan lokasi gagal) -> dikembalikan ke antrean, bukan dibuang
                fun geoCheck(list: List<Hit>): List<Hit> {
                    val failed = ArrayList<Hit>()
                    val todo = synchronized(checked) { list.filter { checked.add(it.eip) } }
                    for (chunk in todo.chunked(100)) {
                        var res = Geo.lookupBatch(chunk.map { it.eip })
                        if (res.all { it == null }) { try { Thread.sleep(3000) } catch (_: Exception) {}; res = Geo.lookupBatch(chunk.map { it.eip }) }
                        if (res.all { it == null }) { synchronized(checked) { chunk.forEach { checked.remove(it.eip) } }; failed.addAll(chunk); continue }
                        for ((i, h) in chunk.withIndex()) { val g2 = res[i] ?: continue; try { evalGeo(h, g2) } catch (_: Throwable) {} }
                    }
                    return failed
                }
                // Akurat/Custom: hasil bagus dari pencarian sebelumnya (target sama) dicek ulang dulu, supaya tidak "ganti-ganti"
                val prevKey = ip + "|" + cReg + "|" + (if (mode == "custom") cCity else "")
                val prev = synchronized(prevBest) { prevBest[prevKey]?.toList() } ?: emptyList()
                if (prev.isNotEmpty()) {
                    val pp = java.util.concurrent.Executors.newFixedThreadPool(prev.size)
                    val pl = java.util.concurrent.CountDownLatch(prev.size)
                    for (c0 in prev) pp.execute {
                        try {
                            val t0 = System.currentTimeMillis()
                            val eg = Relay.exitGeoVia(c0.cfg, 6000)
                            val g2 = eg?.second
                            if (eg != null && g2 != null && g2.valid) {
                                val h = Hit(c0.cfg, eg.first, System.currentTimeMillis() - t0, c0.pid, c0.req)
                                if (want6) {
                                    h.eip6 = Relay.exitIp6Via(c0.cfg, 4500)
                                    h.g6 = h.eip6?.let { e6 -> Relay.geoOfVia(c0.cfg, e6, 5000) ?: try { Geo.lookup(e6).takeIf { it.valid } } catch (_: Throwable) { null } }
                                }
                                synchronized(hits) { if (seen.add(eg.first)) hits.add(h) }
                                if (synchronized(checked) { checked.add(eg.first) }) evalGeo(h, g2)
                            }
                        } catch (_: Throwable) {} finally { pl.countDown() }
                    }
                    // tidak ditunggu: pencarian baru langsung jalan bersamaan (dulu bisa menahan sampai 7 dtk kalau port lama sudah mati)
                    pp.shutdown()
                }
                // antrean cek lokasi: dikirim berkelompok (maks 100 IP per permintaan, jeda >= 4,5 dtk karena batas 15 permintaan/menit)
                val pendingGeo = ArrayList<Hit>()
                val lastGeo = longArrayOf(0L)
                fun flushGeo(force: Boolean) {
                    if (force) { val w = 4500L - (System.currentTimeMillis() - lastGeo[0]); if (w > 0) try { Thread.sleep(w) } catch (_: Exception) {} }
                    var batch: List<Hit> = emptyList()
                    synchronized(pendingGeo) {
                        val t = System.currentTimeMillis()
                        if (pendingGeo.isEmpty() || (!force && t - lastGeo[0] < 4500L)) return
                        lastGeo[0] = t
                        batch = ArrayList(pendingGeo.take(100))
                        pendingGeo.subList(0, minOf(100, pendingGeo.size)).clear()
                    }
                    val failed = geoCheck(batch)
                    if (failed.isNotEmpty()) synchronized(pendingGeo) { pendingGeo.addAll(0, failed) }
                }
                val lastImp = longArrayOf(System.currentTimeMillis())
                val sigArr = intArrayOf(-1)
                fun snapshot(): List<Cand> = synchronized(found) { found.stableByRank().take(24) }
                fun push(n: Int) {
                    scanned = n
                    val snap = snapshot()
                    run {
                        val sig = snap.size * 10 + (snap.firstOrNull()?.oct ?: 0)
                        synchronized(lastImp) { if (sig != sigArr[0]) { sigArr[0] = sig; lastImp[0] = System.currentTimeMillis() } }
                    }
                    if (snap.isNotEmpty() && firstHitAt == 0L) firstHitAt = System.currentTimeMillis()
                    runOnUiThread {
                        if (!searching) return@runOnUiThread
                        candAll = snap
                        val el = secs(System.currentTimeMillis() - searchT0)
                        statusHeader.text = "Mencari... $el dtk \u00B7 $n IP dicek \u00B7 ${snap.size} cocok" + (if (snap.isNotEmpty() && snap[0].oct > 0) " \u00B7 oktet terdekat ${snap[0].oct}/4" else "")
                        if (snap.isNotEmpty() && candVerifying == 0) drawCands()
                    }
                }

                val inten = prefs.getString("intensity", "seimbang") ?: "seimbang"
                // Smart Mode digacorin: jangkauan pencarian diperluas (lebih banyak IP diperiksa, lebih lama, lebih banyak panggilan)
                // supaya peluang dapat IP cocok yang "jebol" lebih besar. Kriteria kecocokan (kota+provinsi+ASN sama) TIDAK diubah.
                // Smart: cepat TAPI maksimal. Paralelisme tinggi (worker + IP per panggilan banyak) = hasil muncul cepat & cakupan luas,
                // lalu berhenti begitu sudah dapat yang bagus (lihat smartEnough) supaya user tidak menunggu lama. Kriteria cocok TIDAK berubah.
                val maxCalls = if (smart) (when (inten) { "cepat" -> 8; "maks" -> 90; else -> 28 }) else if (ultimate) (when (inten) { "cepat" -> 6; "maks" -> 60; else -> 15 }) else if (mode == "akurat") (when (inten) { "cepat" -> 6; "maks" -> 45; else -> 14 }) else (when (inten) { "cepat" -> 4; "maks" -> 30; else -> 7 })  // ceiling tinggi; berhenti dini begitu hasil bagus
                val budget = if (smart) (when (inten) { "cepat" -> 15000L; "maks" -> 40000L; else -> 28000L }) else if (ultimate) (when (inten) { "cepat" -> 18000L; "maks" -> 45000L; else -> 30000L }) else (when (inten) { "cepat" -> 15000L; "maks" -> 48000L; else -> 25000L })  // Smart dipercepat: batas waktu lebih singkat
                val nWorkers = if (smart) (when (inten) { "cepat" -> 4; "maks" -> 6; else -> 5 }) else if (inten == "maks") 4 else 3  // lebih banyak pekerja paralel = hasil lebih cepat
                val nPer = if (smart) (if (inten == "cepat") 56 else 64) else if (ultimate || inten == "maks") 48 else 24 // lebih banyak IP per panggilan = jauh lebih sedikit panggilan ke server
                val t00 = System.currentTimeMillis()
                // batas keras: putaran yang sedang jalan tidak boleh molor jauh melewati batas waktu; tahap akhir maks 10 dtk lagi
                val deadline = t00 + budget
                val hardEnd = deadline + 10_000L
                val callCnt = java.util.concurrent.atomic.AtomicInteger(0)
                val liA = java.util.concurrent.atomic.AtomicInteger(0)
                val dead = BooleanArray(lvls.size)
                val everHit = BooleanArray(lvls.size)
                val zeroRun = IntArray(lvls.size)
                val firstFlag = java.util.concurrent.atomic.AtomicBoolean(true)
                val probePool = java.util.concurrent.Executors.newFixedThreadPool(96)
                // hasil langsung tampil begitu ada yang cocok (maks 4x per detik), tidak menunggu satu putaran selesai
                val lastPush = java.util.concurrent.atomic.AtomicLong(0L)
                fun pushSoon() {
                    val t = System.currentTimeMillis()
                    val p0 = lastPush.get()
                    if (t - p0 >= 250L && lastPush.compareAndSet(p0, t)) push(synchronized(hits) { hits.size })
                }
                val errBox = arrayOfNulls<String>(1)
                fun stalled(): Boolean {
                    val gap = when (inten) { "cepat" -> 8000L; "maks" -> 25000L; else -> 12000L }
                    return synchronized(found) { found.size } >= 6 && System.currentTimeMillis() - synchronized(lastImp) { lastImp[0] } > gap
                }
                // Smart: semua yang lolos sudah kota + provinsi + ASN sama, jadi tidak perlu menunggu banyak: 4 hasil, atau 1 hasil setelah 5 dtk
                val fewMode = mode == "akurat" || mode == "custom"
                // Akurat: jangan buru-buru berhenti. Cari terus sampai ada 3 yang kotanya sama + oktet mirip, atau 10 hasil,
                // atau 15 dtk dengan minimal 1 yang kotanya sama, atau 30 dtk.
                fun akuratEnough(): Boolean = synchronized(found) {
                    val el = System.currentTimeMillis() - t00
                    val best = found.maxOfOrNull { it.score } ?: 0
                    val strong = found.count { it.score >= 80 && it.v2 != 2 }
                    // ISP lokal: selama belum ada IP dengan ASN yang sama, jangan berhenti cepat (cari sampai 40 dtk)
                    val asnFound = !localTgt || found.any { it.asnOk }
                    // Maksimal: periksa lebih banyak IP (diminta user). Kalau sudah sangat cocok (>=95) tetap cepat berhenti;
                    // selain itu cari lebih lama supaya lebih banyak IP terkumpul. Skor & urutan tidak berubah.
                    if (inten == "maks") return@synchronized (best >= 92 && el >= 3_500L) || strong >= 5 || (asnFound && el >= 14_000L && found.size >= 3) || el >= 22_000L
                    (best >= 90 && el >= 4_000L) || strong >= 3 || (asnFound && el >= 15_000L && best >= 65) || (asnFound && el >= 25_000L && found.isNotEmpty()) || el >= 35_000L
                }
                // Smart: semua hasil sudah kota + provinsi + ASN sama; tunggu sebentar untuk dapat oktet yang lebih mirip
                fun smartEnough(): Boolean = synchronized(found) {
                    val el = System.currentTimeMillis() - t00
                    if (inten == "maks") {
                        // Maksimal: cepat tapi maksimal. Berhenti begitu sudah ada oktet sangat mirip (4/4 atau 2x 3/4),
                        // kalau belum buru sebentar lagi lalu tetap tampil. Tidak grinding lama.
                        val o3 = found.count { it.oct >= 3 }
                        val o4 = found.count { it.oct >= 4 }
                        o4 >= 1 || o3 >= 2 || (o3 >= 1 && el >= 9_000L) || (found.size >= 6 && el >= 12_000L) || (el >= 18_000L && found.isNotEmpty()) || el >= 30_000L
                    } else {
                        // Seimbang: tampil cepat begitu ada beberapa yang cocok (kualitas sama), tak perlu nunggu lama
                        found.count { it.oct >= 2 } >= 2 || found.size >= 6 || (found.count { it.oct >= 1 } >= 1 && el >= 6_000L) || (el >= 9_000L && found.isNotEmpty())
                    }
                }
                fun enough(): Boolean = stalled() || if (mode == "akurat") akuratEnough() else if (smart) smartEnough() else if (fewMode) synchronized(found) { found.size >= 4 || (found.isNotEmpty() && System.currentTimeMillis() - t00 >= 8000L) } else if (ultimate) synchronized(found) {
                    if (inten == "maks") { val o3 = found.count { it.oct >= 3 }; found.count { it.oct >= 4 } >= 1 || o3 >= 2 || (o3 >= 1 && System.currentTimeMillis() - t00 >= 15000L) }
                    else found.count { it.oct >= 3 } >= 2
                } else synchronized(found) { found.size } >= (if (inten == "maks") 16 else 8)
                // 4 pekerja jalan bersamaan: tiap pekerja ambil proxy baru, uji, cek lokasi, tanpa menunggu pekerja lain
                val workers = (0 until nWorkers).map { _ ->
                    Thread {
                        try {
                            while (!stopSearch && errBox[0] == null) {
                                if (System.currentTimeMillis() - t00 > budget || enough()) break
                                val c = callCnt.incrementAndGet()
                                if (c > maxCalls) break
                                // pilih tingkat yang masih hidup; tingkat yang dua kali berturut-turut tidak menghasilkan IP sama sekali ditinggalkan
                                val lvIdx = synchronized(dead) {
                                    val alive = lvls.indices.filter { !dead[it] }
                                    if (alive.isEmpty()) lvls.size - 1
                                    else if (ultimate) (if (c % 3 == 0 && alive.size > 1) alive[1 + (c / 3) % (alive.size - 1)] else alive[0])
                                    else alive[(c - 1) % alive.size]
                                }
                                val lv = lvls[lvIdx]
                                val body = JSONObject().put("cc", qcc).put("city", lv.first).put("asn", lv.second)
                                    .put("zip", if (cZip5.isNotEmpty() && lvIdx == 0) cZip5 else if (zipLv && lvIdx == 0) tZip else "")
                                    .put("state", if (cRegH.isNotEmpty()) cRegH else if (tStateH.isNotEmpty() && (lvIdx in stLv || (localTgt && lvIdx == 0) || ((mode == "prov" || mode == "akurat") && lv.third && lv.first.isEmpty() && lv.second.isEmpty()))) tStateH else "")
                                    .put("strict", lv.third).put("more", !firstFlag.getAndSet(false)).put("n", nPer)
                                    .put("ign0", ultimate || smart || mode == "akurat") // Ultimate/Smart/Akurat: tetap coba walau cek stok bilang 0 (stok berubah tiap saat)
                                var r = Backend.post("/api/connect", body, token)
                                if (r.code == 401) { if (kickedOut(r)) throw IllegalStateException(Backend.errorText(r)); synchronized(loginBody) { login() }; r = Backend.post("/api/connect", body, token) }
                                if (r.code == 503) { synchronized(dead) { dead[lvIdx] = true }; continue }
                                if (r.code != 200) { errBox[0] = Backend.errorText(r); break }
                                val rj = r.json
                                if (rj == null) { errBox[0] = "Respons server kosong"; break }
                                prefs.edit().putLong("acc_until", rj.optLong("vip_until")).putInt("auto_off", rj.optInt("auto_off", prefs.getInt("auto_off", 3))).putInt("day_mb", rj.optInt("day_mb", prefs.getInt("day_mb", 0))).apply()
                                val arr = rj.getJSONArray("candidates")
                                val local = ArrayList<Hit>()
                                val late = booleanArrayOf(false)
                                val latch = java.util.concurrent.CountDownLatch(arr.length())
                                for (k in 0 until arr.length()) {
                                    val o = arr.getJSONObject(k)
                                    val cfg = ProxyConfig(ProxyType.SOCKS5, o.getString("host"), o.getInt("port"), o.getString("user"), o.getString("pass"))
                                    val pid0 = o.optInt("id", 0)
                                    val reqT = "$qcc/${lv.first}/${lv.second}"
                                    val pkey = "$pid0:${cfg.port}"
                                    // port ini sudah mengikat IP hasil temuan: jangan dipakai lagi dengan filter lain (IP-nya bisa berganti)
                                    if (synchronized(hitPorts) { hitPorts.contains(pkey) }) { latch.countDown(); continue }
                                    probePool.execute {
                                        try {
                                            if (!stopSearch) {
                                                val t0 = System.currentTimeMillis()
                                                // lokasi & oktet selalu dari IPv4 (andal). Target IPv6: dicek juga apakah proxy ini punya IPv6 (bonus, tidak wajib)
                                                // IP keluar + lokasinya sekaligus (1 permintaan): hasil bisa langsung dinilai tanpa antre cek lokasi
                                                val eg = Relay.exitGeoVia(cfg, 7000)
                                                val eip = eg?.first
                                                val ms = System.currentTimeMillis() - t0
                                                val eip6 = if (eip != null && want6) Relay.exitIp6Via(cfg, 4500) else null
                                                // target IPv6: yang dipakai situs adalah IPv6 proxy, jadi lokasi yang dinilai = lokasi IPv6-nya (bukan IPv4)
                                                val g6 = if (eip6 != null) (Relay.geoOfVia(cfg, eip6, 5000) ?: try { Geo.lookup(eip6).takeIf { it.valid } } catch (_: Throwable) { null }) else null
                                                if (eip != null) {
                                                    var nh: Hit? = null
                                                    var mine: Hit? = null
                                                    synchronized(hitPorts) { hitPorts.add(pkey) }
                                                    synchronized(hits) { if (seen.add(eip)) { val h = Hit(cfg, eip, ms, pid0, reqT, lv.third && lv.first.isNotEmpty(), lv.third && lv.second.isNotEmpty()); h.eip6 = eip6; h.g6 = g6; hits.add(h); local.add(h); mine = h; if (late[0]) nh = h } }
                                                    val g2 = eg.second
                                                    val h1 = mine
                                                    if (h1 != null && g2 != null && g2.valid && synchronized(checked) { checked.add(eip) }) {
                                                        try { evalGeo(h1, g2) } catch (_: Throwable) {}
                                                        pushSoon()
                                                    } else {
                                                        // proxy yang telat hidup tetap masuk antrean cek lokasi walau pekerja sudah lanjut
                                                        nh?.let { h -> synchronized(pendingGeo) { pendingGeo.add(h) } }
                                                    }
                                                }
                                            }
                                        } finally { latch.countDown() }
                                    }
                                }
                                // jangan menunggu semua proxy (yang mati butuh sampai 7 dtk): lanjut begitu sebagian besar sudah selesai
                                run {
                                    val tw = System.currentTimeMillis()
                                    val total = arr.length().toLong()
                                    while (!stopSearch) {
                                        val left = latch.count
                                        val el = System.currentTimeMillis() - tw
                                        if (left == 0L || el >= 8000L || System.currentTimeMillis() >= deadline) break
                                        val gotHit = synchronized(hits) { local.isNotEmpty() }
                                        if (enough()) break
                                        if (gotHit && el >= 2500L && left * 4 <= total) break
                                        if (gotHit && el >= 4500L) break
                                        try { latch.await(150, java.util.concurrent.TimeUnit.MILLISECONDS) } catch (_: Exception) {}
                                    }
                                }
                                val fresh = synchronized(hits) { late[0] = true; local.toList() }
                                synchronized(dead) {
                                    if (fresh.isNotEmpty()) { everHit[lvIdx] = true; zeroRun[lvIdx] = 0 }
                                    else { zeroRun[lvIdx]++; val zlim = if (smart) 4 else if (mode == "akurat") 3 else 2; if (zeroRun[lvIdx] >= zlim && !everHit[lvIdx]) dead[lvIdx] = true }
                                }
                                synchronized(pendingGeo) { pendingGeo.addAll(fresh.sortedByDescending { octets(it.eip, ip) }) }
                                flushGeo(false)
                                push(synchronized(hits) { hits.size })
                            }
                        } catch (e: Throwable) { if (errBox[0] == null) errBox[0] = "Gagal mencari proxy" }
                    }.apply { isDaemon = true; start() }
                }
                workers.forEach { try { it.join() } catch (_: Exception) {} }
                probePool.shutdownNow()
                errBox[0]?.let { if (synchronized(found) { found.isEmpty() } && synchronized(hits) { hits.isEmpty() }) throw IllegalStateException(it) }

                // tahap akhir: kirim sisa antrean cek lokasi
                var guard = 0
                while (!stopSearch && guard++ < 6 && System.currentTimeMillis() < hardEnd - 6000L && synchronized(pendingGeo) { pendingGeo.isNotEmpty() }) {
                    runOnUiThread { statusHeader.text = "Mengecek lokasi..." }
                    flushGeo(true)
                    push(synchronized(hits) { hits.size })
                }
                // catat ke aktivitas: akun proxy yang dipakai + lokasi/ASN yang diminta
                val seenReq = HashSet<String>()
                val toLog = synchronized(hits) { hits.filter { it.pid > 0 && seenReq.add("${it.pid}|${it.req}") }.take(14) }
                val tkLog = token
                // satu kiriman untuk semua laporan (hemat panggilan server)
                if (toLog.isNotEmpty()) Thread({
                    try {
                        val items = org.json.JSONArray()
                        for (h in toLog) items.put(JSONObject().put("id", h.pid).put("result", "none").put("req", h.req))
                        Backend.post("/api/report", JSONObject().put("items", items), tkLog)
                    } catch (_: Throwable) {}
                }, "ProxyPidz-Log").apply { isDaemon = true }.start()
                // Smart Mode: verifikasi sumber kedua + tes koneksi untuk kandidat teratas
                // verifikasi akhir (database kedua + tes koneksi) untuk semua mode kecuali Country
                if (mode != "country" && !stopSearch) {
                    val top = synchronized(found) { found.stableByRank().take(if (smart) 8 else 6) }
                    if (top.isNotEmpty()) {
                        runOnUiThread { statusHeader.text = "Memverifikasi ${top.size} kandidat (2 sumber lokasi + tes koneksi)..." }
                        val vp = java.util.concurrent.Executors.newFixedThreadPool(8)
                        val vl = java.util.concurrent.CountDownLatch(top.size)
                        for (cd in top) vp.execute {
                            try {
                                // tes koneksi: IP keluar harus masih sama dan koneksi HTTPS lewat proxy harus tersambung
                                val t0 = System.currentTimeMillis()
                                val again = Relay.exitIpVia(cd.cfg, 6000)
                                var okConn = false
                                if (again != null && again == cd.ip4.ifEmpty { cd.g2.ip }) {
                                    try { Relay.connectUpstream(cd.cfg, "www.cloudflare.com", 443, null, 6000).close(); okConn = true } catch (_: Exception) {}
                                }
                                cd.workMs = System.currentTimeMillis() - t0
                                cd.work = if (okConn) 1 else 2
                                // sumber kedua: negara sama, dan kota ATAU provinsi harus sama dengan target; ASN sama kalau tersedia
                                if (mode == "akurat" && cd.votes.isEmpty()) voteCity(cd)
                                val s2 = if (mode == "akurat") null else Geo.lookupSecond(cd.g2.ip)
                                if (s2 != null && s2.valid && mode == "akurat") {
                                    // Akurat: database kedua juga harus bilang provinsinya sama
                                    cd.v2 = if (s2.cc.equals(g.cc, true) && (Geo.normPlace(s2.region) == Geo.normPlace(g.region) || normGeo(s2.region) == normGeo(g.region))) 1 else 2
                                } else if (s2 != null && s2.valid && mode == "custom") {
                                    val rOkC = cReg.isEmpty() || regMatch(s2.region, cReg)
                                    val cOkC = cCity.isEmpty() || normGeo(s2.city) == normGeo(cCity.replace("_", " "))
                                    cd.v2 = if ((cCc.isEmpty() || s2.cc.equals(cCc, true)) && rOkC && cOkC) 1 else 2
                                } else if (s2 != null && s2.valid) {
                                    val cOk2 = cd.provLoc.isNotEmpty() || normGeo(g.city).isEmpty() || normGeo(s2.city) == normGeo(g.city)
                                    val rOk2 = cd.provLoc.isNotEmpty() || normGeo(g.region).isEmpty() || normGeo(s2.region) == normGeo(g.region)
                                    val aOk2 = asn.isEmpty() || s2.asn.isEmpty() || s2.asn.replace(Regex("[^0-9]"), "") == asn
                                    cd.v2 = if (s2.cc.equals(g.cc, true) && (cOk2 || rOk2) && aOk2) 1 else 2
                                }
                            } catch (_: Throwable) {} finally { vl.countDown() }
                        }
                        try { vl.await(maxOf(3000L, minOf(6000L, hardEnd - System.currentTimeMillis())), java.util.concurrent.TimeUnit.MILLISECONDS) } catch (_: Exception) {}
                        vp.shutdownNow()
                        votePool.shutdownNow()
                        // yang gagal tes koneksi dibuang; Akurat & Custom: yang ditolak database kedua juga dibuang (wajib tepat)
                        synchronized(found) {
                            val keep = found.filter { !(it.work == 2 || (mode == "custom" && it.v2 == 2)) }
                            // yang GAGAL tes koneksi (work==2) dibuang; yang belum dites tetap tampil (seperti 7.79).
                            // kalau semua gagal verifikasi, tetap tampilkan (jangan sampai daftar kosong) -- peringkat turun.
                            if (keep.isNotEmpty()) { found.clear(); found.addAll(keep) }
                        }
                    }
                }
                votePool.shutdown()
            } catch (e: IllegalStateException) {
                error = e.message ?: "Gagal"
            } catch (e: Exception) {
                error = "Gagal mencari proxy"
            }
            var sorted = synchronized(found) { found.stableByRank().take(24) }
            var looseNote = false
            // hasil terbaik diingat untuk dicek ulang di pencarian berikutnya (target & mode sama)
            if (sorted.isNotEmpty()) {
                val pk = ip + "|" + (if (huntMode == "custom") (prefs.getString("c_reg", "") ?: "").trim() else "") + "|" +
                    (if (huntMode == "custom") (prefs.getString("c_city", "") ?: "").lowercase().replace(Regex("[^a-z0-9]"), "_").trim('_') else "")
                synchronized(prevBest) { prevBest[pk] = (if (sorted.any { it.cityOk }) sorted.filter { it.cityOk } else sorted).take(5) }
            }
            // Smart / Ultimate: tampilkan satu saja, yang paling cocok (yang bersih selalu di atas yang ditandai proxy/hosting)
            // Smart / Ultimate: yang terbaik + 2 cadangan (kalau yang pertama tidak jalan di aplikasi tujuan, langsung ada pilihan lain)
            if ((huntEff == "smart" || huntEff == "auto") && sorted.size > 3) sorted = sorted.take(3)
            // Akurat & Custom: sedikit tapi tepat, maksimal 3 hasil terbaik
            // Akurat: kalau ada yang sekota DAN disepakati mayoritas database, hanya itu yang ditampilkan (yang nyasar disembunyikan)
            var akuratLoose = false
            // Akurat: diurutkan dari skor kecocokan; yang skornya jauh di bawah yang terbaik tidak ditampilkan
            if (huntEff == "akurat" && sorted.isNotEmpty()) { val b0 = sorted.maxOf { it.score }; sorted = sorted.filter { it.score >= b0 - 30 } }
            if (huntEff == "akurat" && sorted.isEmpty() && error.isEmpty()) {
                // tidak ada yang sekota: tampilkan yang seprovinsi, dengan keterangan jelas
                sorted = synchronized(loose) { loose.filter { it.regOk }.stableByRank() }
                akuratLoose = sorted.isNotEmpty()
            }
            if (huntEff == "akurat" && sorted.size > 5) sorted = sorted.take(5)
            if (huntMode == "custom" && sorted.size > 3) sorted = sorted.take(3)
            // daftar tidak dibiarkan kosong: kalau tidak ada yang lolos, tampilkan yang terdekat di negara yang sama (label sama/beda tetap terlihat)
            if (sorted.isEmpty() && error.isEmpty()) {
                sorted = synchronized(loose) { loose.stableByRank().take(12) }
                looseNote = sorted.isNotEmpty()
            }
            // Pencarian ini kebetulan kosong (stok provider acak): JANGAN kosongkan daftar yang tadi sudah ada.
            // Tampilkan hasil terakhir yang pernah ditemukan untuk target & mode ini (ditandai jelas).
            var fromPrev = false
            if (sorted.isEmpty() && error.isEmpty()) {
                val pkPrev = ip + "|" + (if (huntMode == "custom") (prefs.getString("c_reg", "") ?: "").trim() else "") + "|" +
                    (if (huntMode == "custom") (prefs.getString("c_city", "") ?: "").lowercase().replace(Regex("[^a-z0-9]"), "_").trim('_') else "")
                val pv = synchronized(prevBest) { prevBest[pkPrev]?.toList() } ?: emptyList()
                if (pv.isNotEmpty()) { sorted = pv; fromPrev = true }
            }
            runOnUiThread {
                searching = false
                btnList.text = "Cari IP"
                renderCands(sorted, error)
                if (fromPrev) statusHeader.text = "Stok lagi kosong untuk pencarian ini. Ini hasil terakhir yang ditemukan — tekan Cari IP lagi untuk stok baru. (Kalau tidak bisa connect, berarti IP-nya sudah tidak aktif.)"
                if (looseNote) statusHeader.text = "Belum ada yang kota dan provinsinya sama. Ini yang terdekat di negara yang sama."
                if (akuratLoose) statusHeader.text = "Belum ada yang sekota. Ini yang 1 provinsi (tekan Cari lagi untuk peluang dapat yang sekota)."
                if (scanned > 0 && sorted.isNotEmpty()) statusHeader.text = statusHeader.text.toString() + " (" + scanned + " IP diperiksa)"
                // target IPv6 tapi IP proxy yang keluar IPv4: dua jenis alamat itu tidak bisa dibandingkan per oktet
                if (ip.contains(":") && sorted.isNotEmpty() && sorted.none { it.ip6.isNotEmpty() }) statusHeader.text = statusHeader.text.toString() + "\nBelum ada proxy ber-IPv6 di lokasi ini, jadi ditampilkan IPv4 dengan lokasi dan ISP yang sama. Coba cari lagi untuk peluang dapat IPv6."
            }
        }, "ProxyPidz-Cari").apply { isDaemon = true }.start()
    }

    private var candAll: List<Cand> = emptyList()
    // waktu pencarian: kapan mulai dan kapan hasil cocok pertama muncul (ditampilkan ke pembeli)
    @Volatile private var searchT0 = 0L
    @Volatile private var firstHitAt = 0L
    private fun secs(ms: Long) = if (ms < 10_000) String.format(java.util.Locale.US, "%.1f", ms / 1000.0) else (ms / 1000).toString()
    private var candFilter = -1 // -1 = semua, 0..4 = jumlah oktet sama

    private fun renderCands(list: List<Cand>, error: String) {
        candBox.removeAllViews()
        candAll = list
        if (list.isEmpty()) {
            statusHeader.text = "Status"
            emptyState.visibility = View.VISIBLE
            LToast.makeText(this, if (error.isNotEmpty()) error else "Belum ketemu proxy yang kota dan provinsinya sama. Coba lagi (IP berganti tiap coba).", Toast.LENGTH_LONG).show()
            return
        }
        val tTot = if (searchT0 > 0) " \u00B7 ${secs(System.currentTimeMillis() - searchT0)} dtk" else ""
        val tFirst = if (firstHitAt > searchT0 && searchT0 > 0) " (hasil pertama ${secs(firstHitAt - searchT0)} dtk)" else ""
        statusHeader.text = "Selesai \u00B7 ${list.size} proxy cocok$tTot$tFirst"
        // Akurat + ISP lokal: kalau tidak ada satu pun IP dengan ISP (ASN) yang sama, bilang terus terang
        val t0 = list[0].tgt
        if (list[0].strict && t0 != null && Geo.localAsn(t0.asn) && list.none { it.asnOk }) {
            val an = t0.asn.split(" ").firstOrNull() ?: t0.asn
            statusHeader.text = statusHeader.text.toString() + "\nIP dengan ISP yang sama ($an) belum ada di stok saat ini. Hasil di bawah ISP lain, bisa jadi tidak cocok. Coba cari lagi beberapa saat lagi."
        }
        drawCands()
    }

    private fun drawCands() {
        candBox.removeAllViews()
        val list = candAll
        if (list.isNotEmpty() && list[0].v4) {
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            fun chip(label: String, f: Int) {
                val on = candFilter == f
                row.addView(TextView(this).apply {
                    text = label
                    gravity = Gravity.CENTER
                    textSize = 13f
                    typeface = fontMed
                    setTextColor(if (on) colOnPrimary else colTextSecondary)
                    setPadding(dp(14), dp(8), dp(14), dp(8))
                    background = roundedBox(if (on) colPrimary else colCard, 18, colStroke, if (on) 0 else 1)
                    setOnClickListener { candFilter = f; drawCands() }
                }, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(8) })
            }
            chip("Semua (${list.size})", -1)
            // jumlah dihitung dari IP sungguhan: oktet depan yang benar-benar sama dengan IP target
            for (n in 1..4) chip("$n/4 (${list.count { it.oct == n }})", n)
            val hs = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false; addView(row) }
            candBox.addView(hs, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
            candBox.addView(TextView(this).apply {
                text = "Oktet tebal berwarna = sama persis dengan IP target. Angka dihitung dari IP proxy yang sebenarnya."
                setTextColor(colTextSecondary); textSize = 12.5f; typeface = fontMed
            }, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        }
        val shown = if (candFilter < 0) list else list.filter { it.oct == candFilter }
        if (shown.isEmpty()) {
            candBox.addView(TextView(this).apply {
                text = "Tidak ada proxy dengan $candFilter/4 oktet sama."
                setTextColor(colTextSecondary); textSize = 13.5f; gravity = Gravity.CENTER
                setPadding(0, dp(20), 0, dp(20))
            })
            return
        }
        shown.forEachIndexed { i, c -> candBox.addView(candCard(c, i == 0 && candFilter < 0 && (c.hits > 0 || c.oct > 0)), LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) }) }
    }

    private fun candCard(c: Cand, best: Boolean): LinearLayout {
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            background = roundedBox(colCard, 22, if (best) colLime else colStroke, if (best) 2 else 1)
            elevation = dp(2).toFloat()
        }
        val top = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        if (best || c.strict) col.addView(TextView(this).apply {
            text = if (c.strict) "KECOCOKAN ${c.score}%" + (if (c.v2 == 1) " \u00B7 TIDAK NYASAR" else if (c.v2 == 2) " \u00B7 LOKASI NYASAR" else "") else if (c.verified) "TERVERIFIKASI" else if (c.v2 == 2) "SUMBER LOKASI BEDA" else "PALING MENDEKATI"; textSize = 11f; typeface = fontBold; letterSpacing = 0.08f
            setTextColor(colLime)
        })
        val ipView = TextView(this).apply {
            val us = units(c.shownIp)
            val sepCh = if (c.shownIp.contains(':')) ':' else '.'
            val ipStr = if (sepCh == ':' && us != null) us.joinToString(":") else c.shownIp
            val sp = android.text.SpannableString(ipStr)
            if (c.v4 && c.oct > 0) {
                var end = 0; var cnt = 0
                while (cnt < c.oct && end < ipStr.length) { val d = ipStr.indexOf(sepCh, end); end = if (d < 0) ipStr.length else d + 1; cnt++ }
                sp.setSpan(android.text.style.StyleSpan(Typeface.BOLD), 0, end, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                sp.setSpan(android.text.style.ForegroundColorSpan(colLime), 0, end, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                if (end < ipStr.length) sp.setSpan(android.text.style.ForegroundColorSpan(colTextMuted), end, ipStr.length, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            }
            text = sp; textSize = if (sepCh == ':') 14f else 18f; typeface = Typeface.MONOSPACE
            setTextColor(if (c.v4 && c.oct > 0) colTextMuted else colTextPrimary)
        }
        val ipRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        ipRow.addView(ipView, LinearLayout.LayoutParams(-2, -2))
        if (c.v4) {
            // tingkat kemiripan dihitung dari IP proxy yang sebenarnya (oktet/kelompok depan yang sama persis)
            val total = 4
            val fg = when { c.oct >= 3 -> colLime; c.oct >= 1 -> colPrimary; else -> colTextMuted }
            val bg = when { c.oct >= 3 -> tc("#E3F6EE", "#173A2D"); c.oct >= 1 -> tc("#E6EEFD", "#1E2C47"); else -> colCardElevated }
            val badge = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(9), dp(4), dp(9), dp(4))
                background = roundedBox(bg, 10)
            }
            if (total == 4) for (i in 0 until 4) {
                // 4 kotak: terisi sebanyak oktet depan yang sama persis dengan IP target
                badge.addView(View(this).apply { background = roundedBox(if (i < c.oct) fg else tc("#C9D3E3", "#3A4657"), 2) },
                    LinearLayout.LayoutParams(dp(7), dp(12)).apply { rightMargin = dp(3) })
            }
            badge.addView(TextView(this).apply {
                text = "${c.oct}/$total"
                textSize = 12.5f; typeface = fontBold; setTextColor(fg)
            }, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(4) })
            ipRow.addView(badge, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(10) })
        }
        col.addView(ipRow)
        if (c.ip6.isNotEmpty()) col.addView(TextView(this).apply {
            text = "IPv4: " + c.ip4.ifEmpty { c.g2.ip }
            setTextColor(colPrimary); textSize = 12.5f; typeface = Typeface.MONOSPACE
            setPadding(0, dp(2), 0, 0)
        })
        val ipapiLoc = listOf(c.g2.city, c.g2.region).filter { it.isNotBlank() }.joinToString(", ").ifEmpty { c.g2.country }
        col.addView(TextView(this).apply {
            text = c.provLoc.ifEmpty { ipapiLoc }
            textSize = 14f; typeface = fontMed; setTextColor(colTextPrimary)
        })
        if (c.provLoc.isNotEmpty()) col.addView(TextView(this).apply {
            text = "Lokasi dari provider" + (if (normGeo(c.g2.city) != normGeo(c.provLoc.substringBefore(","))) " \u00B7 database umum membaca: $ipapiLoc" else "")
            textSize = 11.5f; setTextColor(colTextMuted)
        })
        col.addView(TextView(this).apply {
            text = listOf(c.g2.asn, c.g2.isp).filter { it.isNotBlank() }.joinToString(" · ")
            textSize = 12.5f; setTextColor(colTextSecondary)
        })
        top.addView(col, LinearLayout.LayoutParams(0, -2, 1f))
        card.addView(top)

        val chips = FlowRow(this, dp(6), dp(6))   // label pindah baris kalau tidak muat (dulu terjepit jadi tegak)
        fun chip(label: String, on: Boolean) = TextView(this).apply {
            text = (if (on) "$label sama" else "$label beda")
            textSize = 11.5f; typeface = fontMed
            setPadding(dp(10), dp(5), dp(10), dp(5))
            setTextColor(if (on) colLime else colTextMuted)
            background = roundedBox(if (on) tc("#E3F6EE", "#173A2D") else colCardElevated, 10)
        }
        chips.addView(chip("ASN", c.asnOk), LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        chips.addView(chip("Kota", c.cityOk), LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        chips.addView(chip("Provinsi", c.regOk), LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        if ((c.g2.zip.isNotBlank() && c.tgt?.zip?.isNotBlank() != false) || c.zipOk) chips.addView(chip("Kode pos", c.zipOk), LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        if (!c.dist.isNaN()) chips.addView(TextView(this).apply {
            text = if (c.dist < 1.0) "titik kota sama" else "${c.dist.toInt()} km"
            textSize = 11.5f; typeface = fontMed
            setPadding(dp(10), dp(5), dp(10), dp(5))
            setTextColor(colPrimary)
            background = roundedBox(tc("#E6EEFD", "#1E2C47"), 10)
        }, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        // tanda dari database lokasi: hosting (server) buruk; "proxy" wajar untuk IP residential, hanya info
        if (c.g2.hosting || c.g2.flagged) chips.addView(TextView(this).apply {
            text = if (c.g2.hosting) "IP server/hosting" else "ditandai proxy"
            textSize = 11.5f; typeface = fontMed
            setPadding(dp(10), dp(5), dp(10), dp(5))
            setTextColor(if (c.g2.hosting) tc("#B91C1C", "#F87171") else tc("#B45309", "#F2A65A"))
            background = roundedBox(if (c.g2.hosting) tc("#FDECEC", "#3A1F22") else tc("#FFF4E0", "#3A2C17"), 10)
        }, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6) })
        card.addView(chips, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        if (c.v2 != 0 || c.work != 0) card.addView(TextView(this).apply {
            text = (if (c.strict && c.votes.isNotEmpty()) (if (c.v2 == 1) "\u2713 lokasi disepakati ${c.votes} database" else if (c.v2 == 2) "\u2717 nyasar: database lain bilang ${c.cons?.city?.ifBlank { null } ?: c.cons?.region ?: "-"}" else "database lain tidak tersedia")
                else if (c.v2 == 1) "\u2713 2 sumber lokasi setuju" else if (c.v2 == 2) "\u2717 sumber lokasi kedua membaca beda" else "sumber kedua tidak tersedia") +
                "   " + (if (c.work == 1) "\u2713 tes koneksi lolos (${c.workMs} ms)" else "")
            textSize = 11.5f; typeface = fontMed
            setTextColor(if (c.verified) colLime else colTextMuted)
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8) })

        card.addView(TextView(this).apply {
            text = "Hubungkan  ·  ${c.ms} ms"
            gravity = Gravity.CENTER
            setTextColor(colOnPrimary); textSize = 15f; typeface = fontMed
            setPadding(0, dp(13), 0, dp(13))
            background = roundedBox(if (best) colLime else colPrimary, 14)
            setOnClickListener {
                // boleh langsung dipakai walau pencarian masih jalan; pencarian tetap lanjut di belakang
                if (isChecking) return@setOnClickListener
                val btn = this
                val tg = targetGeo
                btn.text = "Memeriksa IP..."
                btn.isEnabled = false
                candVerifying++
                Thread({
                    // IP residential bisa berganti di antara pencarian dan klik, jadi dicek lagi sebelum tersambung.
                    val v6c = c.ip6.isNotEmpty()
                    // kunci port ini sekarang juga (sebelum dicek), supaya tidak dibagikan ke orang lain di sela-sela
                    // (jalan bersamaan dengan pengecekan IP, tidak ditunggu: Hubungkan lebih cepat)
                    if (c.cfg.port in 10000..19999) Thread({ try {
                        val tk = prefs.getString("acc_token", "") ?: ""
                        if (tk.isNotEmpty()) Backend.post("/api/lease", JSONObject().put("user", c.cfg.user).put("port", c.cfg.port), tk)
                    } catch (_: Throwable) {} }, "ProxyPidz-Lease").apply { isDaemon = true }.start()
                    // hasil IPv6: yang dicek ulang IPv6-nya (itu yang dipakai situs); hasil IPv4: IPv4-nya
                    val refIp = if (v6c) c.ip6 else c.ip4.ifEmpty { c.g2.ip }
                    // Cek IP hidup saat Hubungkan. IP residential sering lambat merespons sesaat, jadi dicoba
                    // beberapa kali dulu sebelum bilang "tidak merespons" (mengurangi keluhan "proxy tidak merespons").
                    fun exNow(): String? {
                        if (v6c) { for (t in 0 until 2) { val r = Relay.exitIp6Via(c.cfg, 6000); if (r != null) return r; if (t < 1) try { Thread.sleep(500) } catch (_: Throwable) {} }; return null }
                        for (t in 0 until 4) { val r = fastExitIp(c.cfg, 6000); if (r != null) return r; if (t < 3) try { Thread.sleep(600) } catch (_: Throwable) {} }
                        return null
                    }
                    var eip = exNow()
                    var okMsg = ""
                    if (eip == null) okMsg = if (v6c) "IPv6 proxy ini tidak merespons lagi. Pilih yang lain." else "Proxy ini tidak merespons lagi. Pilih yang lain."
                    else if (eip != refIp && tg != null) {
                        // IP residential bisa berganti. Coba sampai 3 kali (tiap coba bisa dapat IP baru dari kota/ASN yang sama);
                        // IP baru dipakai hanya kalau lokasinya (dan oktet yang ditampilkan) masih cocok.
                        val tip0 = targetIp
                        var tries = 0
                        var pass = false
                        while (tries < 3 && eip != null) {
                            tries++
                            if (eip == refIp) { pass = true; break }
                            val g2 = Geo.lookup(eip)
                            // syarat lokasi mengikuti mode: Province Only tidak mewajibkan kota; Country/ASN Only tidak mewajibkan kota maupun provinsi
                            val tgA = if (akuratIp == tip0) (akuratGeo ?: tg) else tg
                            // Akurat: kalau hasil yang dipilih kotanya sama, IP pengganti juga wajib kota sama
                            val cityOk = huntEff in setOf("prov", "country", "asn") || (huntEff == "akurat" && !c.cityOk) || normGeo(tgA.city).isEmpty() || normGeo(g2.city) == normGeo(tgA.city)
                            val cReg0 = prefs.getString("c_reg", "") ?: ""
                            val regOk = if (huntMode == "custom") (cReg0.isEmpty() || regMatch(g2.region, cReg0))
                                else huntEff in setOf("country", "asn") || normGeo(tgA.region).isEmpty() || normGeo(g2.region) == normGeo(tgA.region)
                            val octOk = c.oct == 0 || tip0.isEmpty() || octets(eip, tip0) >= c.oct
                            if (huntEff == "akurat" && c.strict) {
                                // Akurat: IP pengganti dinilai dengan skor yang sama, minimal hampir setara dengan yang dipilih
                                if (g2.valid && Geo.matchScore(tgA, g2, if (tip0.isEmpty()) 0 else octets(eip, tip0), 0) >= c.score - 10) { pass = true; break }
                            } else if (g2.valid && g2.cc.equals(tg.cc, true) && cityOk && regOk && octOk) { pass = true; break }
                            if (tries < 3) eip = exNow()
                        }
                        if (!pass) okMsg = "IP proxy ini sudah berganti dan tidak cocok lagi. Pilih yang lain atau cari ulang."
                    }
                    runOnUiThread {
                        btn.isEnabled = true
                        btn.text = "Hubungkan  \u00B7  ${c.ms} ms"
                        if (candVerifying > 0) candVerifying--
                        if (okMsg.isNotEmpty()) {
                            LToast.makeText(this@MainActivity, okMsg, Toast.LENGTH_LONG).show()
                            if (searching && candVerifying == 0 && candAll.isNotEmpty()) drawCands()
                        } else {
                            lastMode = "target"
                            prefs.edit().putString("last_mode", "target").apply()
                            pinnedNotice = null
                            ProxyVpnService.lastError = ""
                            selectedRow = ProxyRow(c.cfg, null, v6c)
                            // sesi IPv6 menampilkan IP keluar IPv6, jadi pembanding IPv4 tidak dipakai
                            expectIp = if (v6c) "" else (eip ?: c.ip4.ifEmpty { c.g2.ip }); ipWarned = false
                            showPage(0)
                            prepareAndStartVpn()
                            val tk = prefs.getString("acc_token", "") ?: ""
                            Thread({ try { Backend.post("/api/report", JSONObject().put("id", c.pid).put("result", "ok").put("req", c.req), tk) } catch (_: Throwable) {} }, "ProxyPidz-Rep").apply { isDaemon = true }.start()
                        }
                    }
                }, "ProxyPidz-Cek").apply { isDaemon = true }.start()
            }
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        return card
    }

    // Tempel IP target -> baca negara/kota/provinsi/ASN -> minta proxy yang paling cocok / tercepat.
    // Urutan STABIL: bekukan "rank" sekali sebelum sortir. rank membaca score/v2/work (@Volatile) yang bisa
    // berubah saat verifikasi jalan paralel; kalau dibaca ulang di tengah sortir, TimSort melempar
    // "Comparison method violates its general contract!". ms & dist bersifat val (tetap).
    private fun List<Cand>.stableByRank(): List<Cand> =
        map { it to it.rank }
            .sortedWith(
                compareByDescending<Pair<Cand, Int>> { it.second }
                    .thenBy { if (it.first.dist.isNaN()) Int.MAX_VALUE else (it.first.dist / 25.0).toInt() }
                    .thenBy { it.first.ms }
            ).map { it.first }

    private fun connectTarget(ip: String, force4: Boolean = false) {
        expectIp = ""
        if (isChecking) return
        val user = prefs.getString("acc_user", "") ?: ""
        val pass = prefs.getString("acc_pass", "") ?: ""
        if (user.isEmpty() || pass.isEmpty()) {
            gate.visibility = View.VISIBLE
            return
        }
        lastMode = "target"
        prefs.edit().putString("last_mode", "target").apply()
        isChecking = true
        pinnedNotice = null
        ProxyVpnService.lastError = ""
        btnCheck.text = "Menyambungkan..."
        showPage(0)
        updateConnectionUi()
        val mode = matchMode

        Thread({
            var error = ""
            var chosen: ProxyRow? = null
            var info = ""
            // target IPv6 -> cari proxy yang IP keluarnya IPv6 (dicek lewat jalur khusus IPv6)
            val want6 = ip.contains(':') && !force4
            // lokasi selalu dicocokkan lewat IPv4 (seperti Super Proxy: cukup lokasi + ISP). IPv6 dicek di akhir untuk proxy terpilih.
            var has6 = false
            try {
                val g0 = (if (targetRaw != null && targetIp == ip) targetRaw else null)
                    ?: Geo.lookup(ip).takeIf { it.valid }
                    ?: throw IllegalStateException("Lokasi IP $ip tidak terbaca. Coba lagi.")
                // lokasi target = pilihan manual / kesepakatan 3 database (ip-api sendirian sering salah kota, mis. Surabaya terbaca Semarang)
                val gT = synchronized(consCache) { consCache[ip]?.first }
                    ?: (try { Geo.consensus(ip, g0) } catch (_: Throwable) { g0 to "" }).also { r -> synchronized(consCache) { consCache[ip] = r } }.first
                runOnUiThread { if (targetIp != ip) targetRaw = g0; targetGeo = gT; targetIp = ip; showTarget(gT) }
                // Target (Fleksibel/Tercocok) mengikuti stok provider: nama kota/provinsi yang DIMINTA ke provider harus nama yang
                // dikenal provider = yang tampil di kartu target. Lokasi "kesepakatan 3 database" (v7.66-7.71) bisa memakai nama lain,
                // akibatnya semua permintaan kota ditolak ("mati") padahal stoknya ada (mis. Cirebon + AS23693).
                // Nama kota yang DIMINTA ke provider: kota hasil kesepakatan dulu, lalu nama kota versi ip-api sebagai cadangan
                // (dulu hanya kesepakatan -> kalau namanya tidak dikenal provider semua tingkat kota "mati"; sekarang dua-duanya dicoba).
                val g = gT
                tgtGeo6 = g
                val cc = g.cc.lowercase()
                fun provCity(t: String) = t.lowercase().replace(Regex("\\b(kota|kabupaten|kab|city|regency)\\b"), " ").replace(Regex("[^a-z0-9]+"), "_").trim('_')
                val city = provCity(g.city)
                val rawCity = provCity(g0.city)
                val asn = g.asn.replace(Regex("[^0-9]"), "")

                var token = prefs.getString("acc_token", "") ?: ""
                val loginBody = JSONObject().put("username", user).put("password", pass).put("device", deviceId).put("dname", devName).put("sig", appSig).put("ver", appVer().removePrefix("v"))
                fun login() {
                    val l = Backend.post("/api/login", loginBody)
                    if (l.code != 200) { kickedOut(l); throw IllegalStateException(Backend.errorText(l)) }
                    val lj = l.json ?: throw IllegalStateException("Respons server kosong")
                    token = lj.getString("token")
                    prefs.edit().putString("acc_token", token).putLong("acc_until", lj.optLong("vip_until")).putInt("auto_off", lj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                }
                if (token.isEmpty()) login()

                // tingkat pencarian: paling spesifik dulu, lalu melonggar
                data class Lv(val label: String, val city: String, val asn: String, val strict: Boolean, val zip: String = "", val state: String = "", val kind: String = "")
                val levels = ArrayList<Lv>()
                val tzip = g.zip.trim().take(5).takeIf { it.length == 5 && it.all { c -> c.isDigit() } } ?: ""
                val tstate = g.region.lowercase().replace(Regex("[^a-z0-9]"), "")
                run {
                    // urutan: provinsi + kota + ASN (+ kode pos) dulu; baru melonggar
                    // pola Super Proxy dulu (provinsi + kota + ASN, tanpa kode pos), baru versi dengan kode pos
                    if (city.isNotEmpty() && asn.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + kota + ASN", city, asn, true, "", tstate))
                    if (city.isNotEmpty() && asn.isNotEmpty() && tzip.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + kota + ASN + kode pos", city, asn, true, tzip, tstate))
                    if (city.isNotEmpty() && asn.isNotEmpty() && tzip.isNotEmpty()) levels.add(Lv("negara + kota + ASN + kode pos", city, asn, true, tzip))
                    if (city.isNotEmpty() && asn.isNotEmpty()) levels.add(Lv("negara + kota + ASN", city, asn, true))
                    // kalau kota + ASN tidak ada stoknya: ASN sama di provinsi yang sama, lalu kota/provinsi saja, baru ASN saja (lokasi target lebih penting daripada ASN saja)
                    // kota target diutamakan (ASN boleh beda), baru provinsi target, baru ASN saja
                    if (city.isNotEmpty() && tzip.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + kota + kode pos", city, "", true, tzip, tstate))
                    if (city.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + kota", city, "", true, "", tstate))
                    if (city.isNotEmpty()) levels.add(Lv("negara + kota", city, "", true))
                    // "East Jakarta", "North Jakarta", "Kota Bandung Barat" dsb.: provider sering hanya mengenal nama induknya ("Jakarta").
                    // Dicoba sebelum melonggar ke provinsi; dari IP yang didapat tetap dipilih yang terdekat ke target.
                    val parent = city.split('_').filter { it !in setOf("north", "south", "east", "west", "central", "utara", "selatan", "timur", "barat", "pusat") }.joinToString("_")
                    if (parent.isNotEmpty() && parent != city) {
                        if (asn.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + kota induk + ASN", parent, asn, true, "", tstate))
                        if (tstate.isNotEmpty()) levels.add(Lv("provinsi + kota induk", parent, "", true, "", tstate))
                    }
                    if (asn.isNotEmpty() && tstate.isNotEmpty()) levels.add(Lv("provinsi + ASN", "", asn, true, "", tstate))
                    if (tstate.isNotEmpty()) levels.add(Lv("provinsi", "", "", true, "", tstate))
                    if (asn.isNotEmpty()) levels.add(Lv("negara + ASN", "", asn, true))
                }
                levels.add(Lv("negara", "", "", false))
                // kota versi database 1 (ip-api) sebagai cadangan nama yang dikenal provider; provinsi ikut database 1 juga
                // kota menurut database lain (dan database 1) di provinsi yang sama, maks 150 km: ikut diminta sebagai cadangan
                // (database sering beda kota, mis. Pematangsiantar / Medan / Padangsidempuan). Yang terpilih tetap yang terdekat ke target.
                val srcs = if (targetIp == ip) targetSrcs.map { it.second } else emptyList()
                val alts = (listOf(g0) + srcs).filter { x ->
                    val c = provCity(x.city)
                    c.isNotEmpty() && c != city && (x.lat.isNaN() || g.lat.isNaN() || distKm(g, x) <= 150.0) &&
                        (Geo.sameRegion(x.region, g.region) || (!x.lat.isNaN() && !g.lat.isNaN() && distKm(g, x) <= 80.0))   // Karawang untuk target Jakarta
                }.distinctBy { provCity(it.city) }.take(3)
                if (alts.isNotEmpty() && city.isNotEmpty()) {
                    val ext = ArrayList<Lv>()
                    val tail = ArrayList<Lv>()
                    for (l in levels) {
                        ext.add(l)
                        if (l.city == city && l.zip.isEmpty()) for (x in alts) {
                            val st = if (l.state.isNotEmpty()) (if (Geo.isCoarseRegion(x.region)) l.state else x.region.lowercase().replace(Regex("[^a-z0-9]"), "")) else ""
                            val alt = l.copy(label = l.label + " (kota database lain: ${x.city})", city = provCity(x.city), state = st)
                            if (provCity(x.city) == rawCity) ext.add(alt) else tail.add(alt)   // nama kota database 1 langsung setelahnya, sisanya di belakang
                        }
                    }
                    // kota database lain dicoba setelah tingkat kota target, sebelum provinsi/ASN/negara
                    val firstNonCity = ext.indexOfFirst { it.city.isEmpty() }.let { if (it < 0) ext.size else it }
                    ext.addAll(firstNonCity, tail)
                    levels.clear(); levels.addAll(ext)
                }
                if (mode == "fleksi") {
                    // "JANGAN PINDAH LOKASI" (pilihan user): Fleksibel hanya minta KOTA + ASN target yang sama persis.
                    // Termasuk nama kota induk (mis. "jakarta" untuk East Jakarta), TAPI tidak melonggar ke kota lain,
                    // provinsi, ASN-saja, atau negara. Kalau stok kota+ASN itu kosong, hasilnya kosong (tidak lari ke lokasi lain).
                    // Kode pos dilewati (hampir selalu kosong). Stok kota+ASN tipis -> diulang beberapa putaran.
                    val parentCity = city.split('_').filter { it !in setOf("north", "south", "east", "west", "central", "utara", "selatan", "timur", "barat", "pusat") }.joinToString("_")
                    val src = levels.filter {
                        it.zip.isEmpty() && !it.label.contains("kota database lain") &&
                            (it.city == city || (parentCity.isNotEmpty() && it.city == parentCity)) &&
                            (asn.isEmpty() || it.asn == asn)
                    }.map { it.copy(kind = "mix") }.distinctBy { it.city + "|" + it.asn + "|" + it.state }
                    val out = ArrayList<Lv>()
                    repeat(8) { out.addAll(src) }   // kota+ASN sama persis, banyak putaran (residential + datacenter satu permintaan)
                    levels.clear(); levels.addAll(out)
                } else run {
                    // tiap tingkat dicoba di pool residential dulu; kalau tidak ada stoknya (mis. ASN tertentu), baru pindah ke pool lain dengan kriteria yang sama
                    val exp = ArrayList<Lv>()
                    for (l in levels) { exp.add(l.copy(kind = "resi")); exp.add(l.copy(kind = "dc")) }
                    levels.clear(); levels.addAll(exp)
                }

                var first = true
                var checks = 0
                class Res(val id: Int, val cfg: ProxyConfig, @Volatile var ms: Long = -1, @Volatile var err: String? = null, @Volatile var g2: GeoInfo? = null, @Volatile var eip: String? = null, var targeted: Boolean = false, var lvl: String = "")
                Relay.errHist.clear()
                var fastest: Res? = null
                val lvlLog = StringBuilder("[kota=${city.ifEmpty { "-" }} asn=${asn.ifEmpty { "-" }}] ")
                var dbgLive = 0; var dbgNoGeo = 0; var dbgCcBad = 0
                var matched: Res? = null
                var best: Res? = null
                var bestScore = -1
                var bestFlagged: Res? = null
                var bestScoreFlagged = -1
                var bestTargeted: Res? = null
                var bestScoreTargeted = -1

                fun norm(t: String) = t.lowercase().replace(Regex("^(kota|kabupaten|kab\\.|daerah istimewa|special region of|province of)\\s+"), "").replace(Regex("[^a-z0-9]"), "")
                // ingat proxy terakhir yang benar-benar cocok untuk IP target ini; pakai lagi dulu kalau masih hidup dan lokasinya masih sama
                val lgKey = "lg_" + ip
                val lgRaw = prefs.getString(lgKey, "") ?: ""
                if (lgRaw.isNotEmpty()) {
                    try {
                        val o = JSONObject(lgRaw)
                        val cfg0 = ProxyConfig(ProxyType.SOCKS5, o.getString("h"), o.getInt("p"), o.getString("u"), o.getString("w"))
                        val eg0 = Relay.exitGeoVia(cfg0, 6000)
                        val eip0 = eg0?.first
                        var keep = false
                        if (eip0 != null) {
                            val g0 = eg0.second?.takeIf { it.valid } ?: Geo.lookup(eip0)
                            val sameAsn = asn.isEmpty() || g0.asn.replace(Regex("[^0-9]"), "") == asn
                            // wajib kota sama persis (provinsi sama saja tidak cukup: East Jakarta != Central Jakarta)
                            val sameLoc0 = if (norm(g.city).isNotEmpty()) norm(g0.city) == norm(g.city)
                                else norm(g0.region).isNotEmpty() && norm(g0.region) == norm(g.region)
                            if (g0.valid && !g0.flagged && g0.cc.equals(g.cc, true) && sameAsn && sameLoc0) {
                                chosen = ProxyRow(cfg0, null)
                                info = "Cocok (proxy yang sama seperti sebelumnya): ${listOf(g0.city, g0.region).filter { it.isNotBlank() }.joinToString(", ")} \u00B7 ${g0.asn}"
                                levels.clear()
                                keep = true
                            }
                        }
                        if (!keep) prefs.edit().remove(lgKey).apply()
                    } catch (_: Exception) { prefs.edit().remove(lgKey).apply() }
                }
                val tStart = System.currentTimeMillis()
                if (mode != "cepat") { val base = ArrayList(levels); levels.addAll(base) } // IP baru tiap port, jadi ulangi
                // stok langka (<=10 IP di lokasi itu): IP datang dan pergi, jadi tingkat itu diulang beberapa kali dan batas waktu diperpanjang
                var rareSeen = false
                val retried = HashMap<String, Int>()
                var li = 0
                val deadCity = HashSet<String>()
                var provPick: Res? = null
                var provPickKm = Double.MAX_VALUE
                var broadJump = false
                var capBonus = 0
                var timeBonus = 0L
                // tingkat luas (provinsi saja / negara) yang belum dicoba: dipakai kalau tingkat kota terus gagal
                fun jumpBroad(): Boolean {
                    val rest = levels.subList(li, levels.size).filter { (it.city.isEmpty() || it.label.contains("induk")) && it.zip.isEmpty() }
                        .distinctBy { it.kind + "|" + it.state + "|" + it.asn + "|" + it.city }
                    if (rest.isEmpty()) return false
                    while (levels.size > li) levels.removeAt(levels.size - 1)
                    levels.addAll(rest)
                    return true
                }
                while (li < levels.size) {
                    val over = if (mode == "fleksi") checks >= 1600 + capBonus || System.currentTimeMillis() - tStart > 28000L + timeBonus
                        else checks >= (if (rareSeen) 420 else 260) + capBonus || System.currentTimeMillis() - tStart > (if (rareSeen) 26000L else 13000L) + timeBonus
                    if (over && mode == "fleksi" && provPick != null) break   // cadangan terdekat dari tingkat kota dipakai (lihat setelah loop)
                    if (over) {
                        // Fleksibel belum dapat apa-apa: jangan menyerah sebelum provinsi / negara dicoba
                        if (mode == "fleksi" && fastest == null && matched == null && !broadJump && jumpBroad()) {
                            broadJump = true; capBonus += if (mode == "fleksi") 700 else 80; timeBonus += if (mode == "fleksi") 16000L else 10000L
                        } else break
                    }
                    val lv = levels[li++]
                    val body = JSONObject().put("cc", cc).put("city", lv.city).put("asn", lv.asn)
                        .put("zip", lv.zip).put("state", lv.state).put("kind", lv.kind).put("strict", lv.strict).put("rot", false) /* port acak-berputar = IP ganti tiap koneksi (lokasi nyasar, login app putus): jangan pernah dipakai */.put("more", !first).put("n", if (mode == "fleksi") (if (lv.city.isNotEmpty()) 24 else 16) else 24)
                    first = false
                    var r = Backend.post("/api/connect", body, token)
                    if (r.code == 401) { if (kickedOut(r)) throw IllegalStateException(Backend.errorText(r)); login(); r = Backend.post("/api/connect", body, token) }
                    val lvCode = ((if (lv.state.isNotEmpty()) "P" else "") + (if (lv.city.isNotEmpty()) (if (lv.label.contains("induk")) "Ki" else "K") else "") + (if (lv.asn.isNotEmpty()) "A" else "") + (if (lv.zip.isNotEmpty()) "Z" else "")).ifEmpty { "neg" }
                    if (r.code == 503) { lvlLog.append("${lv.kind}:$lvCode=kosong "); continue } // tidak ada proxy di tingkat ini
                    if (r.code != 200) throw IllegalStateException(Backend.errorText(r))
                    val rj = r.json ?: throw IllegalStateException("Respons server kosong")
                    prefs.edit().putLong("acc_until", rj.optLong("vip_until")).putInt("auto_off", rj.optInt("auto_off", prefs.getInt("auto_off", 3))).apply()
                    val arr = rj.getJSONArray("candidates")
                    val reqText = "$cc/${lv.city}/${lv.asn}"
                    val stockN = rj.optInt("stock", -1)
                    if (stockN in 1..60 && mode == "fleksi") rareSeen = true

                    val res = (0 until arr.length()).map {
                        val o = arr.getJSONObject(it)
                        Res(o.getInt("id"), ProxyConfig(ProxyType.SOCKS5, o.getString("host"), o.getInt("port"), o.getString("user"), o.getString("pass")),
                            targeted = lv.city.isNotEmpty(), lvl = lv.label)
                    }
                    if (mode == "fleksi" || mode == "cocok") {
                        // 1) uji semua kandidat bersamaan  2) urut dari oktet paling mirip  3) cek lokasi per kelompok, ambil yang pertama lolos
                        val v4t = ip.count { it == '.' } == 3
                        val errBefore = HashMap(Relay.errHist)
                        val pool = java.util.concurrent.Executors.newFixedThreadPool(if (mode == "fleksi") 64 else 24)
                        for (x in res) pool.execute {
                            val t0 = System.currentTimeMillis()
                            // IP keluar + lokasi sekaligus: tidak perlu menunggu cek lokasi berkelompok (yang dibatasi 15x/menit)
                            val eg = Relay.exitGeoVia(x.cfg, 7000)
                            if (eg == null) x.err = "dead:" + (Relay.lastErrTL.get() ?: "") else { x.g2 = eg.second?.takeIf { it.valid }; x.eip = eg.first }
                            x.ms = System.currentTimeMillis() - t0
                        }
                        pool.shutdown()
                        // jangan menunggu proxy yang lambat/mati: lanjut begitu cukup kandidat hidup sudah masuk
                        val tw = System.currentTimeMillis()
                        while (true) {
                            val el = System.currentTimeMillis() - tw
                            val nLive = res.count { it.eip != null }
                            val nDone = res.count { it.ms >= 0 }
                            if (nDone >= res.size || el >= 10000) break
                            // sudah ada yang kotanya sama persis (+ ASN sama kalau ada): langsung pakai, tidak menunggu yang lain
                            val exactNow = res.any { val q = it.g2; it.eip != null && q != null && !q.flagged && q.cc.equals(g.cc, true) && norm(q.city).isNotEmpty() && norm(q.city) == norm(g.city) && (mode == "fleksi" || asn.isEmpty() || q.asn.replace(Regex("[^0-9]"), "") == asn) }
                            if (exactNow) break
                            // Fleksibel: IP sekota bisa datang belakangan dari kelompok yang sama, jadi tunggu sedikit lebih lama
                            if (mode == "fleksi") { if ((nLive >= 6 && el >= 2000) || (nLive >= 1 && el >= 3500) || el >= 6000) break }
                            else if ((nLive >= 8 && el >= 1500) || (nLive >= 3 && el >= 2500) || (nLive >= 1 && el >= 3500)) break
                            try { Thread.sleep(100) } catch (_: Exception) {}
                        }
                        pool.shutdownNow()
                        checks += res.size
                        val live = res.filter { it.eip != null }
                            .sortedWith(compareByDescending<Res> { if (v4t) octets(it.eip!!, ip) else 0 }.thenBy { it.ms })
                        dbgLive += live.size
                        // tingkat kosong: tulis alasan terbanyak supaya bisa dibedakan "nama/filter ditolak provider" vs "stok habis/proxy mati"
                        val why = if (live.isNotEmpty()) "" else run {
                            val inc = HashMap<String, Int>()
                            for ((k, v) in Relay.errHist) {
                                val d = v - (errBefore[k] ?: 0)
                                if (d > 0) { val r0 = k.substringAfter(": ").lowercase(); inc.merge(r0, d) { a, b -> a + b } }
                            }
                            val top = inc.maxByOrNull { it.value }?.key ?: ""
                            when {
                                top.isEmpty() -> "(tanpa IP)"
                                top.contains("auth") || top.contains("login") || top.contains("407") -> "(ditolak)"
                                top.contains("timeout") || top.contains("terhubung") -> "(timeout)"
                                else -> "(mati)"
                            }
                        }
                        lvlLog.append("${lv.kind}:$lvCode=${live.size}/${res.size}$why" + (if (stockN >= 0) "(stok $stockN)" else "") + " ")
                        if (mode == "fleksi" && live.isEmpty() && stockN in 1..60 && (lv.city.isNotEmpty() || lv.state.isNotEmpty())) {
                            val rk = lv.kind + ":" + lv.label
                            val n0 = retried.getOrDefault(rk, 0)
                            if (n0 < 3) { retried[rk] = n0 + 1; levels.add(li, lv) }
                        }
                        // Fleksibel: IP hidup tercepat disimpan sebagai cadangan (dipakai kalau tidak ada yang terbaca cocok sampai waktu habis);
                        // tapi IP yang lokasinya terbaca cocok (kota + ASN, lalu kode pos) tetap diutamakan.
                        if (mode == "fleksi" && fastest == null) fastest = live.minByOrNull { it.ms }
                        // kota ini berulang kali tidak memberi satu IP pun (provider menolak / tanpa stok): lewati semua tingkat kota, langsung ke provinsi / negara
                        // Dihitung per KRITERIA (kota+ASN, kota saja), bukan per jenis proxy; tingkat dengan kode pos tidak dihitung
                        // (kode pos sering kosong padahal kota+ASN ada stok).
                        if (mode == "fleksi" && live.isEmpty() && lv.city.isNotEmpty() && lv.zip.isEmpty() && matched == null) {
                            deadCity.add(lv.city + "|" + lv.asn)
                            if (false && deadCity.size >= 2 && !broadJump && jumpBroad()) broadJump = true
                        }
                        // Fleksibel = ikut provider: tingkat yang memuat provinsi/kota sudah diterima gateway dan ada IP hidup, jadi langsung dipakai
                        // (IP acak dari lokasi itu, tidak dicek ulang ke ip-api yang sering beda baca kota)
                        if (mode == "fleksi" && matched == null && live.isNotEmpty() && lv.city.isNotEmpty()) {
                            // cek lokasi semua IP hidup sekali jalan (1 permintaan): utamakan yang kotanya SAMA PERSIS menurut
                            // database lokasi (+ ASN sama), baru kalau tidak ada pakai yang tercepat menurut label provider
                            val chk = live.take(60)
                            val need = chk.filter { it.g2 == null }
                            if (need.isNotEmpty()) {
                                val gl = try { Geo.lookupBatch(need.map { it.eip!! }) } catch (_: Throwable) { emptyList() }
                                need.forEachIndexed { k, x -> if (k < gl.size) x.g2 = gl[k] }
                            }
                            // ASN (operator) target WAJIB didahulukan: IP Telkom rumahan yang terbaca sekota tidak boleh mengalahkan
                            // IP Telkomsel dari stok provider (IP seluler sering terbaca Jakarta walau aslinya Bekasi/Cirebon).
                            fun asnOk(x: Res): Boolean = asn.isEmpty() || (x.g2?.asn?.replace(Regex("[^0-9]"), "") ?: "") == asn
                            val exact = chk.filter { val q = it.g2; q != null && q.valid && !q.flagged && q.cc.equals(g.cc, true) && norm(q.city) == norm(g.city) && asnOk(it) }
                                .sortedBy { it.ms }
                            // ASN sama + dekat (<=60 km atau provinsi sama) dari tingkat yang memakai ASN: pola Super Proxy, langsung dipakai
                            val asnNear = if (exact.isNotEmpty() || asn.isEmpty() || lv.asn.isEmpty()) null else chk
                                .filter { val q = it.g2; q != null && q.valid && !q.flagged && q.cc.equals(g.cc, true) && asnOk(it) &&
                                    ((!q.lat.isNaN() && !g.lat.isNaN() && distKm(g, q) <= 60.0) || (norm(q.region).isNotEmpty() && norm(q.region) == norm(g.region))) }
                                .minByOrNull { val q = it.g2!!; (if (!q.lat.isNaN() && !g.lat.isNaN()) distKm(g, q) else 999.0) * 1000 + it.ms }
                            // Fleksibel ikut stok provider: tingkat ini tersedia -> langsung dipakai. Dari IP acak yang hidup,
                            // pilih kota sama persis; kalau tidak ada, yang JARAKNYA paling dekat ke target; terakhir yang tercepat.
                            val pk = exact.firstOrNull() ?: asnNear?.also { x -> x.lvl = lv.label + " \u00B7 ASN sama, terbaca ${x.g2!!.city.ifBlank { x.g2!!.region }}" } ?: run {
                                fun km(a: Double, b: Double, c: Double, d: Double): Double {
                                    val r = Math.PI / 180
                                    val x = Math.sin((c - a) * r / 2).let { it * it } + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2).let { it * it }
                                    return 12742.0 * Math.asin(Math.sqrt(x))
                                }
                                // ASN beda = dianggap 500 km lebih jauh (operator sama lebih penting daripada sekota)
                                val near = if (g.lat.isNaN() || g.lon.isNaN()) null else chk
                                    .filter { val q = it.g2; q != null && q.valid && !q.lat.isNaN() && q.cc.equals(g.cc, true) }
                                    .minByOrNull { km(g.lat, g.lon, it.g2!!.lat, it.g2!!.lon) + (if (asnOk(it)) 0.0 else 500.0) }
                                if (near != null) {
                                    val d = km(g.lat, g.lon, near.g2!!.lat, near.g2!!.lon).toInt()
                                    near.lvl = lv.label + " \u00B7 terdekat ${near.g2!!.city.ifBlank { near.g2!!.region }} (\u00B1$d km)"
                                    near
                                } else live.minByOrNull { it.ms }!!.also { it.lvl = "provider:" + lv.label }
                            }
                            if (pk.lvl.isEmpty()) pk.lvl = lv.label
                            if (exact.isNotEmpty() || asnNear != null) matched = pk
                            else {
                                // bukan sekota: jangan langsung dipakai. Simpan yang paling dekat sebagai cadangan, lanjut ke putaran kota
                                // berikutnya (tiap putaran dapat IP acak baru). Cadangan dipakai kalau putaran kota habis atau sudah 12 dtk.
                                val q = pk.g2
                                val d0 = if (q != null && !q.lat.isNaN() && !g.lat.isNaN()) distKm(g, q) else 1e9
                                val d = d0 + (if (asnOk(pk)) 0.0 else 500.0)
                                if (provPick == null || d < provPickKm) { provPick = pk; provPickKm = d }
                                if (System.currentTimeMillis() - tStart > 12_000L) matched = provPick
                            }
                        }
                        // tingkat kota habis tanpa IP yang kotanya terbukti sama: IP berlabel kota target dari provider
                        // tetap lebih dekat daripada IP kota lain, jadi dipakai sebelum melonggar ke provinsi
                        if (mode == "fleksi" && matched == null && lv.city.isEmpty() && provPick != null) matched = provPick
                        val top = if (matched == null) live.take(60).filter { it.g2 == null } else emptyList()
                        if (top.isNotEmpty()) {
                            val gl = Geo.lookupBatch(top.map { it.eip!! })
                            top.forEachIndexed { k, x -> x.g2 = gl[k] }
                        }
                        // Kota target tidak ada: dari IP hidup di provinsi / negara itu, ambil yang JARAKNYA paling dekat ke target
                        if (mode == "fleksi" && matched == null && live.isNotEmpty() && lv.city.isEmpty()) {
                            fun km(a: Double, b: Double, c: Double, d: Double): Double {
                                val r = Math.PI / 180
                                val x = Math.sin((c - a) * r / 2).let { it * it } + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2).let { it * it }
                                return 12742.0 * Math.asin(Math.sqrt(x))
                            }
                            val near = if (g.lat.isNaN() || g.lon.isNaN()) null else live
                                .filter { val q = it.g2; q != null && q.valid && !q.lat.isNaN() && q.cc.equals(g.cc, true) && !q.flagged }
                                .minByOrNull { km(g.lat, g.lon, it.g2!!.lat, it.g2!!.lon) }
                            if (near != null) {
                                val d = km(g.lat, g.lon, near.g2!!.lat, near.g2!!.lon).toInt()
                                near.lvl = lv.label + " \u00B7 terdekat ${near.g2!!.city.ifBlank { near.g2!!.region }} (\u00B1$d km)"
                                matched = near
                            } else if (lv.state.isNotEmpty()) {
                                matched = live.minByOrNull { it.ms }!!.also { it.lvl = lv.label }
                            }
                        }
                        var i = 0
                        while (i < live.size && matched == null) {
                            val batch = live.subList(i, minOf(i + 6, live.size))
                            i += batch.size
                            val ths = batch.filter { it.g2 == null }.map { x -> Thread { x.g2 = Geo.lookup(x.eip!!) }.apply { isDaemon = true; start() } }
                            ths.forEach { it.join(5000) }
                            for (x in batch) {
                                val g2 = x.g2 ?: continue
                                if (mode == "fleksi") {
                                    if (!g2.valid || !g2.cc.equals(g.cc, true)) { if (!g2.valid) dbgNoGeo++ else dbgCcBad++; x.err = "SOCKS5 lokasi beda"; continue }
                                    val a2 = g2.asn.replace(Regex("[^0-9]"), "")
                                    val asnOk = asn.isNotEmpty() && a2 == asn
                                    val zipOk2 = tzip.isNotEmpty() && g2.zip.trim().take(5) == tzip
                                    val sc = (if (zipOk2) 8 else 0) + (if (asnOk) 4 else 0) +
                                        (if (norm(g2.city).isNotEmpty() && norm(g2.city) == norm(g.city)) 2 else 0) +
                                        (if (norm(g2.region).isNotEmpty() && norm(g2.region) == norm(g.region)) 1 else 0)
                                    // IP yang ditandai proxy/hosting oleh ip-api tidak pernah jadi pilihan utama, disisihkan sebagai cadangan terakhir saja
                                    if (g2.flagged) { if (sc > bestScoreFlagged) { bestFlagged = x; bestScoreFlagged = sc }; continue }
                                    if (asnOk && sc >= (if (tzip.isNotEmpty()) 13 else 5)) { matched = x; break }
                                    if (sc > bestScore) { best = x; bestScore = sc }
                                    // IP yang diminta ke provider lewat kota target (provider menyatakan IP itu di kota tersebut), ASN sama, bersih
                                    if (x.targeted && (asn.isEmpty() || asnOk) && sc > bestScoreTargeted) { bestTargeted = x; bestScoreTargeted = sc }
                                } else {
                                    val sameCity = norm(g2.city).isNotEmpty() && norm(g2.city) == norm(g.city)
                                    val sameRegion = norm(g2.region).isNotEmpty() && norm(g2.region) == norm(g.region)
                                    if (g2.valid && g2.cc.equals(g.cc, true) && (sameCity || sameRegion) && !g2.flagged) { matched = x; break }
                                    x.err = if (g2.valid && g2.flagged) "Ditandai proxy/hosting" else "SOCKS5 lokasi beda"
                                }
                            }
                        }
                        // Fleksibel: makin lama mencari, makin longgar syaratnya. Tujuannya cepat tersambung ke yang paling mendekati,
                        // bukan menunggu yang sempurna. (skor: ASN sama 4, kota sama 2, provinsi sama 1; negara wajib sama)
                        // (di tingkat kota hanya setelah 12 dtk: sebelum itu putaran kota berikutnya masih bisa memberi IP yang sekota)
                        if (mode == "fleksi" && matched == null && (lv.city.isEmpty() || System.currentTimeMillis() - tStart > 12_000L)) {
                            val bb = best
                            val el = System.currentTimeMillis() - tStart
                            val maxPossible = (if (tzip.isNotEmpty()) 8 else 0) + (if (asn.isNotEmpty()) 4 else 0) + (if (norm(g.city).isNotEmpty()) 2 else 0) + (if (norm(g.region).isNotEmpty()) 1 else 0)
                            val need = minOf(if (el < 3000L) maxPossible else if (el < 8000L) 5 else if (el < 12000L) 3 else 1, maxPossible)
                            val bt = bestTargeted
                            // ip-api dan provider sering beda baca kota (IP Telkom sering terbaca Jakarta). Kalau tidak ada yang cocok menurut ip-api,
                            // IP yang diminta ke provider untuk kota target lebih baik daripada IP ASN-sama dari tingkat longgar.
                            // cadangan terdekat (jarak km) dari tingkat kota lebih baik daripada IP berlabel provider yang kotanya beda
                            if (provPick != null && (bb == null || bestScore < 5)) matched = provPick
                            else if (bt != null && el >= 2500L && (bb == null || bestScore < 5)) { matched = bt; bt.lvl = "provider:" + bt.lvl }
                            else if (bb != null && bestScore >= need) matched = bb
                        }
                    } else if (mode == "cepat") {
                        // uji semua kandidat bersamaan, ambil yang respon paling cepat
                        val ths = res.map { x ->
                            Thread {
                                val t0 = System.currentTimeMillis()
                                val e = Relay.probe(x.cfg)
                                x.err = e; x.ms = System.currentTimeMillis() - t0
                            }.apply { isDaemon = true; start() }
                        }
                        val tw = System.currentTimeMillis()
                        while (true) {
                            val el = System.currentTimeMillis() - tw
                            val ok1 = res.any { it.ms >= 0 && it.err == null }
                            if (res.all { it.ms >= 0 } || el >= 10000L || (ok1 && el >= 400L)) break
                            try { Thread.sleep(80) } catch (_: Exception) {}
                        }
                    } else {
                        for (x in res) {
                            val t0 = System.currentTimeMillis()
                            x.err = Relay.probe(x.cfg); x.ms = System.currentTimeMillis() - t0
                            if (x.err == null) break
                        }
                    }
                    val ok = if (mode != "cepat") matched else res.filter { it.ms >= 0 && it.err == null }.minByOrNull { it.ms }
                    // Laporan ke server dikirim di belakang layar. Dulu dikirim satu per satu sebelum tersambung
                    // (sampai belasan permintaan berurutan), dan itu yang membuat tombol Sambungkan terasa lama.
                    val repList = res.filter { it.ms >= 0 }.mapNotNull { x ->
                        val result = when {
                            x === ok -> "ok"
                            x.err == null -> null // tidak dilaporkan
                            x.err!!.startsWith("dead") -> "dead"
                            x.err!!.contains("SOCKS5") -> "nomatch"
                            else -> "dead"
                        }
                        if (result != null) Triple(x.id, result, x.err?.removePrefix("dead:")?.take(60) ?: "") else null
                    }
                    if (repList.isNotEmpty()) {
                        val tkRep = token
                        val rqRep = reqText
                        Thread({
                            try {
                                val items = org.json.JSONArray()
                                for ((rid, rs, why) in repList.take(20)) items.put(JSONObject().put("id", rid).put("result", rs).put("req", rqRep).put("why", why))
                                Backend.post("/api/report", JSONObject().put("items", items), tkRep)
                            } catch (_: Throwable) {}
                        }, "ProxyPidz-Rep").apply { isDaemon = true }.start()
                    }
                    if (ok != null) {
                        chosen = ProxyRow(ok.cfg, null)
                        val e2 = ok.g2
                        info = if (e2 != null && ok.lvl.startsWith("provider:")) "Diminta ke provider: ${ok.lvl.removePrefix("provider:")} \u00B7 terbaca ip-api: ${listOf(e2.city, e2.region).filter { it.isNotBlank() }.joinToString(", ")} \u00B7 ${ok.ms} ms"
                               else if (e2 != null) {
                                   val sameLoc = (norm(e2.city).isNotEmpty() && norm(e2.city) == norm(g.city)) || (norm(e2.region).isNotEmpty() && norm(e2.region) == norm(g.region))
                                   val cityExact = norm(g.city).isEmpty() || norm(e2.city) == norm(g.city)
                                   val asnExact = asn.isEmpty() || e2.asn.replace(Regex("[^0-9]"), "") == asn
                                   if (sameLoc && cityExact && asnExact && !ok.lvl.startsWith("provider:")) {
                                       try { prefs.edit().putString(lgKey, JSONObject().put("h", ok.cfg.host).put("p", ok.cfg.port).put("u", ok.cfg.user).put("w", ok.cfg.pass).toString()).apply() } catch (_: Exception) {}
                                   }
                                   if (ok.lvl.contains("terdekat ") && !norm(e2.city).equals(norm(g.city)))
                                       "Stok provider (${ok.lvl.substringBefore(" \u00B7")}, IP acak), dipilih yang terdekat: ${ok.lvl.substringAfter("terdekat ")}, ${e2.region} \u00B7 ${e2.asn} \u00B7 ${ok.ms} ms"
                                   else (if (sameLoc) "Cocok: " else "BUKAN kota/provinsi target (stok kota & provinsi target kosong): ") +
                                       "${listOf(e2.city, e2.region).filter { it.isNotBlank() }.joinToString(", ")} \u00B7 ${e2.asn} \u00B7 ${ok.ms} ms"
                               }
                               else if (mode == "fleksi") "Dari provider (stok ada): ${ok.lvl} \u00B7 IP acak \u00B7 ${ok.ms} ms"
                               else "Diminta: ${lv.label} (lokasi belum dicek) \u00B7 ${ok.ms} ms"
                        break
                    }
                }
                if (chosen != null && lvlLog.isNotEmpty()) info += "\nTingkat (P=provinsi K=kota Ki=kota induk A=ASN Z=kode pos, hidup/diterima): ${appVer()} $lvlLog"
                if (chosen == null && mode == "fleksi" && provPick != null) {
                    val pp = provPick!!
                    chosen = ProxyRow(pp.cfg, null)
                    val e2 = pp.g2
                    info = if (e2 != null) "Stok sekota belum ada, dipakai yang terdekat: ${listOf(e2.city, e2.region).filter { it.isNotBlank() }.joinToString(", ")}" +
                        (if (!e2.lat.isNaN() && !g.lat.isNaN()) " (\u00B1${distKm(g, e2).toInt()} km)" else "") + " \u00B7 ${e2.asn} \u00B7 ${pp.ms} ms"
                        else "Diminta ke provider: ${pp.lvl.removePrefix("provider:")} \u00B7 ${pp.ms} ms"
                }
                if (chosen == null && mode == "fleksi" && best != null) {
                    val b = best!!
                    chosen = ProxyRow(b.cfg, null)
                    val e2 = b.g2
                    info = "Terdekat: ${listOf(e2?.city ?: "", e2?.region ?: "").filter { it.isNotBlank() }.joinToString(", ")} \u00B7 ${e2?.asn ?: ""} \u00B7 ${b.ms} ms"
                }
                if (chosen == null && mode == "fleksi" && bestFlagged != null) {
                    val bf = bestFlagged!!
                    chosen = ProxyRow(bf.cfg, null)
                    val e2 = bf.g2
                    info = "Terdekat, tapi ditandai proxy/hosting: ${listOf(e2?.city ?: "", e2?.region ?: "").filter { it.isNotBlank() }.joinToString(", ")} \u00B7 ${e2?.asn ?: ""} \u00B7 ${bf.ms} ms"
                }
                if (chosen == null && mode == "fleksi" && fastest != null) {
                    val f0 = fastest!!
                    chosen = ProxyRow(f0.cfg, null)
                    info = "Dari pool, lokasi belum terverifikasi \u00B7 ${f0.ms} ms"
                }
                if (chosen == null) error = if (mode == "cocok")
                    "Belum ada proxy tepat di ${g.region.ifBlank { g.country }} (${g.country}). Coba lagi (IP berganti tiap coba) atau pindah ke mode Fleksibel."
                else (if (dbgLive == 0 && acctProblem() == 2) "Gateway provider memutus koneksi sebelum login di semua akun (bukan karena lokasi). Biasanya jaringanmu sedang dibatasi sementara karena terlalu banyak koneksi. Coba ganti jaringan (WiFi / data) atau tunggu beberapa menit.\n"
                      else if (dbgLive == 0 && acctProblem() == 1) "Semua akun proxy ditolak atau diputus provider saat login (bukan karena lokasi). Biasanya traffic/saldo akun di provider habis, akun baru belum aktif, atau login/password akun di admin salah. Hubungi admin.\n"
                      else if (dbgLive == 0 && lvlLog.contains(":neg=0/")) "Semua akun proxy di server sedang ditolak penyedia (bahkan tanpa filter lokasi), kemungkinan kuota/traffic akun habis. Hubungi admin.\n" else "Belum ada proxy untuk lokasi IP ini, bahkan di mode Fleksibel. Coba lagi nanti.\n") + "[diterima $checks IP, hidup $dbgLive, lokasi gagal terbaca $dbgNoGeo, beda negara $dbgCcBad]\nTingkat (P=provinsi K=kota Ki=kota induk A=ASN Z=kode pos, hidup/diterima): ${appVer()} ${lvlLog.toString().ifEmpty { "-" }}\nGalat per akun (6 huruf awal login):\n${Relay.errHist.entries.sortedByDescending { it.value }.take(8).joinToString("\n") { "${it.key} x${it.value}" }.ifEmpty { "-" }}"
            } catch (e: IllegalStateException) {
                error = e.message ?: "Gagal"
            } catch (e: Exception) {
                error = "Gagal menyambung"
            }
            // target IPv6: proxy terpilih punya IP keluar IPv6? kalau ya, IPv6 ikut dipakai (bonus)
            // IPv6 hanya dinyalakan kalau LOKASI IPv6-nya juga sama dengan target (IPv6 proxy bisa terdaftar di kota lain,
            // mis. IPv4 Jakarta tapi IPv6 Pekanbaru). Kalau beda / tidak terbaca, sambungan pakai IPv4 yang lokasinya sudah cocok.
            chosen?.let { ch ->
                if (want6) has6 = try {
                    val e6 = Relay.exitIp6Via(ch.cfg, 5000)
                    val tgt = tgtGeo6
                    if (e6 == null) false
                    else {
                        val g6 = Relay.geoOfVia(ch.cfg, e6, 5000) ?: Geo.lookup(e6).takeIf { it.valid }
                        g6 != null && tgt != null && g6.cc.equals(tgt.cc, true) && (Geo.sameCity(g6.city, tgt.city) || (tgt.city.isBlank() && Geo.normPlace(g6.region) == Geo.normPlace(tgt.region)))
                    }
                } catch (_: Throwable) { false }
            }
            runOnUiThread {
                isChecking = false
                btnCheck.text = "Sambungkan"
                refreshAccountLabel()
                val f = chosen
                if (f != null) {
                    selectedRow = f.copy(v6 = has6)
                    val g = targetGeo
                    val pre = if (!want6) "" else if (has6) "IPv6 aktif \u00B7 " else "Target IPv6: lokasi dan ISP sudah dicocokkan. IP keluar IPv4 (IPv6 proxy di sini tidak ada atau lokasinya beda, jadi tidak dipakai).\n"
                    if (g != null) showTarget(g, pre + info)
                    prepareAndStartVpn()
                } else if (false && want6 && !stopAfter6(error)) {
                    // tidak ada IP keluar IPv6 sama sekali: coba lagi dengan IPv4
                    LToast.makeText(this@MainActivity, "IP IPv6 belum tersedia untuk lokasi ini, mencoba IPv4...", Toast.LENGTH_LONG).show()
                    connectTarget(ip, true)
                } else {
                    pinnedNotice = Pair("Tidak bisa tersambung", error)
                    updateConnectionUi()
                }
            }
        }, "ProxyPidz-Target").apply { isDaemon = true }.start()
    }

    // galat yang terjadi SEBELUM lokasi diminta (login ditolak / diputus saat menyapa atau login) mendominasi:
    // masalahnya di akun provider, bukan stok lokasi
    // 0 = bukan masalah akun, 1 = login ditolak / diputus saat login (akun), 2 = diputus saat menyapa (jaringan dibatasi gateway)
    private fun acctProblem(): Int {
        var acct = 0; var greet = 0; var all = 0
        for ((k, v) in Relay.errHist) {
            all += v
            val r = k.substringAfter(": ").lowercase()
            if (r.contains("saat menyapa")) greet += v
            else if (r.contains("auth socks5 gagal") || r.contains("saat login") || r.contains("407")) acct += v
        }
        if (all < 10) return 0
        if (greet * 10 >= all * 7) return 2
        return if ((acct + greet) * 10 >= all * 7) 1 else 0
    }

    // galat yang tidak akan beres dengan mencoba IPv4 (akun/VIP/server) -> jangan ulang
    private fun stopAfter6(err: String): Boolean =
        err.contains("VIP", true) || err.contains("login", true) || err.contains("dikeluarkan", true) || err.contains("server", true) && !err.contains("Belum ada proxy")

    private fun connectFromInput() {
        expectIp = ""
        val raw = inputIp.text.toString().trim().ifEmpty { prefs.getString("last_input", "") ?: "" }
        if (raw.isEmpty()) {
            LToast.makeText(this, "Tempel IP proxy dulu", Toast.LENGTH_SHORT).show()
            showPage(1)
            return
        }
        val tip = extractTargetIp(raw)
        if (tip != null) {
            prefs.edit().putString("last_input", raw).apply()
            connectTarget(tip)
            return
        }
        lastMode = "manual"
        prefs.edit().putString("last_input", raw).putString("last_mode", "manual").apply()
        connectCore(raw)
    }

    // Alur: jabat tangan SOCKS5 -> langsung nyalakan VPN. Tidak ada mode cadangan lewat IP asli HP.
    private fun connectCore(raw: String) {
        if (isChecking) return
        val list = raw.lines().mapNotNull { ProxyConfig.parse(it) }.take(20)
        if (list.isEmpty()) {
            LToast.makeText(this, "Format IP tidak valid", Toast.LENGTH_SHORT).show()
            return
        }
        isChecking = true
        pinnedNotice = null
        ProxyVpnService.lastError = ""
        btnCheck.text = "Menyambungkan..."
        btnDi.text = "MENYAMBUNGKAN..."
        statusHeader.text = "Menguji ${list.size} proxy..."
        showPage(0)
        updateConnectionUi()

        Thread({
            var found: ProxyRow? = null
            var lastReason = ""
            for (cand in list) {
                val r = Relay.findWorking(cand)
                val good = r.cfg
                if (good != null) {
                    // Lokasi gateway (mis. pr.oxylabs.io) bukan lokasi IP keluar, jadi tidak ditampilkan.
                    // Lokasi asli diambil setelah tersambung lewat tunnel.
                    found = ProxyRow(good, null)
                    break
                } else {
                    lastReason = "${cand.host}: ${r.reason}"
                }
            }
            runOnUiThread {
                isChecking = false
                btnCheck.text = "Sambungkan"
                btnDi.text = "LOGIN & SAMBUNGKAN"
                val f = found
                if (f != null) {
                    selectedRow = f
                    statusHeader.text = "Status"
                    prepareAndStartVpn()
                } else {
                    statusHeader.text = "Status"
                    pinnedNotice = Pair("Proxy tidak bisa tersambung", lastReason)
                    updateConnectionUi()
                }
            }
        }, "ProxyPidz-Connect").apply { isDaemon = true }.start()
    }

    private fun onConnectClicked() {
        if (ProxyVpnService.running) {
            startService(Intent(this, ProxyVpnService::class.java).setAction(ProxyVpnService.ACTION_STOP))
            ui.postDelayed({ updateConnectionUi() }, 400)
            return
        }
        connectFromInput()
    }

    // Akurat+: IP keluar lewat proxy, ipify dan ip-api dicek bersamaan, jawaban pertama yang dipakai
    private fun fastExitIp(cfg: ProxyConfig, timeoutMs: Int): String? {
        val q = java.util.concurrent.LinkedBlockingQueue<String>()
        fun run(f: () -> String?) = Thread({ val r = try { f() } catch (_: Throwable) { null }; q.offer(r ?: "") }, "ProxyPidz-Exit").apply { isDaemon = true }.start()
        run { Relay.exitIpVia(cfg, timeoutMs) }
        run { Relay.exitGeoVia(cfg, timeoutMs)?.first }
        val end = System.currentTimeMillis() + timeoutMs + 500
        var got = 0
        while (got < 2) {
            val w = end - System.currentTimeMillis()
            if (w <= 0) break
            val r = q.poll(w, java.util.concurrent.TimeUnit.MILLISECONDS) ?: break
            got++
            if (r.isNotEmpty()) return r
        }
        return null
    }

    private fun prepareAndStartVpn() {
        val row = selectedRow ?: return
        pendingRow = row
        val prep = VpnService.prepare(this)
        if (prep != null) {
            startActivityForResult(prep, 100)
        } else {
            launchVpnService(row)
        }
    }

    private fun launchVpnService(row: ProxyRow) {
        val c = row.cfg
        val intent = Intent(this, ProxyVpnService::class.java)
            .putExtra("host", c.host)
            .putExtra("port", c.port)
            .putExtra("user", c.user)
            .putExtra("pass", c.pass)
            .putExtra("geo", row.geo?.formatBadge() ?: "")
            .putExtra("v6", row.v6)

        startService(intent)
        // kunci port lengket ini di server: tidak dibagikan ke orang lain selama dipakai (kalau dipakai ulang, IP-nya berganti)
        if (c.port in 10000..19999 && c.user.isNotEmpty()) {
            val token = prefs.getString("acc_token", "") ?: ""
            if (token.isNotEmpty()) Thread({
                try { Backend.post("/api/lease", JSONObject().put("user", c.user).put("port", c.port), token) } catch (_: Throwable) {}
            }, "ProxyPidz-Lease").apply { isDaemon = true }.start()
        }
        ui.postDelayed({ updateConnectionUi() }, 700)
        ui.postDelayed({ checkBackgroundLimits() }, 1500)
    }

    // Di data seluler banyak HP membatasi app yang berjalan di latar (penghemat data / baterai):
    // VPN tampak "Terhubung" tapi internet macet begitu pindah ke app lain. Beri tahu + tombol ke pengaturannya.
    private fun checkBackgroundLimits() {
        if (isFinishing) return
        val cm = getSystemService(android.net.ConnectivityManager::class.java) ?: return
        val pm = getSystemService(android.os.PowerManager::class.java)
        val dataLimited = try {
            cm.restrictBackgroundStatus == android.net.ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED
        } catch (_: Throwable) { false }
        val batteryLimited = try { pm != null && !pm.isIgnoringBatteryOptimizations(packageName) } catch (_: Throwable) { false }
        val now = System.currentTimeMillis()
        if (dataLimited) {
            LAlert(this)
                .setTitle("Penghemat data aktif")
                .setMessage("HP membatasi data seluler untuk Proxy Pidz saat berjalan di latar. Akibatnya koneksi terlihat tersambung tapi internet tidak jalan di data seluler.\n\nTekan \"Izinkan\", lalu nyalakan \"Data tidak dibatasi\" / \"Data latar belakang\" untuk Proxy Pidz.")
                .setPositiveButton("Izinkan") { _, _ ->
                    try {
                        startActivity(Intent(android.provider.Settings.ACTION_IGNORE_BACKGROUND_DATA_RESTRICTIONS_SETTINGS, android.net.Uri.parse("package:$packageName")))
                    } catch (_: Throwable) { openAppSettings() }
                }
                .setNegativeButton("Nanti", null)
                .show()
            return
        }
        if (batteryLimited && now - prefs.getLong("bat_ask", 0L) > 2 * 86400000L) {
            prefs.edit().putLong("bat_ask", now).apply()
            LAlert(this)
                .setTitle("Izinkan berjalan di latar")
                .setMessage("Supaya koneksi tidak terputus saat kamu membuka app lain (terutama di data seluler), izinkan Proxy Pidz berjalan tanpa penghemat baterai.\n\nDi beberapa HP (Infinix, Xiaomi, Oppo, Vivo) atur juga: Info aplikasi > Baterai > Tidak dibatasi, dan Data seluler > Data latar belakang: aktif.")
                .setPositiveButton("Izinkan") { _, _ ->
                    try {
                        startActivity(Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:$packageName")))
                    } catch (_: Throwable) { openAppSettings() }
                }
                .setNeutralButton("Info aplikasi") { _, _ -> openAppSettings() }
                .setNegativeButton("Nanti", null)
                .show()
        }
    }

    private fun openAppSettings() {
        try {
            startActivity(Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:$packageName")))
        } catch (_: Throwable) {}
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        super.onActivityResult(req, res, data)
        if (req == 4242) { if (res == RESULT_OK) data?.data?.let { sendChatPhoto(it) }; return }
        if (req == 4343) {
            if (res == RESULT_OK) data?.data?.let { uri ->
                try {
                    contentResolver.openInputStream(uri)?.use { ins ->
                        java.io.File(filesDir, "wallpaper.jpg").outputStream().use { ins.copyTo(it) }
                    }
                    prefs.edit().putBoolean("wp_on", true).putBoolean("reopen_setting", true).apply()
                    LToast.makeText(this, "Wallpaper dipasang", Toast.LENGTH_SHORT).show()
                    restartApp()
                } catch (_: Throwable) { LToast.makeText(this, "Gagal memasang wallpaper", Toast.LENGTH_SHORT).show() }
            }
            return
        }
        if (req == 100 && res == RESULT_OK) {
            (pendingRow ?: selectedRow)?.let { launchVpnService(it) }
        }
    }

    private fun updateConnectionUi() {
        val running = ProxyVpnService.running
        val err = ProxyVpnService.lastError

        chipMode.text = "Residential"
        if (running) {
            chipStatus.text = "Terhubung"
            chipStatus.setTextColor(colLime)
            setDot(chipStatus, colLime)
            btnConnect.on = true
            connectHint.text = "Ketuk untuk putus"
            val xIp = ProxyVpnService.exitIp
            // IP keluar ternyata beda dengan IP yang dipilih di Cari IP: beri tahu terus terang (sekali per koneksi)
            if (xIp.isNotEmpty() && expectIp.isNotEmpty() && xIp != expectIp && !ipWarned) {
                ipWarned = true
                pinnedNotice = Pair("IP berganti", "IP yang dipilih $expectIp, tapi provider memberi $xIp (" +
                    ProxyVpnService.exitGeo.ifEmpty { "-" } + "). Kalau lokasinya tidak cocok, putuskan lalu Hubungkan hasil lain.")
            }
            if (xIp.isNotEmpty()) {
                // IP keluar sebenarnya (hasil verifikasi lewat tunnel)
                tvIp.text = xIp
                tvLoc.text = ProxyVpnService.exitGeo.ifEmpty { ProxyVpnService.activeGeo.ifEmpty { "-" } }
            } else {
                tvIp.text = "Mengecek IP..."
                tvLoc.text = ProxyVpnService.activeGeo.ifEmpty { "-" }
            }
        } else {
            chipStatus.text = if (isChecking) "Menyambungkan" else "Tidak aktif"
            chipStatus.setTextColor(if (isChecking) colPrimary else colTextSecondary)
            setDot(chipStatus, if (isChecking) colPrimary else colTextMuted)
            btnConnect.on = false
            connectHint.text = if (isChecking) "Mohon tunggu..." else "Ketuk untuk menyambung"
            val sel = selectedRow
            if (sel != null) {
                tvIp.text = "-"
                tvLoc.text = sel.geo?.formatBadge() ?: "-"
            } else {
                tvIp.text = "-"
                tvLoc.text = "-"
            }
        }

        val notice = when {
            !running && err.isNotEmpty() -> Pair("Gagal menyalakan VPN", err)
            running && ProxyVpnService.exitFailed -> Pair(
                "Tersambung, cek IP belum berhasil",
                "Proxy menerima koneksi tapi cek IP keluar gagal. Coba buka situs; kalau tetap tidak bisa, putuskan lalu coba proxy lain (bisa mati / kuota habis)."
            )
            running && pinnedNotice?.first == "IP berganti" -> pinnedNotice
            !running && pinnedNotice != null -> pinnedNotice
            else -> null
        }
        if (notice != null) {
            noticeTitle.text = notice.first
            noticeText.text = notice.second + "\n(ketuk untuk menutup)"
            noticeCard.visibility = View.VISIBLE
        } else {
            noticeCard.visibility = View.GONE
        }
        updateTrafficAndTimer()
    }

    private fun fmtBytes(b: Long): String = when {
        b < 1024L -> "$b B"
        b < 1024L * 1024 -> "${b / 1024} KB"
        b < 1024L * 1024 * 1024 -> "%.1f MB".format(b / 1048576.0)
        else -> "%.2f GB".format(b / 1073741824.0)
    }

    private fun fmtRate(b: Long): String = fmtBytes(b) + "/s"

    private fun updateTrafficAndTimer() {
        val rx = Relay.rxBytes.get()
        val tx = Relay.txBytes.get()
        tvDown.text = fmtBytes(rx)
        tvUp.text = fmtBytes(tx)
        tvTotal.text = "total " + fmtBytes(rx + tx)
        if (!ProxyVpnService.running) {
            tvDuration.text = "00:00:00"
            tvDownRate.text = "0 B/s"
            tvUpRate.text = "0 B/s"
            spark.clear()
            lastRx = rx; lastTx = tx
            return
        }
        val dRx = (rx - lastRx).coerceAtLeast(0)
        val dTx = (tx - lastTx).coerceAtLeast(0)
        lastRx = rx; lastTx = tx
        tvDownRate.text = fmtRate(dRx)
        tvUpRate.text = fmtRate(dTx)
        spark.push((dRx + dTx).toFloat())
        val elapsedSec = (System.currentTimeMillis() - ProxyVpnService.connectedSinceMs).coerceAtLeast(0) / 1000
        tvDuration.text = "%02d:%02d:%02d".format(elapsedSec / 3600, (elapsedSec / 60) % 60, elapsedSec % 60)
    }
}


/** Baris yang otomatis pindah ke baris berikutnya kalau isinya tidak muat (untuk label-label kecil di kartu hasil). */
class FlowRow(ctx: android.content.Context, private val hGap: Int, private val vGap: Int) : android.view.ViewGroup(ctx) {
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val maxW = MeasureSpec.getSize(widthMeasureSpec) - paddingLeft - paddingRight
        val unbounded = MeasureSpec.getMode(widthMeasureSpec) == MeasureSpec.UNSPECIFIED
        var x = 0; var y = 0; var rowH = 0; var usedW = 0
        for (i in 0 until childCount) {
            val c = getChildAt(i)
            if (c.visibility == GONE) continue
            c.measure(MeasureSpec.makeMeasureSpec(if (unbounded) 0 else maxW, if (unbounded) MeasureSpec.UNSPECIFIED else MeasureSpec.AT_MOST), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED))
            if (!unbounded && x > 0 && x + c.measuredWidth > maxW) { x = 0; y += rowH + vGap; rowH = 0 }
            x += c.measuredWidth + hGap
            usedW = maxOf(usedW, x - hGap)
            rowH = maxOf(rowH, c.measuredHeight)
        }
        val w = if (unbounded) usedW + paddingLeft + paddingRight else MeasureSpec.getSize(widthMeasureSpec)
        setMeasuredDimension(w, y + rowH + paddingTop + paddingBottom)
    }
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        val maxW = r - l - paddingLeft - paddingRight
        var x = 0; var y = 0; var rowH = 0
        for (i in 0 until childCount) {
            val c = getChildAt(i)
            if (c.visibility == GONE) continue
            if (x > 0 && x + c.measuredWidth > maxW) { x = 0; y += rowH + vGap; rowH = 0 }
            c.layout(paddingLeft + x, paddingTop + y, paddingLeft + x + c.measuredWidth, paddingTop + y + c.measuredHeight)
            x += c.measuredWidth + hGap
            rowH = maxOf(rowH, c.measuredHeight)
        }
    }
}


