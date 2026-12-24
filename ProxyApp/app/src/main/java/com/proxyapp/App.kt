package com.proxyapp

import android.app.Application
import java.io.File

class App : Application() {
    companion object {
        const val CRASH_FILE = "last_crash.txt"
    }

    override fun onCreate() {
        super.onCreate()
        val old = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e ->
            try {
                val sw = java.io.StringWriter()
                e.printStackTrace(java.io.PrintWriter(sw))
                File(filesDir, CRASH_FILE).writeText("Thread: ${t.name}\n$sw")
            } catch (_: Throwable) {}
            old?.uncaughtException(t, e)
        }
    }
}
