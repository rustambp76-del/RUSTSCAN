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
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function openScanner() {
  document.getElementById("cameraInput").click();
}

function openGallery() {
  document.getElementById("galleryInput").click();
}

async function handleImageSelection(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Silakan pilih file gambar.");
    event.target.value = "";
    return;
  }

  try {
    const imageBlob = await compressImage(file);
    const record = {
      id: Date.now(),
      name: "Scan_" + new Date().toLocaleString("id-ID").replace(/[/:]/g, "-"),
      image: imageBlob,
      createdAt: new Date().toISOString()
    };
    await saveDocument(record);
    await refreshDocuments();
    alert("Dokumen berhasil disimpan di perangkat.");
  } catch (error) {
    console.error(error);
    alert("Gagal menyimpan gambar. Periksa ruang penyimpanan perangkat.");
  } finally {
    event.target.value = "";
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
      image.onload = () => {
        const maxSide = 2000;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Gagal memproses gambar.")), "image/jpeg", 0.88);
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function saveDocument(record) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(record);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

function getAllDocuments() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.id - a.id));
    request.onerror = () => reject(request.error);
  });
}

async function refreshDocuments() {
  const records = await getAllDocuments();
  document.getElementById("documentCount").textContent = `${records.length} dokumen tersimpan`;
  const list = document.getElementById("documentList");
  list.replaceChildren();

  records.forEach(record => {
    const row = document.createElement("div");
    row.className = "document-item";

    const img = document.createElement("img");
    img.src = URL.createObjectURL(record.image);
    img.alt = "Pratinjau dokumen";

    const info = document.createElement("div");
    info.className = "document-info";
    const title = document.createElement("strong");
    title.textContent = record.name;
    const date = document.createElement("small");
    date.textContent = new Date(record.createdAt).toLocaleString("id-ID");
    info.append(title, date);

    const exportButton = document.createElement("button");
    exportButton.textContent = "PDF";
    exportButton.onclick = () => exportImageAsPDF(record);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Hapus";
    deleteButton.onclick = () => deleteDocument(record.id);

    row.append(img, info, exportButton, deleteButton);
    list.append(row);
  });
}

async function deleteDocument(id) {
  if (!confirm("Hapus dokumen ini?")) return;
  const transaction = db.transaction(STORE_NAME, "readwrite");
  transaction.objectStore(STORE_NAME).delete(id);
  transaction.oncomplete = refreshDocuments;
}

function showDocuments() {
  document.querySelector(".storage").scrollIntoView({ behavior: "smooth" });
}

function showPDF() {
  alert("Pilih tombol PDF pada dokumen tersimpan untuk membuat PDF.");
}

function showOCR() {
  alert("Modul OCR offline akan ditambahkan pada tahap berikutnya.");
}

function showWord() {
  alert("Ekspor Word akan diaktifkan setelah modul OCR tersedia.");
}

function showExcel() {
  alert("Ekspor Excel akan dikembangkan pada tahap berikutnya.");
}

function showAbout() {
  alert("RUSTSCAN AI SUPER V1.0\nPemindai dokumen offline.\nHAK CIPTA RUSTAM, S.E.");
}
