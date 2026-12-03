// Pembuat PDF sederhana menggunakan fitur cetak browser sebagai tahap awal.
// Modul PDF mandiri (tanpa internet) akan ditambahkan pada tahap integrasi berikutnya.
async function exportImageAsPDF(record) {
  const imageUrl = URL.createObjectURL(record.image);
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Izinkan pop-up untuk membuat PDF.");
    URL.revokeObjectURL(imageUrl);
    return;
  }

  printWindow.document.write(`<!DOCTYPE html><html><head><title>${escapeHTML(record.name)}</title>
    <style>body{margin:0;text-align:center}img{max-width:100%;max-height:98vh;object-fit:contain}@media print{img{width:100%;max-height:none}}</style>
    </head><body><img src="${imageUrl}" onload="setTimeout(()=>window.print(),300)"></body></html>`);
  printWindow.document.close();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
