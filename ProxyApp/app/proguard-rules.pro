# ============================================================
#  Proxy Pidz - aturan R8 / ProGuard (penyamaran kode)
#  Semua nama kelas/fungsi/variabel diacak & kode tak terpakai dibuang.
#  Hanya yang WAJIB tetap bernama asli yang di-keep di bawah ini.
# ============================================================

# --- JNI: native hev-socks5-tunnel memanggil Java lewat nama PERSIS.
#     Kalau diacak, simbol JNI tidak cocok -> VPN gagal start. Jadi dikunci. ---
-keep class hev.htproxy.** { *; }
-keepclasseswithmembernames,includedescriptorclasses class * {
    native <methods>;
}

# --- Enum tetap punya values()/valueOf() ---
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# --- Parcelable (jaga-jaga kalau nanti dipakai) ---
-keepnames class * implements android.os.Parcelable {
    public static final ** CREATOR;
}

# Komponen Android yang dirujuk Manifest (App, MainActivity, ProxyVpnService)
# otomatis dipertahankan namanya oleh R8; isi/anggota privat tetap diacak.

# Buang panggilan log debug supaya makin bersih & sulit dibaca.
-assumenosideeffects class android.util.Log {
    public static *** d(...);
    public static *** v(...);
    public static *** i(...);
}

# Jangan simpan nomor baris / nama file sumber (biar stack trace tak membocorkan struktur).
-dontwarn **

# Perkuat: ratakan semua kelas ke satu paket pendek + izinkan ubah akses (makin sulit dibaca)
-repackageclasses ''
-allowaccessmodification
# Jaga kelas anti-tiru (dipakai lewat nama saat start)
-keep class com.proxyapp.AppGuard { *; }
