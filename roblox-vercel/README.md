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
- "datpol", "datver", "datpen" = **label manual** (tag teks) yang diset di admin.
- Yang otomatis diambil lewat API publik Roblox: avatar, display name, user ID,
  verified badge, tanggal akun dibuat, game favorit, dan jumlah badge per game.

## Cara menambah akun
- Tambah **by username** — satu username per baris untuk menambah banyak sekaligus.
- Aplikasi ini **hanya menyimpan dan menampilkan data profil publik Roblox**.
  Tidak ada penyimpanan, tampilan, atau penyalinan password maupun IP.
- Halaman depan menyediakan tombol salin USN, User ID, dan link profil. Urutan baris dan tombol salin diatur di halaman admin.
- Klik "Detail akun" untuk melihat daftar game dimainkan (dari badge) + game favorit,
  semuanya bersumber dari API resmi Roblox.


