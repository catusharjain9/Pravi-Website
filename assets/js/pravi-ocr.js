const PDFJS_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
const PDFJS_WORKER_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
const TESSERACT_SCRIPT = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
const TESSERACT_WORKER = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js";
const TESSERACT_CORE = "https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0";
const TESSDATA = "https://cdn.jsdelivr.net/gh/tesseract-ocr/tessdata_best@main";
const XLSX_SCRIPT = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
const MAX_FILE_BYTES = 30 * 1024 * 1024;
const MAX_PDF_PAGES = 50;
const LOW_CONFIDENCE = 82;

const $ = (id) => document.getElementById(id);
const state = { files: [], pages: [], worker: null, busy: false, selectedPage: 0, pdfjs: null };
const ui = {
  input: $("ocr-files"), list: $("ocr-file-list"), count: $("ocr-file-count"),
  clear: $("ocr-clear-files"), run: $("ocr-run"), drop: $("ocr-dropzone"),
  language: $("ocr-language"), scale: $("ocr-scale"), force: $("ocr-force"),
  progress: $("ocr-progress-label"), bar: $("ocr-progress-bar"),
  results: $("ocr-results"), summary: $("ocr-summary"), metrics: $("ocr-metrics"),
  pageList: $("ocr-page-list"), detailTitle: $("ocr-detail-title"),
  detailMeta: $("ocr-detail-meta"), detailText: $("ocr-detail-text"),
  lineBody: $("ocr-line-body")
};

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function setProgress(value, message) {
  ui.bar.style.width = Math.max(0, Math.min(100, value)) + "%";
  ui.progress.textContent = message;
}
function setBusy(busy) {
  state.busy = busy;
  ui.run.disabled = busy || state.files.length === 0;
  ui.clear.disabled = busy || state.files.length === 0;
  ui.input.disabled = busy;
  ui.language.disabled = busy;
  ui.scale.disabled = busy;
  ui.force.disabled = busy;
  ui.run.querySelector("span:first-child").textContent = busy ? "Processing…" : "Run OCR";
}
function addFiles(fileList) {
  const accepted = [];
  for (const file of Array.from(fileList || [])) {
    const typeOk = file.type === "application/pdf" || ["image/png","image/jpeg","image/webp"].includes(file.type) || /\.(pdf|png|jpe?g|webp)$/i.test(file.name);
    if (!typeOk) { setProgress(0, "Skipped unsupported file: " + file.name); continue; }
    if (file.size > MAX_FILE_BYTES) { setProgress(0, "File exceeds the 30 MB limit: " + file.name); continue; }
    if (state.files.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) continue;
    accepted.push(file);
  }
  state.files.push(...accepted);
  renderFiles();
}
function renderFiles() {
  ui.list.replaceChildren();
  state.files.forEach((file, index) => {
    const row = document.createElement("div"); row.className = "ocr-file-row";
    const type = document.createElement("span"); type.className = "ocr-file-type"; type.textContent = file.type === "application/pdf" || /\.pdf$/i.test(file.name) ? "PDF" : "IMAGE";
    const info = document.createElement("div"); info.className = "ocr-file-info";
    const name = document.createElement("div"); name.className = "ocr-file-name"; name.textContent = file.name;
    const meta = document.createElement("div"); meta.className = "ocr-file-meta"; meta.textContent = formatBytes(file.size);
    info.append(name, meta);
    const remove = document.createElement("button"); remove.className = "ocr-file-remove"; remove.type = "button"; remove.textContent = "×"; remove.setAttribute("aria-label", "Remove " + file.name);
    remove.addEventListener("click", () => { if (!state.busy) { state.files.splice(index, 1); renderFiles(); } });
    row.append(type, info, remove); ui.list.append(row);
  });
  ui.count.textContent = state.files.length ? state.files.length + " file(s) selected" : "No files selected";
  ui.run.disabled = state.files.length === 0 || state.busy;
  ui.clear.disabled = state.files.length === 0 || state.busy;
}
async function loadScript(src, globalName) {
  if (window[globalName]) return window[globalName];
  const existing = document.querySelector('script[data-ocr-src="' + src + '"]');
  if (existing) {
    await new Promise((resolve, reject) => { existing.addEventListener("load", resolve, {once:true}); existing.addEventListener("error", reject, {once:true}); });
    if (window[globalName]) return window[globalName];
  }
  await new Promise((resolve, reject) => {
    const script = document.createElement("script"); script.src = src; script.async = true; script.dataset.ocrSrc = src;
    script.onload = resolve; script.onerror = () => reject(new Error("Could not load processing library: " + src));
    document.head.append(script);
  });
  if (!window[globalName]) throw new Error("Library loaded but its browser API was not found.");
  return window[globalName];
}
async function getPdfJs() {
  if (state.pdfjs) return state.pdfjs;
  const pdfjs = await import(PDFJS_URL);
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
  state.pdfjs = pdfjs;
  return pdfjs;
}
async function getOcrWorker() {
  if (state.worker) return state.worker;
  const Tesseract = await loadScript(TESSERACT_SCRIPT, "Tesseract");
  const language = ui.language.value;
  state.worker = await Tesseract.createWorker(language, Tesseract.OEM.LSTM_ONLY, {
    workerPath: TESSERACT_WORKER,
    corePath: TESSERACT_CORE,
    langPath: TESSDATA,
    gzip: false,
    logger: (message) => {
      if (message.status === "loading tesseract core") setProgress(0, "Loading OCR engine…");
      if (message.status === "loading language traineddata") setProgress(0, "Downloading language model (" + language + ")…");
    }
  });
  return state.worker;
}
function groupPdfText(items) {
  const sorted = items.filter((item) => item.str && item.str.trim()).map((item) => ({
    text: item.str.trim(), x: item.transform?.[4] || 0, y: item.transform?.[5] || 0
  })).sort((a,b) => Math.abs(b.y-a.y) > 2 ? b.y-a.y : a.x-b.x);
  const rows = [];
  for (const item of sorted) {
    let row = rows.find((candidate) => Math.abs(candidate.y-item.y) <= 2.5);
    if (!row) { row = {y:item.y, parts:[]}; rows.push(row); }
    row.parts.push(item);
  }
  return rows.sort((a,b) => b.y-a.y).map((row) => row.parts.sort((a,b)=>a.x-b.x).map((part)=>part.text).join(" ").trim()).filter(Boolean);
}
function averageConfidence(lines) {
  const values = lines.map((line)=>line.confidence).filter((value)=>Number.isFinite(value));
  return values.length ? values.reduce((sum,value)=>sum+value,0)/values.length : null;
}
function makeLines(text, confidence = null, boxes = []) {
  return text.split(/\r?\n/).map((line)=>line.trim()).filter(Boolean).map((line,index)=>({
    line: index+1, text: line, confidence: boxes[index]?.confidence ?? confidence,
    bbox: boxes[index]?.bbox || null
  }));
}
async function recognizeCanvas(canvas) {
  const worker = await getOcrWorker();
  const result = await worker.recognize(canvas);
  const lines = (result.data.lines || []).filter((line)=>line.text?.trim()).map((line,index)=>({
    line:index+1, text:line.text.trim(),
    confidence:Number.isFinite(line.confidence) ? line.confidence : null,
    bbox:line.bbox ? {x0:line.bbox.x0,y0:line.bbox.y0,x1:line.bbox.x1,y1:line.bbox.y1} : null
  }));
  return {text:result.data.text || lines.map((line)=>line.text).join("\n"),lines,confidence:averageConfidence(lines)};
}
async function canvasFromImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(2, 3600 / Math.max(bitmap.width, bitmap.height), Math.sqrt(16000000 / (bitmap.width * bitmap.height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1,Math.round(bitmap.width*scale)); canvas.height = Math.max(1,Math.round(bitmap.height*scale));
  const context = canvas.getContext("2d",{willReadFrequently:true});
  context.fillStyle="#fff"; context.fillRect(0,0,canvas.width,canvas.height); context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close?.();
  return canvas;
}
async function processPdf(file, fileIndex, totalFiles, basePages) {
  const pdfjs = await getPdfJs();
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({data:buffer, isEvalSupported:false, useWorkerFetch:false}).promise;
  if (pdf.numPages > MAX_PDF_PAGES) throw new Error(file.name + " contains " + pdf.numPages + " pages; the current browser limit is " + MAX_PDF_PAGES + ".");
  for (let pageNumber=1; pageNumber<=pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const directLines = groupPdfText(textContent.items || []);
    const directText = directLines.join("\n");
    let pageResult;
    if (directText.replace(/\s/g,"").length >= 20 && !ui.force.checked) {
      pageResult = {text:directText,lines:makeLines(directText),confidence:null,method:"Digital text"};
    } else {
      const base = page.getViewport({scale:1});
      const requested = Number(ui.scale.value);
      const scale = Math.min(requested, 3600/Math.max(base.width,base.height), Math.sqrt(16000000/(base.width*base.height)));
      const viewport = page.getViewport({scale:Math.max(.75,scale)});
      const canvas = document.createElement("canvas");
      canvas.width=Math.ceil(viewport.width); canvas.height=Math.ceil(viewport.height);
      const context=canvas.getContext("2d",{alpha:false,willReadFrequently:true});
      context.fillStyle="#fff"; context.fillRect(0,0,canvas.width,canvas.height);
      await page.render({canvasContext:context,viewport}).promise;
      pageResult = await recognizeCanvas(canvas);
      canvas.width=0; canvas.height=0;
      pageResult.method="OCR";
    }
    state.pages.push({file:file.name,page:pageNumber,...pageResult});
    const completed = state.pages.length;
    const estimated = Math.max(completed, basePages + (totalFiles-fileIndex-1)*1);
    setProgress(Math.min(99,completed/(completed+Math.max(0,estimated-completed))*100), "Processed " + file.name + " · page " + pageNumber + " of " + pdf.numPages);
    page.cleanup();
  }
  await pdf.destroy();
}
async function processImage(file) {
  const canvas = await canvasFromImage(file);
  const result = await recognizeCanvas(canvas);
  canvas.width=0; canvas.height=0;
  state.pages.push({file:file.name,page:1,...result,method:"OCR"});
}
function renderResults() {
  ui.results.hidden=false;
  const ocrPages=state.pages.filter((page)=>page.method==="OCR");
  const avg=averageConfidence(ocrPages.flatMap((page)=>page.lines));
  const review=ocrPages.flatMap((page)=>page.lines).filter((line)=>line.confidence!==null && line.confidence<LOW_CONFIDENCE).length;
  ui.summary.textContent=state.pages.length+" page(s) processed across "+new Set(state.pages.map((page)=>page.file)).size+" file(s). Review low-confidence lines and compare the output with the source.";
  const metrics=[
    ["Pages processed",state.pages.length],
    ["OCR pages",ocrPages.length],
    ["Average OCR confidence",avg===null?"—":Math.round(avg)+"%"],
    ["Lines flagged for review",review]
  ];
  ui.metrics.replaceChildren();
  metrics.forEach(([label,value])=>{const box=document.createElement("div");box.className="ocr-metric";const strong=document.createElement("strong");strong.textContent=value;const span=document.createElement("span");span.textContent=label;box.append(strong,span);ui.metrics.append(box);});
  ui.pageList.replaceChildren();
  state.pages.forEach((page,index)=>{
    const button=document.createElement("button");button.type="button";button.className="ocr-page-button";button.setAttribute("aria-pressed",String(index===state.selectedPage));
    const title=document.createElement("strong");title.textContent=page.file+" · Page "+page.page;
    const meta=document.createElement("span");meta.textContent=page.method+(page.confidence===null?"":" · "+Math.round(page.confidence)+"% confidence");
    button.append(title,meta);button.addEventListener("click",()=>showPage(index));ui.pageList.append(button);
  });
  showPage(Math.min(state.selectedPage,state.pages.length-1));
}
function showPage(index) {
  const page=state.pages[index]; if(!page)return;
  state.selectedPage=index;
  Array.from(ui.pageList.children).forEach((button,i)=>button.setAttribute("aria-pressed",String(i===index)));
  ui.detailTitle.textContent=page.file+" · Page "+page.page;
  ui.detailMeta.textContent=page.method+(page.confidence===null?"":" · "+Math.round(page.confidence)+"% average");
  ui.detailText.textContent=page.text || "[No text recognised on this page]";
  ui.lineBody.replaceChildren();
  page.lines.forEach((line)=>{
    const row=document.createElement("tr");
    const number=document.createElement("td");number.textContent=line.line;
    const text=document.createElement("td");text.textContent=line.text;
    const confidence=document.createElement("td");confidence.textContent=line.confidence===null?"—":Math.round(line.confidence)+"%";
    if(line.confidence!==null && line.confidence<LOW_CONFIDENCE)confidence.className="ocr-low";
    row.append(number,text,confidence);ui.lineBody.append(row);
  });
}
function allText() {
  return state.pages.map((page)=>"===== "+page.file+" | PAGE "+page.page+" | "+page.method+" =====\n"+(page.text||"")).join("\n\n");
}
async function exportExcel() {
  const XLSX=await loadScript(XLSX_SCRIPT,"XLSX");
  const workbook=XLSX.utils.book_new();
  const summary=[["PRAVI Browser OCR Workpaper"],["Generated",new Date().toISOString()],["Files",Array.from(new Set(state.pages.map((p)=>p.file))).join("; ")],["Pages",state.pages.length],["Language",ui.language.value],["Review threshold",LOW_CONFIDENCE+"%"],[],["Source file","Page","Method","Average confidence","Extracted text"]];
  state.pages.forEach((page)=>summary.push([page.file,page.page,page.method,page.confidence===null?"":Math.round(page.confidence),page.text||""]));
  const details=[["Source file","Page","Line","Text","Confidence (%)","X0","Y0","X1","Y1"]];
  state.pages.forEach((page)=>page.lines.forEach((line)=>details.push([page.file,page.page,line.line,line.text,line.confidence===null?"":Math.round(line.confidence),line.bbox?.x0??"",line.bbox?.y0??"",line.bbox?.x1??"",line.bbox?.y1??""])));
  const review=[["Source file","Page","Line","Text","Confidence (%)","Review reason"]];
  state.pages.forEach((page)=>page.lines.forEach((line)=>{if(line.confidence!==null&&line.confidence<LOW_CONFIDENCE)review.push([page.file,page.page,line.line,line.text,Math.round(line.confidence),"Below "+LOW_CONFIDENCE+"% OCR confidence; verify against source"]);}));
  XLSX.utils.book_append_sheet(workbook,XLSX.utils.aoa_to_sheet(summary),"Page Results");
  XLSX.utils.book_append_sheet(workbook,XLSX.utils.aoa_to_sheet(details),"Line Details");
  XLSX.utils.book_append_sheet(workbook,XLSX.utils.aoa_to_sheet(review),"Review Queue");
  XLSX.writeFile(workbook,"PRAVI-OCR-Workpaper-"+new Date().toISOString().slice(0,10)+".xlsx");
}
function downloadText() {
  const blob=new Blob([allText()],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="PRAVI-OCR-Extract.txt";a.click();URL.revokeObjectURL(url);
}
async function runOcr() {
  if(state.busy||!state.files.length)return;
  state.pages=[];state.selectedPage=0;ui.results.hidden=true;setBusy(true);setProgress(0,"Preparing document processing…");
  try {
    let fileIndex=0;
    for(const file of state.files){
      setProgress(0,"Opening "+file.name+"…");
      if(file.type==="application/pdf"||/\.pdf$/i.test(file.name)) await processPdf(file,fileIndex,state.files.length,state.pages.length);
      else await processImage(file);
      fileIndex++;
    }
    renderResults();setProgress(100,"Completed. Review the extracted text and flagged lines before relying on the output.");
  } catch(error) {
    console.error("PRAVI OCR processing error:",error);
    setProgress(0,"Processing stopped: "+(error?.message||"Unexpected error")+". You can retry with fewer pages or a lower rendering quality.");
  } finally {
    if(state.worker){try{await state.worker.terminate();}catch{}state.worker=null;}
    setBusy(false);renderFiles();
  }
}
ui.input.addEventListener("change",(event)=>addFiles(event.target.files));
ui.clear.addEventListener("click",()=>{if(state.busy)return;state.files=[];state.pages=[];ui.input.value="";ui.results.hidden=true;renderFiles();setProgress(0,"Ready when files are selected.");});
ui.drop.addEventListener("dragover",(event)=>{event.preventDefault();ui.drop.classList.add("is-over");});
ui.drop.addEventListener("dragleave",()=>ui.drop.classList.remove("is-over"));
ui.drop.addEventListener("drop",(event)=>{event.preventDefault();ui.drop.classList.remove("is-over");if(!state.busy)addFiles(event.dataTransfer.files);});
ui.run.addEventListener("click",runOcr);
$("ocr-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(allText());setProgress(100,"Extracted text copied to clipboard.");}catch{setProgress(0,"Clipboard access was blocked by the browser. Use Download TXT instead.");}});
$("ocr-download-txt").addEventListener("click",downloadText);
$("ocr-download-xlsx").addEventListener("click",async()=>{try{await exportExcel();}catch(error){console.error(error);setProgress(0,"Excel export could not load. Download TXT remains available.");}});
window.addEventListener("beforeunload",()=>{if(state.worker)state.worker.terminate();});
renderFiles();
