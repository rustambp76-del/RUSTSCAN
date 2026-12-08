RUSTSCAN AI SUPER - FIX EDITOR V1.3
HAK CIPTA RUSTAM, S.E.

Tujuan:
- Memasang event kamera/galeri sebelum menunggu IndexedDB.
- Memperkuat inisialisasi Crop Editor.
- Menggunakan kembali elemen editor jika sudah ada.
- Memaksa editor tampil dengan inline style sebagai fallback CSS.
- Menambahkan log diagnostik di console.

CARA PASANG:
1. Cadangkan repository GitHub terlebih dahulu.
2. Upload dan timpa app.js, scanner.js, dan scanner.css di root repository.
3. Commit changes.
4. Pastikan index.html memanggil file dengan urutan:
   <script src="scanner.js?v=1.3"></script>
   <script src="pdf.js"></script>
   <script src="app.js?v=1.3"></script>
5. Buka situs di tab Samaran/Incognito lalu uji kamera dan galeri.

CATATAN:
- Jangan menghapus database atau dokumen yang tersimpan.
- V1.3 memperbaiki pemanggilan dan tampilan editor; deteksi sudut otomatis (Auto Crop) belum ditambahkan.
- Jika editor masih tidak muncul, kirim screenshot pesan kesalahan atau console log.
