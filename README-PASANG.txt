RUSTSCAN AI SUPER - ICON PACK
HAK CIPTA RUSTAM, S.E.

Isi:
- icons/: master icon 1024 dan 512 px
- android/: launcher PNG berbagai ukuran
- web/: icon PWA, Apple touch icon, favicon PNG dan ICO

Pemasangan GitHub:
1. Buat folder assets pada repository jika belum ada.
2. Upload isi folder web ke assets/.
3. Tambahkan di <head> index.html:
<link rel="icon" href="assets/favicon.ico">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
4. Pastikan manifest.json memuat:
{
 "name":"RUSTSCAN AI SUPER",
 "short_name":"RUSTSCAN",
 "start_url":"./",
 "display":"standalone",
 "background_color":"#f1f5f9",
 "theme_color":"#102b50",
 "icons":[
  {"src":"assets/icon-192.png","sizes":"192x192","type":"image/png"},
  {"src":"assets/icon-512.png","sizes":"512x512","type":"image/png"}
 ]
}

Catatan: ikon Android PNG ini adalah launcher standar. Adaptive icon Android
membutuhkan foreground/background terpisah dan akan kita siapkan saat proyek APK dibuat.
