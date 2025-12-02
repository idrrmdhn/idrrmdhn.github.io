# SUSHISHUKA Web (Demo)

> Demo sederhana SushiShuka menggunakan Tailwind CSS CDN dan vanilla JavaScript.

## Cara pakai

- Buka `index.html` di browser (cukup klik dua kali file atau gunakan Live Server di VS Code).
- Untuk pengalaman terbaik (memuat gambar dan behaviour), jalankan server statis lokal:

Menjalankan server cepat (PowerShell):

```powershell
python -m http.server 8000
# lalu buka http://localhost:8000
```

Atau gunakan extension *Live Server* di VS Code dan buka folder proyek.

Semua logika ada di `src/app.js` dan markup di `index.html`.

Tailwind disertakan via CDN untuk prototyping cepat. Untuk produksi, migrasikan ke build Tailwind (CLI/postcss) agar file CSS lebih kecil dan konfigurasi kustom dapat diterapkan.

## Kustomisasi

- Tambah/ubah daftar produk di `src/app.js` (konstanta `PRODUCTS`).
- Ganti gambar produk dengan URL internal atau assets lokal jika ingin offline.
- Untuk integrasi backend: kirim payload pesanan dari fungsi `checkout()` ke API endpoint.

## Catatan

- Ini demo UI yang bertujuan memudahkan prototyping. Tidak ada validasi pembayaran atau integrasi backend.
