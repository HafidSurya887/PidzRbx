# Server Proxy Pidz (Vercel + Turso)

1. Turso (turso.tech, daftar gratis): buat database `proxypidz`. Ambil dua nilai:
   - Database URL (diawali `libsql://`)
   - Auth token (buat token baru di halaman database)
2. Taruh folder `server-vercel` ini di repo GitHub (sudah ada di zip).
3. Vercel (vercel.com) > Add New > Project > pilih repo `Proxy-Pidz`.
   - Root Directory: `server-vercel`
   - Framework Preset: Other
4. Sebelum Deploy, isi Environment Variables:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `ADMIN_PASSWORD` (panjang dan acak)
   - opsional: `CONTACT_TEXT` (mis. "Bayar via WA 08xx"), `APK_URL`
5. Deploy. Alamat `https://nama-project.vercel.app` adalah webnya: `/` daftar, `/admin` panel admin.
6. Di panel admin tambah proxy (host `gw.dataimpulse.com`, port `824`, login/password DataImpulse). Tambah juga datacenter sebagai cadangan.
7. Isi `SERVER_URL` di `ProxyApp/.../Backend.kt` dengan alamat Vercel, lalu build APK.
Tabel database dibuat otomatis saat pertama diakses.

## Web penjualan
Opsional (Vercel > Settings > Environment Variables):
- `PRICE_12H`, `PRICE_1D`, `PRICE_7D`, `PRICE_30D` : harga paket dalam Rupiah (bawaan 15000 / 5000 / 25000 / 75000)
- `WA_NUMBER` : nomor WhatsApp admin, format 628xxx (memunculkan tombol Konfirmasi via WhatsApp)
- `PAY_TEXT` : teks instruksi pembayaran di halaman pesanan
- `APK_URL`, `CONTACT_TEXT` : link unduh aplikasi dan teks footer
Pesanan masuk muncul di panel admin; tekan "Sudah bayar" untuk menambah masa aktif otomatis.

## OTP email (Gmail)
Daftar, masuk web, dan reset password memakai kode OTP lewat email. Atur di Vercel:
- `GMAIL_USER` : alamat Gmail pengirim
- `GMAIL_APP_PASSWORD` : App Password Gmail (16 huruf). Buat di myaccount.google.com/apppasswords (butuh verifikasi 2 langkah aktif).
Akun lama yang belum punya email: admin isi lewat Admin > User > Lainnya > Set email.

## Masuk / daftar dengan Google
Tombol "Lanjutkan dengan Google" muncul di halaman Masuk, Daftar, dan Akun kalau `GOOGLE_CLIENT_ID` diisi. Pembeli baru tinggal buat username + password (tanpa kode OTP).
1. Buka console.cloud.google.com > APIs & Services > Credentials > Create credentials > OAuth client ID (buat OAuth consent screen dulu kalau diminta; tipe External, isi nama aplikasi + email).
2. Application type: **Web application**.
3. Authorized JavaScript origins: `https://alamat-web-kamu` (mis. `https://proxy-pidzz.vercel.app`).
4. Authorized redirect URIs: `https://alamat-web-kamu/google` (harus persis sama).
5. Salin Client ID (`....apps.googleusercontent.com`) ke Vercel: `GOOGLE_CLIENT_ID`, lalu Redeploy.
Punya beberapa domain? Tambahkan origin + redirect URI untuk tiap domain.

## Bonus
Admin > tab Bonus: isi jumlah (hari/jam), batas klaim, lalu pilih penerima (user tertentu, beli hari ini, beli kemarin, beli pada tanggal, semua VIP aktif, semua user). Pembeli menekan Klaim di halaman akun web atau di aplikasi (7.61 ke atas).

## Update aplikasi (unggah APK langsung)
Admin > Pengaturan > Update aplikasi > **Unggah APK baru**: pilih file ProxyPidz.apk (hasil ekstrak artifact GitHub, bukan zip-nya).
Nama versi dan kode versi terbaca otomatis dari APK dan harus lebih besar dari versi aktif. Tunggu 100%, lalu tekan **Lanjut update**.
APK disimpan di database Turso (dipotong 1 MB). App 7.63+ mengunduh per potongan lalu memasang langsung; app lama dan browser memakai link /apk/.../ProxyPidz-x.apk.
Cara lama (link MediaFire / Google Drive) masih ada di bagian "Atau pakai link".

## Bayar QRIS otomatis (kasir: app Pantau Notif)
Pembeli bayar lewat QRIS dan masa aktif bertambah sendiri, tanpa kirim bukti ke WA. Uang masuk dideteksi app Pantau Notif di HP kasir (notif DANA).
1. Vercel > Settings > Environment Variables, lalu Redeploy:
   - `QRIS_STATIC` : kode QRIS statis milikmu (teks diawali `000201`, dari gambar QRIS DANA Bisnis)
   - `WEBHOOK_SECRET` : kunci rahasia acak (sama persis dengan di app)
2. App Pantau Notif > Pantau > aturan "Pembayaran DANA":
   - Webhook URL: `https://proxy-pidzz.vercel.app/api/payment/webhook`
   - Kunci rahasia: isi sama dengan `WEBHOOK_SECRET`
Alur: Buat pesanan > `/bayar/<no>` (QRIS bernominal unik) > uang masuk DANA > app mengirim ke `/api/payment/webhook` > pesanan lunas + masa aktif bertambah > pembeli kembali ke /akun.
HP kasir membaca `/api/pending` untuk menyalakan layar saat ada yang membuka halaman bayar. Batas waktu bayar (bawaan 30 menit) dan kode unik (bawaan 1-99) diatur dari tab Atur di app.
Admin > Pesanan menampilkan "Uang masuk (QRIS)": transfer yang nominalnya tidak cocok tetap tercatat, konfirmasi manual dengan "Sudah bayar".
Kalau env kosong atau QRIS salah, web otomatis memakai cara lama (WA + tombol "Sudah bayar").

## Akun tambahan (pembeli pesan akun baru dengan username + password sendiri)
Di /akun > "Beli / perpanjang" > Untuk akun: pilih "Akun ini", salah satu akun tambahan, atau "+ Akun baru".
- "+ Akun baru": pembeli menulis username & password sendiri. Akun langsung dibuat (belum aktif), masa aktif masuk ke akun itu setelah pesanan lunas (QRIS otomatis atau tombol "Sudah bayar" di admin).
- Kartu "Akun tambahan" di /akun: status, tombol Perpanjang, dan Ganti password (HP yang memakai akun itu harus login ulang).
- Maksimal 20 akun tambahan per pembeli. Akun tambahan hanya untuk login aplikasi; urusan web (bayar, chat) lewat akun pemiliknya.
- Admin: pesanan ditandai "akun tambahan · dibeli <pemilik>", user ditandai "akun tambahan milik <pemilik>".
- Database otomatis ditambah kolom users.owner_id dan orders.for_uid (schema v11) saat pertama dibuka.

## Pembayaran macet
Halaman bayar dan kotak pesanan di /akun punya bagian "Pembayaran macet?" dengan tombol Chat admin dan WhatsApp admin (isi WA_NUMBER). Pesan sudah terisi nomor pesanan, akun, dan nominal. Di halaman bayar, kotak ini menyala kuning setelah 2 menit menunggu atau saat waktu bayar habis.

## Promo / diskon / bonus masa aktif
Admin > tab **Promo**:
- Centang "Promo aktif", isi nama promo (tampil ke pembeli), waktu mulai/selesai (WIB, boleh kosong).
- "Diskon semua paket (%)" dan/atau "Bonus semua paket" (angka + jam/hari).
- Per paket (opsional): harga promo (Rp) dan bonus sendiri; mengalahkan isian "semua paket".
- Kolom "Jadinya" menunjukkan harga & bonus yang tersimpan.
Harga promo dipakai di beranda (harga coret + label Hemat/Bonus), form daftar, akun, dan semua pesanan baru. Bonus dicatat di pesanan (orders.bonus_ms, schema v12) dan ditambahkan ke masa aktif saat lunas. Pesanan yang sudah dibuat tidak berubah walau promo diubah atau dimatikan.
