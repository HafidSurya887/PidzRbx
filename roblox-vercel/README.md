# Cek Avatar Roblox — versi Vercel

Web untuk menampilkan daftar akun Roblox (avatar + username + label) yang
ditambahkan lewat halaman admin. Data publik diambil dari API resmi Roblox.

## Cara deploy ke Vercel

1. **Upload project ini ke GitHub** (buat repo baru, masukkan semua file ini).
2. Buka https://vercel.com → **Add New → Project** → import repo tadi → **Deploy**.
3. **Buat database (Upstash Redis):**
   - Di dashboard project → tab **Storage** → **Create Database** → pilih **Upstash** → buat (free tier).
   - Klik **Connect** ke project ini. Env var REST URL & token otomatis masuk.
4. **Set password admin:**
   - Project → **Settings → Environment Variables** → tambah:
     - Name: `ADMIN_PASS`   Value: (password pilihanmu)
5. **Redeploy** (tab Deployments → ... → Redeploy) supaya env var kepakai.

Selesai. Buka:
- `/`           → halaman depan (daftar akun)
- `/admin.html` → login admin, tambah/hapus akun

## Catatan
- "verif mail", "datpol", "datver" = **label manual** yang diset di admin,
  karena status email terverifikasi TIDAK bisa dibaca dari username publik.
- Yang otomatis terdeteksi dari username: avatar, display name, user ID, badge verified.


## Format stok akun
- Tambah satu akun atau banyak akun dengan format `USN:PW:IP` (satu akun per baris).
- Urutan informasi dan tombol salin dapat diatur di halaman admin.
- Endpoint publik `/api/accounts` hanya mengirim data profil publik dan tidak mengirim password atau IP. Admin yang sudah lolos autentikasi dapat memuat data internal melalui header `x-admin`.
- Halaman publik tidak menampilkan password atau IP. Halaman profil menandai informasi yang belum tersedia, bukan mengisi data perkiraan. Status password dan DATPOL/DATVER tidak diverifikasi oleh pemeriksaan username publik.

