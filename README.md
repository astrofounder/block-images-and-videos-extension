# Image & Video Blocker Extension

Ekstensi Chromium untuk memblokir gambar dan video di halaman web.

## Fitur

- Blokir gambar di semua halaman web (aktif secara default)
- Blokir video di semua halaman web (aktif secara default)
- Whitelist domain untuk tidak memblokir konten
- Antarmuka pengguna yang sederhana dan mudah digunakan

## Instalasi

1. Unduh atau clone repositori ini
2. Buka browser Chromium/Chrome
3. Buka halaman ekstensi dengan mengetik `chrome://extensions` di address bar
4. Aktifkan "Developer mode" di pojok kanan atas
5. Klik "Load unpacked" dan pilih folder ekstensi ini
6. Ekstensi akan muncul di daftar ekstensi dan ikon akan muncul di toolbar

## Penggunaan

Ekstensi ini akan langsung memblokir gambar dan video saat diinstal. Untuk mengatur pengaturan:

1. Klik ikon ekstensi di toolbar browser
2. Nonaktifkan pemblokiran gambar dengan toggle "Block Images" (jika diperlukan)
3. Nonaktifkan pemblokiran video dengan toggle "Block Videos" (jika diperlukan)
4. Tambahkan domain ke whitelist dengan memasukkan nama domain dan klik "Add"
5. Klik "Refresh Current Page" untuk menerapkan perubahan pada halaman yang sedang dibuka

## Struktur File

- `manifest.json` - Konfigurasi ekstensi
- `popup.html` - Antarmuka pengguna popup
- `popup.css` - Styling untuk popup
- `popup.js` - Logika untuk antarmuka pengguna
- `content.js` - Script untuk memblokir konten di halaman web
- `background.js` - Script background untuk mengatur pengaturan ekstensi
- `icons/` - Folder untuk ikon ekstensi

## Kompatibilitas

Ekstensi ini kompatibel dengan:
- Google Chrome
- Microsoft Edge
- Opera
- Browser berbasis Chromium lainnya

## Versi

1.0 - Versi awal dengan fitur pemblokiran gambar dan video