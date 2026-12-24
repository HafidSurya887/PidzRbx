package com.proxyapp

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import java.security.MessageDigest

/**
 * Anti-tiru: aplikasi memeriksa sidik jari sertifikat penandatangannya sendiri.
 * APK yang di-crack / di-ubah harus ditandatangani ulang dengan kunci lain
 * (pembajak tidak punya keystore asli), jadi sidik jarinya pasti berbeda -> ditolak.
 */
object AppGuard {
    // SHA-256 sertifikat penandatangan resmi (keystore pidz). Jangan diubah.
    private val OFFICIAL = listOf(
        "3939f26af33292ab2f9d2da0fbfc3721a3cc3abb6889526d9730cc78d624c378"
    )

    /** SHA-256 sertifikat penandatangan APK ini (hex), atau "" kalau gagal baca. Dikirim ke server untuk verifikasi. */
    fun sigHash(ctx: Context): String {
        return try {
            val pm = ctx.packageManager
            val sigs: Array<android.content.pm.Signature>? =
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    val si = pm.getPackageInfo(ctx.packageName, PackageManager.GET_SIGNING_CERTIFICATES).signingInfo
                    if (si == null) null else if (si.hasMultipleSigners()) si.apkContentsSigners else si.signingCertificateHistory
                } else {
                    @Suppress("DEPRECATION")
                    pm.getPackageInfo(ctx.packageName, PackageManager.GET_SIGNATURES).signatures
                }
            val s = sigs?.firstOrNull() ?: return ""
            MessageDigest.getInstance("SHA-256").digest(s.toByteArray()).joinToString("") { b -> "%02x".format(b) }
        } catch (_: Throwable) { "" }
    }

    fun isOfficial(ctx: Context): Boolean {
        return try {
            val pm = ctx.packageManager
            val sigs: Array<android.content.pm.Signature>? =
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    val pi = pm.getPackageInfo(ctx.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
                    val si = pi.signingInfo
                    if (si == null) null
                    else if (si.hasMultipleSigners()) si.apkContentsSigners else si.signingCertificateHistory
                } else {
                    @Suppress("DEPRECATION")
                    pm.getPackageInfo(ctx.packageName, PackageManager.GET_SIGNATURES).signatures
                }
            if (sigs == null || sigs.isEmpty()) return true // gagal baca: jangan kunci user asli
            val md = MessageDigest.getInstance("SHA-256")
            sigs.any { s ->
                val hex = md.digest(s.toByteArray()).joinToString("") { b -> "%02x".format(b) }
                OFFICIAL.contains(hex)
            }
        } catch (_: Throwable) {
            true // kalau pengecekan error (kuirk OEM), jangan kunci user asli
        }
    }
}
