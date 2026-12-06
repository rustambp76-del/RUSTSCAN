const DB_NAME = "RUSTSCAN_DB";
const STORE_NAME = "documents";
let db;

document.addEventListener("DOMContentLoaded", async () => {
  try {
    db = await openDatabase();
    await refreshDocuments();
  } catch (error) {
    console.error(error);
    document.getElementById("documentCount").textContent = "Penyimpanan tidak dapat dibuka.";
  }
  document.getElementById("cameraInput").addEventListener("change", handleImageSelection);
  document.getElementById("galleryInput").addEventListener("change", handleImageSelection);
});

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = event => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function openScanner() { document.getElementById("cameraInput").click(); }
function openGallery() { document.getElementById("galleryInput").click(); }

async function handleImageSelection(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  event.target.value = "";
  if (!file.type.startsWith("image/")) {
    alert("File foto tidak dikenali sebagai gambar. Silakan coba lagi."); return;
  }
  if (typeof window.RustScanOpenEditor !== "function") {
    alert("Editor scanner belum termuat. Muat ulang halaman atau periksa scanner.js.");
    console.error("RustScanOpenEditor tidak ditemukan. Periksa urutan script di index.html.");
    return;
  }
  try {
    await window.RustScanOpenEditor(file);
  } catch (error) {
    console.error("RUSTSCAN editor error:", error);
    alert("Editor gagal dibuka: " + error.message);
  }
}

function refreshDocuments() {
  return getAllDocuments().then(records => {
    document.getElementById("documentCount").textContent = `${records.length} dokumen tersimpan`;
    const list = document.getElementById("documentList");
    list.replaceChildren();
    records.forEach(record => {
      const row = document.createElement("div"); row.className = "document-item";
      const img = document.createElement("img"); img.src = URL.createObjectURL(record.image); img.alt = "Pratinjau dokumen";
      const info = document.createElement("div"); info.className = "document-info";
      const title = document.createElement("strong"); title.textContent = record.name;
      const date = document.createElement("small"); date.textContent = new Date(record.createdAt).toLocaleString("id-ID");
      info.append(title,date);
      const pdfButton = document.createElement("button"); pdfButton.textContent = "PDF"; pdfButton.onclick = () => exportImageAsPDF(record);
      const deleteButton = document.createElement("button"); deleteButton.textContent = "Hapus"; deleteButton.onclick = () => deleteDocument(record.id);
      row.append(img,info,pdfButton,deleteButton); list.append(row);
    });
  });
}
function getAllDocuments() {
  return new Promise((resolve,reject) => {
    const tx=db.transaction(STORE_NAME,"readonly");
    const request=tx.objectStore(STORE_NAME).getAll();
    request.onsuccess=()=>resolve(request.result.sort((a,b)=>b.id-a.id));
    request.onerror=()=>reject(request.error);
  });
}
async function deleteDocument(id) {
  if(!confirm("Hapus dokumen ini?")) return;
  const tx=db.transaction(STORE_NAME,"readwrite");
  tx.objectStore(STORE_NAME).delete(id);
  tx.oncomplete=refreshDocuments;
}
function showDocuments(){document.querySelector(".storage").scrollIntoView({behavior:"smooth"});}
function showPDF(){alert("Pilih tombol PDF pada dokumen tersimpan untuk membuat PDF.");}
function showOCR(){alert("Modul OCR offline akan ditambahkan pada tahap berikutnya.");}
function showWord(){alert("Ekspor Word akan diaktifkan setelah modul OCR tersedia.");}
function showExcel(){alert("Ekspor Excel akan dikembangkan pada tahap berikutnya.");}
function showAbout(){alert("RUSTSCAN AI SUPER V1.2\\nPerbaikan alur editor scanner.\\nHAK CIPTA RUSTAM, S.E.");}
