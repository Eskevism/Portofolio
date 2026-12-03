# Portofolio Interaktif & Blog Studi Kasus DKV

Website portofolio Desainer Komunikasi Visual (DKV) bergaya **playful, modern, ekspresif, dan interaktif** yang siap langsung di-deploy ke **Vercel**.

- **Halaman Beranda** (`index.html`): Hero interaktif, **Highlight Carousel** karya pilihan, Bento Grid playground, dan Profil & Kontak.
- **Halaman Semua Karya** (`works.html` / `/works`): Arsip lengkap seluruh karya & tulisan blog studi kasus dengan filter kategori dan pencarian.
- **Dashboard Admin Terpisah & Aman** (`admin.html` / `/admin` + `api/studio-auth.js`):
  - Halaman publik (`index.html` & `works.html`) **tidak memiliki tombol atau pintasan editor sama sekali**.
  - Halaman `/admin` **otomatis terkunci di server Vercel** jika `ADMIN_PASSWORD` belum diset.
  - Untuk membuka `/admin` secara online di Vercel dengan login password: buka Dashboard Vercel → Project → **Settings → Environment Variables** → tambahkan `ADMIN_PASSWORD` → Redeploy.
  - Saat dijalankan di komputer lokal (`localhost`), `/admin` dapat langsung dibuka untuk drag & drop foto dan mengedit cerita blog.

## Cara Kustomisasi & Publish ala Blogspot

1. Buka `/admin` (secara lokal di `http://localhost:8000/admin.html`, atau di Vercel setelah mengisi `ADMIN_PASSWORD`).
2. Di tab **Karya & Blog**:
   - Klik **+ Karya** untuk membuat proyek/cerita baru, atau seret `⋮⋮` untuk mengubah urutan karya.
   - Centang **★ Tampilkan di Carousel Highlight Halaman Depan** jika ingin karya tampil di halaman depan; jika tidak dicentang, karya hanya tampil di halaman **Semua Karya**.
   - **Drag & drop foto** langsung ke kotak Cover atau ke area multi-foto untuk otomatis menambahkan foto ke artikel blog.
   - Tambahkan **+ Subjudul**, **+ Paragraf**, **+ Foto**, atau **+ Kutipan**, lalu seret `⋮⋮` untuk menyusun urutannya.
3. Untuk mempublikasikan perubahan ke semua pengunjung di Vercel: klik **⬇ Export data.js (Siap Deploy)**, timpa file `scripts/data.js`, lalu `git push` ke GitHub.

## Menjalankan Lokal & Deploy ke Vercel

```bash
python -m http.server 8000
```
Untuk deploy ke Vercel: push repo ke GitHub → di Vercel klik **Add New Project** → **Framework Preset: Other** → **Deploy**.
