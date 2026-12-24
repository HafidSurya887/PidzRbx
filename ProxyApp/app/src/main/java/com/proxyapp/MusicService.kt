package com.proxyapp

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Pemutar musik latar. Lagu disediakan admin lewat server (daftar URL audio) — aplikasi hanya memutar.
 * Jalan sebagai foreground service supaya musik tetap main saat pindah ke aplikasi/game lain.
 */
class MusicService : Service() {

    data class Track(val title: String, val artist: String, val url: String)

    companion object {
        private const val CH = "proxypidz_music"
        private const val NID = 42
        const val A_TOGGLE = "com.proxyapp.music.TOGGLE"
        const val A_NEXT = "com.proxyapp.music.NEXT"
        const val A_PREV = "com.proxyapp.music.PREV"
        const val A_STOP = "com.proxyapp.music.STOP"
        const val A_PLAY = "com.proxyapp.music.PLAY"   // extra "i" = indeks lagu
        const val A_SEEK = "com.proxyapp.music.SEEK"   // extra "ms" = posisi tujuan

        @Volatile var running = false
        @Volatile var playing = false
        @Volatile var title = ""
        @Volatile var artist = ""
        @Volatile var index = -1
        @Volatile var tracks: List<Track> = emptyList()
        @Volatile var loading = false   // sedang memuat/buffering
        @Volatile var errMsg = ""       // pesan kalau gagal putar (ditampilkan UI sekali)
        @Volatile var posMs = 0     // posisi pemutaran sekarang (milidetik)
        @Volatile var durMs = 0     // durasi lagu (milidetik)
        // dipanggil tiap status berubah (ganti lagu, play/pause) -> UI gambar ulang
        @Volatile var onChange: (() -> Unit)? = null
        // dipanggil ~2x/detik untuk update bar & waktu saja (ringan, tanpa gambar ulang)
        @Volatile var onTick: (() -> Unit)? = null

        private fun fire(ctx: Context, action: String, i: Int = -1) {
            val it = Intent(ctx, MusicService::class.java).setAction(action)
            if (i >= 0) it.putExtra("i", i)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(it)
                else ctx.startService(it)
            } catch (_: Throwable) {}
        }

        fun playIndex(ctx: Context, i: Int) = fire(ctx, A_PLAY, i)
        fun seek(ctx: Context, ms: Int) {
            val it = Intent(ctx, MusicService::class.java).setAction(A_SEEK).putExtra("ms", ms)
            try { if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(it) else ctx.startService(it) } catch (_: Throwable) {}
        }
        fun toggle(ctx: Context) = fire(ctx, A_TOGGLE)
        fun next(ctx: Context) = fire(ctx, A_NEXT)
        fun prev(ctx: Context) = fire(ctx, A_PREV)
        fun stop(ctx: Context) = fire(ctx, A_STOP)
    }

    private var mp: MediaPlayer? = null
    private var fails = 0
    private val tick = Handler(Looper.getMainLooper())
    private var prepGen = 0
    private val tickRun = object : Runnable {
        override fun run() {
            val p = mp
            if (p != null) {
                try { posMs = p.currentPosition; if (p.duration > 0) durMs = p.duration } catch (_: Throwable) {}
                try { onTick?.invoke() } catch (_: Throwable) {}
            }
            if (running) tick.postDelayed(this, 500)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        running = true
        tick.postDelayed(tickRun, 500)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            A_PLAY -> start(intent.getIntExtra("i", 0))
            A_SEEK -> { val ms = intent.getIntExtra("ms", 0); try { mp?.seekTo(ms); posMs = ms } catch (_: Throwable) {}; notifyUi() }
            A_TOGGLE -> toggle()
            A_NEXT -> skip(1)
            A_PREV -> skip(-1)
            A_STOP -> { stopSelf(); return START_NOT_STICKY }
            else -> if (index < 0) start(0)
        }
        return START_STICKY
    }

    private fun start(i: Int) {
        val list = tracks
        if (list.isEmpty()) { stopSelf(); return }
        index = ((i % list.size) + list.size) % list.size
        val t = list[index]
        title = t.title; artist = t.artist; posMs = 0; durMs = 0; loading = true; errMsg = ""
        try { mp?.release() } catch (_: Throwable) {}
        mp = null
        val gen = ++prepGen
        pushNote(); notifyUi()
        // Unduh lagu dulu ke cache lalu putar dari file lokal. Jauh lebih andal daripada streaming
        // langsung dari server (serverless kadang macet/timeout, bikin lagu "gagal diputar").
        Thread({
            val local = try { ensureCached(t.url) } catch (_: Throwable) { null }
            if (gen != prepGen || !running) return@Thread
            tick.post {
                if (gen != prepGen || !running) return@post
                if (local == null) { onTrackError(); return@post }
                playLocal(local, gen)
            }
        }, "ProxyPidz-Dl").apply { isDaemon = true }.start()
        // cadangan: kalau 30 dtk belum mulai (unduhan lama/gagal), lewati
        tick.postDelayed({ if (gen == prepGen && running && loading) onTrackError() }, 30_000)
    }

    private fun ensureCached(url: String): File {
        val key = Integer.toHexString(url.hashCode())
        val f = File(cacheDir, "mus_$key.dat")
        if (f.exists() && f.length() > 0) return f
        val tmp = File(cacheDir, "mus_$key.tmp")
        val c = (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 15000; readTimeout = 25000; instanceFollowRedirects = true
        }
        try {
            if (c.responseCode !in 200..299) throw java.io.IOException("http " + c.responseCode)
            c.inputStream.use { ins -> tmp.outputStream().use { out -> ins.copyTo(out) } }
        } finally { c.disconnect() }
        if (tmp.length() <= 0) { tmp.delete(); throw java.io.IOException("kosong") }
        if (!tmp.renameTo(f)) { tmp.copyTo(f, overwrite = true); tmp.delete() }
        return f
    }

    private fun playLocal(file: File, gen: Int) {
        try {
            mp?.release()
            mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                setDataSource(file.absolutePath)
                setOnPreparedListener { if (gen != prepGen) { return@setOnPreparedListener }; fails = 0; loading = false; durMs = if (it.duration > 0) it.duration else 0; posMs = 0; it.start(); playing = true; pushNote(); notifyUi() }
                setOnCompletionListener { skip(1) }
                setOnErrorListener { _, what, extra -> onTrackError("kode $what/$extra"); true }
                prepareAsync()
            }
            pushNote(); notifyUi()
        } catch (_: Throwable) { onTrackError() }
    }

    private fun toggle() {
        val p = mp
        if (p == null) { start(if (index < 0) 0 else index); return }
        try {
            if (p.isPlaying) { p.pause(); playing = false } else { p.start(); playing = true }
            pushNote(); notifyUi()
        } catch (_: Throwable) {
            // MediaPlayer di state tidak valid (mis. error sebelumnya): mulai ulang lagu sekarang
            start(if (index < 0) 0 else index)
        }
    }

    private fun skip(d: Int) {
        val list = tracks
        if (list.isEmpty()) { stopSelf(); return }
        start(index + d)
    }

    private var retriedSame = false
    private fun onTrackError(reason: String = "") {
        loading = false
        // coba ulang lagu yang SAMA sekali dulu (server cold-start / blip jaringan), baru pindah lagu
        if (!retriedSame) { retriedSame = true; tick.postDelayed({ if (running) start(index) }, 1200); return }
        retriedSame = false
        fails++
        if (fails > tracks.size) {
            fails = 0; playing = false
            errMsg = "Lagu gagal diputar" + (if (reason.isNotEmpty()) " ($reason)" else "") + ". Pastikan server sudah di-deploy ulang & file lagunya valid."
            notifyUi(); stopSelf(); return
        }
        skip(1)
    }

    private fun notifyUi() { try { onChange?.invoke() } catch (_: Throwable) {} }

    private fun act(action: String, icon: Int, label: String): Notification.Action {
        val pi = PendingIntent.getService(
            this, action.hashCode(), Intent(this, MusicService::class.java).setAction(action),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        return Notification.Action.Builder(icon, label, pi).build()
    }

    private fun pushNote() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getSystemService(NotificationManager::class.java).createNotificationChannel(
                    NotificationChannel(CH, "Musik", NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false) }
                )
            }
            val open = PendingIntent.getActivity(
                this, 7, Intent(this, MainActivity::class.java),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            val b = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(this, CH) else Notification.Builder(this)
            b.setContentTitle(title.ifEmpty { "Musik" })
                .setContentText(artist.ifEmpty { "Proxy Pidz" })
                .setSmallIcon(R.drawable.ic_note)
                .setContentIntent(open)
                .setOngoing(playing)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(act(A_PREV, android.R.drawable.ic_media_previous, "Sebelumnya"))
                .addAction(
                    if (playing) act(A_TOGGLE, android.R.drawable.ic_media_pause, "Jeda")
                    else act(A_TOGGLE, android.R.drawable.ic_media_play, "Putar")
                )
                .addAction(act(A_NEXT, android.R.drawable.ic_media_next, "Berikutnya"))
                .addAction(act(A_STOP, android.R.drawable.ic_menu_close_clear_cancel, "Tutup"))
            val n = b.build()
            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
            } else {
                startForeground(NID, n)
            }
        } catch (_: Throwable) {}
    }

    override fun onDestroy() {
        running = false; playing = false; loading = false
        tick.removeCallbacks(tickRun)
        try { mp?.release() } catch (_: Throwable) {}
        mp = null
        notifyUi()
        super.onDestroy()
    }
}
