# Cek Avatar Roblox — versi Vercel

Web untuk menampilkan daftar akun Roblox (avatar + username + label) yang
ditambahkan lewat halaman admin. Data publik diambil dari API resmi Roblox.

## Cara deploy ke Vercel

1. **Upload project ini ke GitHub** (buat repo baru, masukkan semua file ini).
2. Buka https://vercel.com → **Add New → Project** → import repo tadi → **Deploy**.
3. **Buat database (Vercel KV):**
   - Di dashboard project → tab **Storage** → **Create Database** → pilih **KV** (Upstash Redis) → **Create**.
   - Klik **Connect** ke project ini. Env var (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) otomatis masuk.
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

