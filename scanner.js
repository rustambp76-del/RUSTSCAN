
/* RUSTSCAN SMART SCANNER V1.1 - bekerja lokal tanpa library CDN */
(function () {
  let img = null, pts = [], filterMode = "original", active = -1;
  let canvas, ctx, svg, poly, editor, db;

  document.addEventListener("DOMContentLoaded", () => {
    // CSS tambahan dimuat dari file lokal.
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "scanner.css";
    document.head.appendChild(css);

    canvas = document.createElement("canvas");
    canvas.id = "rsSourceCanvas";
    ctx = canvas.getContext("2d", {willReadFrequently:true});

    editor = document.createElement("section");
    editor.id = "rsEditor";
    editor.innerHTML = `
      <div class="rs-top">
        <button id="rsClose" aria-label="Tutup">✕</button>
        <div><b>EDIT HASIL SCAN</b><small>Geser titik hijau ke empat sudut kertas</small></div>
      </div>
      <div class="rs-stage" id="rsStage"><div id="rsCanvasWrap"></div>
        <svg id="rsOverlay"><polygon id="rsPoly"></polygon>
        <circle data-i="0" r="13"></circle><circle data-i="1" r="13"></circle>
        <circle data-i="2" r="13"></circle><circle data-i="3" r="13"></circle></svg>
      </div>
      <div class="rs-filters">
        <button data-filter="original" class="selected">Original</button>
        <button data-filter="color">Warna</button>
        <button data-filter="gray">Grayscale</button>
        <button data-filter="bw">Hitam Putih</button>
      </div>
      <div class="rs-actions"><button id="rsReset">Reset Sudut</button><button id="rsSave">POTONG & SIMPAN</button></div>
      <p class="rs-help">Atur keempat titik tepat pada tepi kertas sebelum menyimpan.</p>`;
    document.body.appendChild(editor);
    svg = editor.querySelector("#rsOverlay");
    poly = editor.querySelector("#rsPoly");

    // Intercept pilihan kamera/galeri sebelum handler lama menyimpan foto mentah.
    ["cameraInput","galleryInput"].forEach(id => {
      const input = document.getElementById(id);
      if (input) input.addEventListener("change", interceptImage, true);
    });

    editor.querySelector("#rsClose").onclick = closeEditor;
    editor.querySelector("#rsReset").onclick = resetPoints;
    editor.querySelector("#rsSave").onclick = cropAndSave;
    editor.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => {
      filterMode = b.dataset.filter;
      editor.querySelectorAll("[data-filter]").forEach(x => x.classList.toggle("selected",x===b));
      drawImage();
    });
    svg.addEventListener("pointerdown", pointerDown);
    svg.addEventListener("pointermove", pointerMove);
    svg.addEventListener("pointerup", pointerUp);
    svg.addEventListener("pointercancel", pointerUp);
  });

  function interceptImage(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    e.target.value = "";
    if (!file.type.startsWith("image/")) { alert("Pilih file gambar."); return; }
    openEditor(file).catch(err => alert("Gagal membuka gambar: " + err.message));
  }

  function openEditor(file) {
    return new Promise((resolve,reject) => {
      const url = URL.createObjectURL(file), image = new Image();
      image.onload = () => {
        img = image;
        pts = [{x:.02,y:.02},{x:.98,y:.02},{x:.98,y:.98},{x:.02,y:.98}];
        filterMode = "original";
        editor.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("selected",b.dataset.filter==="original"));
        editor.classList.add("visible");
        layout(); URL.revokeObjectURL(url); resolve();
      };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Format gambar tidak didukung")); };
      image.src = url;
    });
  }
  function closeEditor(){editor.classList.remove("visible");img=null;}
  function layout(){
    if(!img)return;
    const stage=editor.querySelector("#rsStage");
    const maxW=Math.min(stage.clientWidth,760), maxH=Math.min(innerHeight*.59,680);
    const scale=Math.min(maxW/img.naturalWidth,maxH/img.naturalHeight);
    const w=Math.max(1,Math.round(img.naturalWidth*scale)), h=Math.max(1,Math.round(img.naturalHeight*scale));
    canvas.width=w;canvas.height=h;canvas.style.width=w+"px";canvas.style.height=h+"px";
    editor.querySelector("#rsCanvasWrap").replaceChildren(canvas);
    svg.setAttribute("viewBox",`0 0 ${w} ${h}`);svg.style.width=w+"px";svg.style.height=h+"px";
    drawImage();drawPoints();
  }
  function drawImage(){
    if(!img)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.filter=filterMode==="gray"?"grayscale(1)":filterMode==="bw"?"grayscale(1) contrast(2.2) brightness(1.08)":filterMode==="color"?"saturate(1.35) contrast(1.08)":"none";
    ctx.drawImage(img,0,0,canvas.width,canvas.height);ctx.filter="none";
  }
  function drawPoints(){
    if(!img)return;
    poly.setAttribute("points",pts.map(p=>`${p.x*canvas.width},${p.y*canvas.height}`).join(" "));
    svg.querySelectorAll("circle").forEach((c,i)=>{c.setAttribute("cx",pts[i].x*canvas.width);c.setAttribute("cy",pts[i].y*canvas.height);});
  }
  function pos(e){const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
  function pointerDown(e){
    if(!img)return;const p=pos(e);let best=-1,dist=Infinity;
    pts.forEach((q,i)=>{const dx=q.x*canvas.width-p.x,dy=q.y*canvas.height-p.y,d=dx*dx+dy*dy;if(d<dist){dist=d;best=i;}});
    if(dist<Math.pow(Math.max(38,canvas.width*.1),2)){active=best;svg.setPointerCapture(e.pointerId);e.preventDefault();}
  }
  function pointerMove(e){if(active<0)return;const p=pos(e);pts[active]={x:Math.max(0,Math.min(1,p.x/canvas.width)),y:Math.max(0,Math.min(1,p.y/canvas.height))};drawPoints();e.preventDefault();}
  function pointerUp(){active=-1;}
  function resetPoints(){pts=[{x:.02,y:.02},{x:.98,y:.02},{x:.98,y:.98},{x:.02,y:.98}];drawPoints();}

  function solve(A,b){
    const n=b.length;
    for(let i=0;i<n;i++){
      let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;
      [A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];
      const v=A[i][i];if(Math.abs(v)<1e-10)throw Error("Sudut crop bertumpuk atau tidak valid.");
      for(let c=i;c<n;c++)A[i][c]/=v;b[i]/=v;
      for(let r=0;r<n;r++)if(r!==i){const f=A[r][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}
    }return b;
  }
  function getHomography(src,dst){
    const A=[],b=[];
    for(let i=0;i<4;i++){const {x,y}=dst[i],u=src[i].x,v=src[i].y;
      A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);
      A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);}
    return solve(A,b);
  }
  function cropAndSave(){
    if(!img)return;
    try{
      const p=pts.map(q=>({x:q.x*img.naturalWidth,y:q.y*img.naturalHeight}));
      const area=Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%4];return s+a.x*b.y-b.x*a.y;},0))/2;
      if(area<img.naturalWidth*img.naturalHeight*.015)throw Error("Area crop terlalu kecil. Atur kembali titik sudut.");
      const w=Math.min(2400,Math.max(300,Math.round(Math.max(Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),Math.hypot(p[2].x-p[3].x,p[2].y-p[3].y)))));
      const h=Math.min(3200,Math.max(300,Math.round(Math.max(Math.hypot(p[3].x-p[0].x,p[3].y-p[0].y),Math.hypot(p[2].x-p[1].x,p[2].y-p[1].y)))));
      const H=getHomography(p,[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}]);
      const source=document.createElement("canvas");source.width=img.naturalWidth;source.height=img.naturalHeight;
      const sctx=source.getContext("2d",{willReadFrequently:true});sctx.drawImage(img,0,0);
      const sd=sctx.getImageData(0,0,source.width,source.height),out=document.createElement("canvas");out.width=w;out.height=h;
      const ox=out.getContext("2d",{willReadFrequently:true}),od=ox.createImageData(w,h),[a,b,c,d,e,f,g,k]=H;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const den=g*x+k*y+1,sx=(a*x+b*y+c)/den,sy=(d*x+e*y+f)/den,idx=(y*w+x)*4;
        if(sx<0||sy<0||sx>=source.width-1||sy>=source.height-1){od.data[idx+3]=255;continue;}
        const x0=Math.floor(sx),y0=Math.floor(sy),dx=sx-x0,dy=sy-y0;
        const ids=[(y0*source.width+x0)*4, (y0*source.width+x0+1)*4, ((y0+1)*source.width+x0)*4, ((y0+1)*source.width+x0+1)*4];
        for(let ch=0;ch<3;ch++){
          let val=sd.data[ids[0]+ch]*(1-dx)*(1-dy)+sd.data[ids[1]+ch]*dx*(1-dy)+sd.data[ids[2]+ch]*(1-dx)*dy+sd.data[ids[3]+ch]*dx*dy;
          if(filterMode==="gray"||filterMode==="bw"){
            const gray=ids.reduce((sum,id,j)=>sum+(sd.data[id]*.299+sd.data[id+1]*.587+sd.data[id+2]*.114)*([ (1-dx)*(1-dy),dx*(1-dy),(1-dx)*dy,dx*dy ][j]),0);
            val=filterMode==="bw"?(gray>165?255:0):gray;
          } else if(filterMode==="color") val=Math.max(0,Math.min(255,(val-128)*1.08+128));
          od.data[idx+ch]=val;
        }od.data[idx+3]=255;
      }
      ox.putImageData(od,0,0);
      out.toBlob(async blob=>{
        if(!blob){alert("Gagal memproses gambar.");return;}
        try{await saveToExistingDatabase(blob);closeEditor();if(typeof refreshDocuments==="function")await refreshDocuments();alert("Hasil crop berhasil disimpan!");}
        catch(err){console.error(err);alert("Gagal menyimpan hasil scan: "+err.message);}
      },"image/jpeg",.92);
    }catch(err){alert(err.message||"Gagal memotong gambar.");}
  }
  async function saveToExistingDatabase(blob){
    const database=await new Promise((resolve,reject)=>{
      const req=indexedDB.open("RUSTSCAN_DB",1);
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
    const record={id:Date.now(),name:"Scan_"+new Date().toLocaleString("id-ID").replace(/[/:]/g,"-"),image:blob,createdAt:new Date().toISOString()};
    await new Promise((resolve,reject)=>{
      const tx=database.transaction("documents","readwrite");tx.objectStore("documents").put(record);
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    });
    database.close();
  }
})();
