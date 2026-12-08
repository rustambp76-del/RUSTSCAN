/* RUSTSCAN AI SUPER - EDITOR FIX V1.3 */
(function () {
  let imageNow = null, points = [], filterNow = "original", dragIndex = -1;
  let canvas, ctx, svg, polygon, editor;

  function initEditor() {
    // Jika elemen pernah dibuat sebelumnya, gunakan kembali referensinya.
    const existing = document.getElementById("rsEditor");
    if (existing) {
      editor = existing;
      canvas = editor.querySelector("#rsCanvas");
      ctx = canvas && canvas.getContext("2d", { willReadFrequently: true });
      svg = editor.querySelector("#rsOverlay");
      polygon = editor.querySelector("#rsPolygon");
      if (!canvas || !ctx || !svg || !polygon) {
        editor.remove();
        editor = canvas = ctx = svg = polygon = null;
      } else {
        return;
      }
    }

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "scanner.css?v=1.3";
    document.head.appendChild(css);

    editor = document.createElement("section");
    editor.id = "rsEditor";
    editor.innerHTML = `
      <div class="rs-top">
        <button id="rsClose" type="button">✕</button>
        <div><b>EDIT HASIL SCAN</b><small>Geser titik hijau ke sudut dokumen</small></div>
      </div>
      <div class="rs-stage" id="rsStage">
        <canvas id="rsCanvas"></canvas>
        <svg id="rsOverlay"><polygon id="rsPolygon"></polygon>
          <circle data-i="0" r="14"></circle><circle data-i="1" r="14"></circle>
          <circle data-i="2" r="14"></circle><circle data-i="3" r="14"></circle>
        </svg>
      </div>
      <div class="rs-filters">
        <button type="button" data-filter="original" class="selected">Original</button>
        <button type="button" data-filter="color">Warna</button>
        <button type="button" data-filter="gray">Grayscale</button>
        <button type="button" data-filter="bw">Hitam Putih</button>
      </div>
      <div class="rs-actions">
        <button type="button" id="rsReset">Reset Sudut</button>
        <button type="button" id="rsSave">POTONG & SIMPAN</button>
      </div>
      <p class="rs-help">Geser setiap titik hijau tepat ke sudut kertas.</p>`;
    document.body.appendChild(editor);

    canvas = editor.querySelector("#rsCanvas");
    ctx = canvas.getContext("2d", { willReadFrequently: true });
    svg = editor.querySelector("#rsOverlay");
    polygon = editor.querySelector("#rsPolygon");

    editor.querySelector("#rsClose").addEventListener("click", closeEditor);
    editor.querySelector("#rsReset").addEventListener("click", resetPoints);
    editor.querySelector("#rsSave").addEventListener("click", cropAndSave);
    editor.querySelectorAll("[data-filter]").forEach(button => {
      button.addEventListener("click", () => {
        filterNow = button.dataset.filter;
        editor.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("selected", b === button));
        drawPhoto();
      });
    });

    svg.addEventListener("pointerdown", pointerDown);
    svg.addEventListener("pointermove", pointerMove);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type =>
      svg.addEventListener(type, () => { dragIndex = -1; })
    );
    window.addEventListener("resize", () => { if (imageNow && editor.classList.contains("visible")) layout(); });
  }

  function openEditor(file) {
    initEditor();
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const photo = new Image();
      photo.onload = () => {
        imageNow = photo;
        points = [{x:.025,y:.025},{x:.975,y:.025},{x:.975,y:.975},{x:.025,y:.975}];
        filterNow = "original";
        editor.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("selected", b.dataset.filter === "original"));
        // Inline fallback memastikan editor tetap tampil walau CSS eksternal terlambat/gagal.
        editor.classList.add("visible");
        editor.style.setProperty("display", "flex", "important");
        editor.style.setProperty("position", "fixed", "important");
        editor.style.setProperty("inset", "0", "important");
        editor.style.setProperty("z-index", "2147483000", "important");
        editor.style.setProperty("flex-direction", "column", "important");
        editor.style.setProperty("background", "#0b1728", "important");
        editor.style.setProperty("color", "#ffffff", "important");
        editor.style.setProperty("overflow", "auto", "important");
        requestAnimationFrame(() => {
          try {
            layout();
            console.info("RUSTSCAN: Crop Editor tampil", canvas.width, canvas.height);
            resolve();
          } catch (err) {
            reject(err);
          }
        });
        URL.revokeObjectURL(url);
      };
      photo.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Foto tidak dapat dibaca oleh browser.")); };
      photo.src = url;
    });
  }

  function closeEditor() {
    if (editor) {
      editor.classList.remove("visible");
      editor.style.removeProperty("display");
    }
    imageNow = null;
  }

  function layout() {
    if (!imageNow) return;
    const stage = editor.querySelector("#rsStage");
    const maxW = Math.max(240, Math.min(stage.clientWidth || window.innerWidth - 24, 760));
    const maxH = Math.max(220, Math.min(window.innerHeight * .55, 620));
    const scale = Math.min(maxW / imageNow.naturalWidth, maxH / imageNow.naturalHeight);
    const width = Math.max(1, Math.round(imageNow.naturalWidth * scale));
    const height = Math.max(1, Math.round(imageNow.naturalHeight * scale));

    canvas.width = width;
    canvas.height = height;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.width = width + "px";
    svg.style.height = height + "px";
    drawPhoto();
    drawPoints();
  }

  function drawPhoto() {
    if (!imageNow) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = filterNow === "gray" ? "grayscale(1)" :
      filterNow === "bw" ? "grayscale(1) contrast(2.1) brightness(1.08)" :
      filterNow === "color" ? "saturate(1.3) contrast(1.08)" : "none";
    ctx.drawImage(imageNow, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";
  }

  function drawPoints() {
    if (!imageNow) return;
    polygon.setAttribute("points", points.map(p => `${p.x * canvas.width},${p.y * canvas.height}`).join(" "));
    svg.querySelectorAll("circle").forEach((circle, i) => {
      circle.setAttribute("cx", points[i].x * canvas.width);
      circle.setAttribute("cy", points[i].y * canvas.height);
    });
  }

  function eventPoint(event) {
    const rect = svg.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    };
  }

  function pointerDown(event) {
    if (!imageNow) return;
    const p = eventPoint(event);
    let closest = -1, distance = Infinity;
    points.forEach((q, i) => {
      const dx = q.x * canvas.width - p.x, dy = q.y * canvas.height - p.y;
      const d = dx * dx + dy * dy;
      if (d < distance) { distance = d; closest = i; }
    });
    if (distance <= Math.pow(Math.max(48, canvas.width * .13), 2)) {
      dragIndex = closest;
      try { svg.setPointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
    }
  }

  function pointerMove(event) {
    if (dragIndex < 0 || !imageNow) return;
    const p = eventPoint(event);
    points[dragIndex] = {
      x: Math.max(0, Math.min(1, p.x / canvas.width)),
      y: Math.max(0, Math.min(1, p.y / canvas.height))
    };
    drawPoints();
    event.preventDefault();
  }

  function resetPoints() {
    points = [{x:.025,y:.025},{x:.975,y:.025},{x:.975,y:.975},{x:.025,y:.975}];
    drawPoints();
  }

  function solve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let m = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]];
      [b[i], b[m]] = [b[m], b[i]];
      const pivot = A[i][i];
      if (Math.abs(pivot) < 1e-10) throw new Error("Titik crop bertumpuk. Atur kembali sudutnya.");
      for (let c = i; c < n; c++) A[i][c] /= pivot;
      b[i] /= pivot;
      for (let r = 0; r < n; r++) if (r !== i) {
        const factor = A[r][i];
        for (let c = i; c < n; c++) A[r][c] -= factor * A[i][c];
        b[r] -= factor * b[i];
      }
    }
    return b;
  }

  function homography(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const {x, y} = dst[i], u = src[i].x, v = src[i].y;
      A.push([x,y,1,0,0,0,-u*x,-u*y]); b.push(u);
      A.push([0,0,0,x,y,1,-v*x,-v*y]); b.push(v);
    }
    return solve(A, b);
  }

  function cropAndSave() {
    if (!imageNow) return;
    try {
      const srcPts = points.map(p => ({x:p.x * imageNow.naturalWidth, y:p.y * imageNow.naturalHeight}));
      const area = Math.abs(srcPts.reduce((sum, p, i) => {
        const next = srcPts[(i + 1) % 4];
        return sum + p.x * next.y - next.x * p.y;
      }, 0)) / 2;
      if (area < imageNow.naturalWidth * imageNow.naturalHeight * .015) {
        throw new Error("Area crop terlalu kecil. Periksa posisi empat titik.");
      }
      const w = Math.min(2200, Math.max(300, Math.round(Math.max(
        Math.hypot(srcPts[1].x-srcPts[0].x, srcPts[1].y-srcPts[0].y),
        Math.hypot(srcPts[2].x-srcPts[3].x, srcPts[2].y-srcPts[3].y)
      ))));
      const h = Math.min(3000, Math.max(300, Math.round(Math.max(
        Math.hypot(srcPts[3].x-srcPts[0].x, srcPts[3].y-srcPts[0].y),
        Math.hypot(srcPts[2].x-srcPts[1].x, srcPts[2].y-srcPts[1].y)
      ))));
      const H = homography(srcPts, [{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}]);
      const source = document.createElement("canvas");
      source.width = imageNow.naturalWidth; source.height = imageNow.naturalHeight;
      const sctx = source.getContext("2d", {willReadFrequently:true});
      sctx.drawImage(imageNow, 0, 0);
      const data = sctx.getImageData(0,0,source.width,source.height);
      const output = document.createElement("canvas");
      output.width = w; output.height = h;
      const octx = output.getContext("2d", {willReadFrequently:true});
      const result = octx.createImageData(w,h);
      const [a,b,c,d,e,f,g,k] = H;

      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        const den = g*x + k*y + 1;
        const sx = (a*x+b*y+c)/den, sy = (d*x+e*y+f)/den;
        const oi = (y*w+x)*4;
        if (sx<0 || sy<0 || sx>=source.width-1 || sy>=source.height-1) {
          result.data[oi]=result.data[oi+1]=result.data[oi+2]=255; result.data[oi+3]=255; continue;
        }
        const x0=Math.floor(sx), y0=Math.floor(sy), dx=sx-x0, dy=sy-y0;
        const ids=[(y0*source.width+x0)*4,(y0*source.width+x0+1)*4,((y0+1)*source.width+x0)*4,((y0+1)*source.width+x0+1)*4];
        const weights=[(1-dx)*(1-dy),dx*(1-dy),(1-dx)*dy,dx*dy];
        for(let ch=0;ch<3;ch++){
          let value=ids.reduce((sum,id,j)=>sum+data.data[id+ch]*weights[j],0);
          if(filterNow==="gray" || filterNow==="bw"){
            const gray=ids.reduce((sum,id,j)=>sum+(data.data[id]*.299+data.data[id+1]*.587+data.data[id+2]*.114)*weights[j],0);
            value=filterNow==="bw"?(gray>165?255:0):gray;
          } else if(filterNow==="color") value=Math.max(0,Math.min(255,(value-128)*1.08+128));
          result.data[oi+ch]=value;
        }
        result.data[oi+3]=255;
      }
      octx.putImageData(result,0,0);
      output.toBlob(async blob => {
        if(!blob){alert("Gagal menghasilkan gambar crop.");return;}
        try {
          await saveBlob(blob);
          closeEditor();
          if(typeof window.refreshDocuments==="function") await window.refreshDocuments();
          alert("Hasil crop berhasil disimpan.");
        } catch(err) { console.error(err); alert("Gagal menyimpan: "+err.message); }
      }, "image/jpeg", .92);
    } catch(err) { alert(err.message || "Proses crop gagal."); }
  }

  function saveBlob(blob) {
    return new Promise((resolve,reject) => {
      const req=indexedDB.open("RUSTSCAN_DB",1);
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const database=req.result;
        if(!database.objectStoreNames.contains("documents")) {
          database.close(); reject(new Error("Penyimpanan dokumen belum tersedia.")); return;
        }
        const tx=database.transaction("documents","readwrite");
        tx.objectStore("documents").put({
          id:Date.now(),
          name:"Scan_"+new Date().toLocaleString("id-ID").replace(/[/:]/g,"-"),
          image:blob,
          createdAt:new Date().toISOString()
        });
        tx.oncomplete=()=>{database.close();resolve();};
        tx.onerror=()=>{const err=tx.error;database.close();reject(err);};
      };
    });
  }

  // Dipanggil langsung dari app.js, tidak lagi mengandalkan event capture/intercept.
  window.RustScanOpenEditor = openEditor;
})();
