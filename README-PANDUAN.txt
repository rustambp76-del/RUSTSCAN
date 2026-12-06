RUSTSCAN AI SUPER - FIX EDITOR V1.2
HAK CIPTA RUSTAM, S.E.

Mengapa patch ini dibuat:
Versi sebelumnya memasang event listener penangkap (capture) pada input kamera/galeri.
Jika alur event tidak berjalan seperti yang diharapkan, editor tidak terbuka. V1.2
menggunakan satu alur langsung: app.js menerima file foto lalu memanggil
window.RustScanOpenEditor(file) dari scanner.js.

CARA PASANG:
1. Cadangkan/unduh repository GitHub terlebih dahulu.
2. Ekstrak ZIP ini.
3. Upload dan timpa scanner.js serta app.js pada root repository.
4. Upload scanner.css sebagai file baru (atau timpa jika sudah ada).
5. Commit changes.
6. Tunggu GitHub Pages memperbarui situs.
7. Di HP, tutup tab situs lalu buka lagi. Jika perlu bersihkan cache situs atau lakukan refresh.

PENTING:
index.html tetap menggunakan urutan:
<script src="scanner.js"></script>
<script src="pdf.js"></script>
<script src="app.js"></script>
Jangan menambahkan pemanggilan scanner.js kedua kali.

UJI:
- Tekan MULAI SCAN, ambil foto.
- Editor harus muncul.
- Geser empat titik, pilih filter, lalu POTONG & SIMPAN.
- Hasil masuk ke Dokumen Saya.

Jika editor tetap tidak muncul, kirim screenshot pesan yang muncul atau console error.
Patch ini tidak mengubah index.html dan tidak menghapus database lokal.
