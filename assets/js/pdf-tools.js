(()=>{"use strict";
const $=id=>document.getElementById(id);
const toolCards=[...document.querySelectorAll("[data-tool]")];
const filterButtons=[...document.querySelectorAll("[data-pdf-filter]")];
const workspace=$("pdfWorkspace"), fileInput=$("pdfFiles"), dropzone=$("pdfDropzone");
const MAX_FILE_BYTES=100*1024*1024, MAX_JOB_BYTES=150*1024*1024, MAX_RENDER_PAGES=100, MAX_TEXT_PAGES=200;
const toolInfo={
 merge:{title:"Merge PDF",desc:"Combine multiple PDF files into a single document. Use the arrows to change the file order.",category:"organize",accept:"application/pdf,.pdf",multiple:true,help:"Add at least two PDF files. Files are merged in the order shown below."},
 split:{title:"Split PDF",desc:"Create separate PDF files for the page ranges you define. The parts are delivered together as a ZIP file.",category:"organize",accept:"application/pdf,.pdf",multiple:false,help:"Enter separate ranges such as 1-3,4-6,7-9. Each comma-separated range becomes a separate PDF."},
 compress:{title:"Compress PDF",desc:"Re-render pages into a smaller, image-based PDF. Choose a quality level to balance readability and file size.",category:"optimize",accept:"application/pdf,.pdf",multiple:false,help:"Compression rasterizes each page. Text will not remain searchable or selectable, and the result may be larger than the original."},
 unlock:{title:"Unlock PDF (password required)",desc:"Create an unprotected copy using a password you already know. You must be authorised to modify the document.",category:"optimize",accept:"application/pdf,.pdf",multiple:false,help:"Enter the existing password. The PDF is decrypted in your browser while retaining its original page content and document structure. Existing digital signatures will no longer be valid after the file is rewritten."},
 pdfToJpg:{title:"PDF to JPG",desc:"Convert the pages of a PDF into JPG images and download them together in a ZIP archive.",category:"convert",accept:"application/pdf,.pdf",multiple:false,help:"The output is a JPEG image for each page. Page count and image resolution affect processing time."},
 pdfToWord:{title:"PDF to Word",desc:"Extract selectable PDF text into an editable Word document, retaining page sequence and basic line flow.",category:"convert",accept:"application/pdf,.pdf",multiple:false,help:"Works with digitally generated PDFs that contain selectable text. It does not reproduce the original design, images or exact table formatting. Scanned PDFs should be OCR-processed first."},
 pdfToExcel:{title:"PDF to Excel",desc:"Extract selectable text into an Excel workbook, estimating table columns from the horizontal spacing of PDF text.",category:"convert",accept:"application/pdf,.pdf",multiple:false,help:"Works best with digitally generated PDFs containing clear text-based tables. Column detection is heuristic and must be reviewed. Scanned PDFs should be OCR-processed first."},
 imagesToPdf:{title:"JPG to PDF",desc:"Combine JPG and PNG images into one PDF. Reorder images before creating the file.",category:"convert",accept:"image/jpeg,image/png,.jpg,.jpeg,.png",multiple:true,help:"JPG and PNG images are supported. Image order follows the list below."},
 rotate:{title:"Rotate PDF",desc:"Rotate all pages or a selected set of pages without re-rendering the document.",category:"organize",accept:"application/pdf,.pdf",multiple:false,help:"Enter all or page numbers/ranges such as 1,3-5. Rotation is applied to existing page orientation."},
 pageNumbers:{title:"Add page numbers",desc:"Add page numbers to the header or footer with your chosen position, starting number and text size.",category:"edit",accept:"application/pdf,.pdf",multiple:false,help:"Numbers are added as text on the page. They may overlap existing document content if the chosen margin is too small."},
 watermark:{title:"Watermark PDF",desc:"Stamp a text watermark across every page, with adjustable opacity, angle and size.",category:"edit",accept:"application/pdf,.pdf",multiple:false,help:"Watermarks are added as text. They do not encrypt or otherwise protect the document from editing."},
 removePages:{title:"Remove pages",desc:"Remove one or more page numbers or ranges and keep the remaining pages in their original order.",category:"organize",accept:"application/pdf,.pdf",multiple:false,help:"Enter page numbers or ranges to remove, such as 2,4-6. At least one page must remain."},
 extractPages:{title:"Extract pages",desc:"Create a new PDF containing only the pages you specify, in the order you enter them.",category:"organize",accept:"application/pdf,.pdf",multiple:false,help:"Enter page numbers or ranges such as 1,3-5. Ranges are included in ascending order; repeated pages are included once."}
};
let activeTool=null, selectedFiles=[], nextId=1, currentCategory="all", currentSearch="", lastUrl=null;
const fmtBytes=n=>n<1024?`${n} B`:n<1024*1024?`${(n/1024).toFixed(1)} KB`:`${(n/1024/1024).toFixed(2)} MB`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const basename=s=>String(s||"document").replace(/\.[^.]*$/,"" ).replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,70)||"document";
function setStatus(message,kind="info"){if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}const el=$("pdfStatus");el.className="pdf-status"+(kind==="error"?" error":"");el.replaceChildren();if(message)el.append(document.createTextNode(message));}
function setSuccess(message,blob,name){const el=$("pdfStatus");el.className="pdf-status";el.replaceChildren(document.createTextNode(message+" "));if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(blob);const a=document.createElement("a");a.className="pdf-download";a.href=lastUrl;a.download=name;a.textContent=`Download ${name} ↓`;el.append(a);const auto=document.createElement("a");auto.href=lastUrl;auto.download=name;auto.style.display="none";document.body.append(auto);auto.click();auto.remove();}
function allowedFile(file){const name=file.name.toLowerCase();if(activeTool==="imagesToPdf")return /\.(jpe?g|png)$/.test(name);return /\.pdf$/.test(name);}
function addFiles(incoming){if(!activeTool)return;const info=toolInfo[activeTool];let list=[...incoming];if(!info.multiple)list=list.slice(0,1);const baseSelection=info.multiple?selectedFiles:[],accepted=[],rejected=[];for(const file of list){if(!allowedFile(file)){rejected.push(`${file.name}: unsupported file type`);continue;}if(file.size<=0){rejected.push(`${file.name}: empty file`);continue;}if(file.size>MAX_FILE_BYTES){rejected.push(`${file.name}: exceeds 100 MB limit`);continue;}if(baseSelection.some(x=>x.file.name===file.name&&x.file.size===file.size&&x.file.lastModified===file.lastModified)||accepted.some(x=>x.name===file.name&&x.size===file.size&&x.lastModified===file.lastModified)){rejected.push(`${file.name}: already added`);continue;}if(baseSelection.reduce((s,x)=>s+x.file.size,0)+accepted.reduce((s,x)=>s+x.size,0)+file.size>MAX_JOB_BYTES){rejected.push(`${file.name}: total job size would exceed 150 MB`);continue;}accepted.push(file);}
 if(!info.multiple&&accepted.length)selectedFiles=[];accepted.forEach(file=>selectedFiles.push({id:nextId++,file}));renderFiles();if(rejected.length)setStatus(`${accepted.length} file(s) added. Not added: ${rejected.join("; ")}`,"error");else if(accepted.length)setStatus(`${accepted.length} file(s) ready. Review options, then process.`);fileInput.value="";}
function renderFiles(){const list=$("pdfFileList");list.replaceChildren();if(!selectedFiles.length){const p=document.createElement("p");p.className="pdf-file-help";p.textContent="No files selected yet.";list.append(p);return;}
 selectedFiles.forEach((item,index)=>{const row=document.createElement("div");row.className="pdf-file-row";const badge=document.createElement("span");badge.className="pdf-file-type";badge.textContent=activeTool==="imagesToPdf"?(item.file.name.toLowerCase().endsWith(".png")?"PNG":"JPG"):"PDF";const main=document.createElement("div");main.className="pdf-file-main";const title=document.createElement("div");title.className="pdf-file-name";title.title=item.file.name;title.textContent=item.file.name;const meta=document.createElement("div");meta.className="pdf-file-meta";meta.textContent=fmtBytes(item.file.size);main.append(title,meta);const actions=document.createElement("div");actions.className="pdf-file-actions";if(toolInfo[activeTool].multiple){const up=document.createElement("button");up.type="button";up.textContent="↑";up.title="Move file up";up.setAttribute("aria-label",`Move ${item.file.name} up`);up.disabled=index===0;up.dataset.fileMove=String(index);up.dataset.direction="-1";const down=document.createElement("button");down.type="button";down.textContent="↓";down.title="Move file down";down.setAttribute("aria-label",`Move ${item.file.name} down`);down.disabled=index===selectedFiles.length-1;down.dataset.fileMove=String(index);down.dataset.direction="1";actions.append(up,down);}const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.title="Remove file";remove.setAttribute("aria-label",`Remove ${item.file.name}`);remove.dataset.fileRemove=String(item.id);actions.append(remove);row.append(badge,main,actions);list.append(row);});}
function option(label,control,hint=""){return `<label class="pdf-option"><span>${label}</span>${control}${hint?`<small>${hint}</small>`:""}</label>`;}
function renderOptions(){const wrap=$("pdfOptions");let html="";if(activeTool==="split")html+=option("Page ranges to split",'<input id="optSplitRanges" type="text" value="" placeholder="1-3,4-6" spellcheck="false">',"Each comma-separated range creates a separate PDF. Update ranges to fit the selected document.");
 if(activeTool==="compress")html+=option("Compression preset",'<select id="optQuality"><option value="small">Smaller file</option><option value="balanced" selected>Balanced</option><option value="clear">Higher quality</option></select>',"All pages are rasterized. Use the original if selectable text, vector artwork or maximum quality matters.");
 if(activeTool==="unlock")html+=option("PDF password",'<input id="optUnlockPassword" type="password" autocomplete="current-password" maxlength="512" placeholder="Enter the existing PDF password">', "Password is used only in this browser session and is not saved or uploaded.")+'<label class="pdf-option" style="flex-direction:row;align-items:flex-start;font-weight:600"><input id="optUnlockAuthorised" type="checkbox" style="width:auto;min-height:0;margin-top:4px"><span>I own this PDF or have permission to remove its password protection.</span></label><div class="pdf-check-note"><span aria-hidden="true">!</span><span><strong>Important:</strong> this method preserves searchable text, page layout, links and form fields where supported. Rewriting a signed PDF invalidates its existing digital signatures. Keep the original.</span></div>';
 if(activeTool==="pdfToWord")html+=option("Pages to convert",'<input id="optConvertPages" type="text" value="all" placeholder="all or 1,3-5" spellcheck="false">',"Enter all or selected page numbers/ranges. Maximum 200 pages per conversion.")+'<div class="pdf-check-note"><span aria-hidden="true">ⓘ</span><span>Word output is editable text with page breaks. It does not reconstruct the original layout, images, fonts or complex tables. Scanned pages require OCR first.</span></div>';
 if(activeTool==="pdfToExcel")html+=option("Pages to convert",'<input id="optConvertPages" type="text" value="all" placeholder="all or 1,3-5" spellcheck="false">',"Enter all or selected page numbers/ranges. Maximum 200 pages per conversion.")+option("Column separation",'<select id="optExcelGap"><option value="10">Sensitive — 10 pt</option><option value="18" selected>Balanced — 18 pt</option><option value="28">Wide — 28 pt</option></select>',"Text blocks farther apart than this are written to separate Excel cells. Review the result against the PDF.")+'<div class="pdf-check-note"><span aria-hidden="true">ⓘ</span><span>Column positions are estimated from spacing; this is not a guaranteed table reconstruction. Scanned pages require OCR first.</span></div>';
 if(activeTool==="pdfToJpg")html+=option("Image quality",'<select id="optJpgQuality"><option value="0.78">Standard</option><option value="0.9" selected>High</option><option value="0.96">Very high</option></select>')+option("Resolution",'<select id="optJpgScale"><option value="1">Standard</option><option value="1.5" selected>High</option><option value="2">Very high</option></select>',"Higher resolution creates larger files and uses more memory.");
 if(activeTool==="imagesToPdf")html+=option("Page size",'<select id="optImagePageSize"><option value="a4" selected>A4</option><option value="letter">US Letter</option><option value="fit">Fit image to page</option></select>')+option("Page margin",'<select id="optImageMargin"><option value="0">No margin</option><option value="18" selected>Small</option><option value="36">Large</option></select>');
 if(activeTool==="rotate")html+=option("Pages to rotate",'<input id="optRotatePages" type="text" value="all" placeholder="all or 1,3-5" spellcheck="false">')+option("Rotation angle",'<select id="optRotateAngle"><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select>');
 if(activeTool==="pageNumbers")html+=option("Position",'<select id="optNumberPosition"><option value="bottom-center" selected>Bottom centre</option><option value="bottom-left">Bottom left</option><option value="bottom-right">Bottom right</option><option value="top-center">Top centre</option><option value="top-left">Top left</option><option value="top-right">Top right</option></select>')+`<div class="pdf-option-inline">${option("Starting number",'<input id="optNumberStart" type="number" min="0" max="999999" step="1" value="1">')}${option("Font size",'<select id="optNumberSize"><option value="8">8 pt</option><option value="10" selected>10 pt</option><option value="12">12 pt</option><option value="14">14 pt</option><option value="16">16 pt</option></select>')}</div>`+option("Number format",'<select id="optNumberFormat"><option value="plain">1</option><option value="page" selected>Page 1</option><option value="of">Page 1 of 10</option></select>');
 if(activeTool==="watermark")html+=option("Watermark text",'<input id="optWatermarkText" type="text" maxlength="80" value="CONFIDENTIAL" placeholder="e.g. DRAFT">')+`<div class="pdf-option-inline">${option("Text size",'<select id="optWatermarkSize"><option value="24">24 pt</option><option value="36" selected>36 pt</option><option value="48">48 pt</option><option value="60">60 pt</option></select>')}${option("Colour",'<select id="optWatermarkColor"><option value="gray" selected>Grey</option><option value="forest">Deep teal</option><option value="red">Red</option><option value="blue">Blue</option></select>')}</div>`+option("Opacity: <span id=\"opacityLabel\">18%</span>",'<input id="optWatermarkOpacity" type="range" min="5" max="60" value="18">')+option("Angle",'<select id="optWatermarkAngle"><option value="-45">-45°</option><option value="-30">-30°</option><option value="0">0°</option><option value="30">30°</option><option value="45" selected>45°</option></select>')+option("Character support",'<span style="display:block;font-weight:500;color:#65756e">Basic Latin text is supported by the built-in standard PDF font. Gujarati and other non-Latin scripts require a Unicode font and are not supported in this version.</span>');
 if(activeTool==="removePages")html+=option("Pages to remove",'<input id="optRemovePages" type="text" value="" placeholder="2,4-6" spellcheck="false">',"The remaining pages keep their existing order. At least one page must remain.");
 if(activeTool==="extractPages")html+=option("Pages to extract",'<input id="optExtractPages" type="text" value="" placeholder="1,3-5" spellcheck="false">',"Selected pages are combined into a single PDF in the order entered.");
 if(activeTool==="merge")html+='<div class="pdf-check-note"><span aria-hidden="true">↕</span><span>Use the up and down arrows beside each file to set the order in the merged PDF.</span></div>';
 if(["merge","split","rotate","pageNumbers","watermark","removePages","extractPages"].includes(activeTool))html+='<div class="pdf-check-note"><span aria-hidden="true">ⓘ</span><span>Some secured, damaged, unusually encoded or digitally signed PDFs may fail to process. Changes can invalidate a digital signature.</span></div>';
 if(activeTool==="compress")html+='<div class="pdf-check-note"><span aria-hidden="true">!</span><span><strong>Quality warning:</strong> compression converts each page to an image. Text search, copy/paste, vector sharpness and accessibility tags are not preserved.</span></div>';
 wrap.innerHTML=html;$("dropzoneHint").textContent=toolInfo[activeTool].multiple?(activeTool==="imagesToPdf"?"JPG and PNG images accepted · Multiple files can be selected":"PDF files accepted · Multiple files can be selected"):"Choose one PDF file";$("fileHelp").textContent=toolInfo[activeTool].help;const opacity=$("optWatermarkOpacity");if(opacity)opacity.addEventListener("input",()=>{const el=$("opacityLabel");if(el)el.textContent=opacity.value+"%";});}
function openTool(id){if(!toolInfo[id])return;activeTool=id;selectedFiles=[];if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}toolCards.forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.tool===id)));const info=toolInfo[id];$("workspaceTitle").textContent=info.title;$("workspaceDescription").textContent=info.desc;fileInput.accept=info.accept;fileInput.multiple=info.multiple;renderOptions();renderFiles();setStatus("");workspace.hidden=false;workspace.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});history.replaceState(null,"",`#${id}`);}
function closeTool(){workspace.hidden=true;activeTool=null;selectedFiles=[];toolCards.forEach(c=>c.setAttribute("aria-pressed","false"));if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}history.replaceState(null,"",location.pathname+location.search);}
function filterTools(){let visible=0;toolCards.forEach(card=>{const okCat=currentCategory==="all"||card.dataset.category===currentCategory;const source=(card.dataset.search+" "+card.innerText).toLowerCase();const okText=!currentSearch||source.includes(currentSearch);card.hidden=!(okCat&&okText);if(!card.hidden)visible++;});$("pdfEmpty").hidden=visible!==0;}
toolCards.forEach(card=>card.addEventListener("click",()=>openTool(card.dataset.tool)));
filterButtons.forEach(btn=>btn.addEventListener("click",()=>{currentCategory=btn.dataset.pdfFilter;filterButtons.forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));filterTools();}));
$("pdfSearch").addEventListener("input",()=>{currentSearch=$("pdfSearch").value.trim().toLowerCase();filterTools();});
$("closeWorkspace").addEventListener("click",closeTool);
fileInput.addEventListener("change",()=>addFiles([...fileInput.files]));
for(const type of ["dragenter","dragover"]){dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.add("dragover");});}
for(const type of ["dragleave","drop"]){dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.remove("dragover");});}
dropzone.addEventListener("drop",e=>addFiles([...e.dataTransfer.files]));
$("pdfFileList").addEventListener("click",e=>{const rm=e.target.closest("[data-file-remove]");if(rm){selectedFiles=selectedFiles.filter(x=>x.id!==Number(rm.dataset.fileRemove));renderFiles();setStatus("File removed. Review the remaining inputs before processing.");return;}const mv=e.target.closest("[data-file-move]");if(mv){const from=Number(mv.dataset.fileMove),to=from+Number(mv.dataset.direction);if(to>=0&&to<selectedFiles.length){[selectedFiles[from],selectedFiles[to]]=[selectedFiles[to],selectedFiles[from]];renderFiles();}}});
function parsePageList(value,count,{allowAll=false}={}){const raw=String(value||"").trim();if(allowAll&&raw.toLowerCase()==="all")return Array.from({length:count},(_,i)=>i);if(!raw)throw new Error("Enter page numbers or ranges.");const out=[];for(const part0 of raw.split(",")){const part=part0.trim();if(!part)throw new Error("There is an empty item in the page range.");const m=part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw new Error(`Invalid page range: ${part}. Use syntax like 1,3-5.`);const start=Number(m[1]),end=m[2]?Number(m[2]):start;if(start<1||end<start||end>count)throw new Error(`Page range ${part} is outside the valid range 1-${count}.`);for(let p=start;p<=end;p++)if(!out.includes(p-1))out.push(p-1);}return out;}
function parseSplitRanges(value,count){const raw=String(value||"").trim();if(!raw)throw new Error("Enter page ranges to split.");const groups=raw.split(",").map(s=>s.trim());const used=new Set();return groups.map(group=>{const m=group.match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw new Error(`Invalid split range: ${group}. Use syntax like 1-3,4-6.`);const a=Number(m[1]),b=m[2]?Number(m[2]):a;if(a<1||b<a||b>count)throw new Error(`Range ${group} is outside the valid range 1-${count}.`);const ix=[];for(let p=a;p<=b;p++){if(used.has(p))throw new Error(`Page ${p} appears in more than one split part.`);used.add(p);ix.push(p-1);}return {label:group,indices:ix};});}
const libraryPromises = new Map();
function loadLibraryScript(key, urls, globalName) {
 if (window[globalName]) return Promise.resolve(window[globalName]);
 if (libraryPromises.has(key)) return libraryPromises.get(key);
 const promise = (async () => {
  let lastError;
  for (const url of urls) {
   try {
    await new Promise((resolve, reject) => {
     const script = document.createElement("script");
     script.src = url; script.async = true;
     script.onload = resolve;
     script.onerror = () => { script.remove(); reject(new Error("Could not load " + url)); };
     document.head.append(script);
    });
    if (window[globalName]) return window[globalName];
    lastError = new Error("The loaded script did not expose " + globalName + ".");
   } catch (error) { lastError = error; }
  }
  throw new Error("A required PDF tool library could not load. Check your connection or content blocker, then reload the page. " + (lastError?.message || ""));
 })().catch(error => { libraryPromises.delete(key); throw error; });
 libraryPromises.set(key, promise);
 return promise;
}
async function pdfLib(){return loadLibraryScript("pdf-lib",["https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"],"PDFLib");}
let pdfJsModulePromise=null;async function pdfJs(){if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/pdf.worker.min.mjs";return window.pdfjsLib;}if(!pdfJsModulePromise){pdfJsModulePromise=(async()=>{const sources=[{main:"https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/pdf.min.mjs",worker:"https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/pdf.worker.min.mjs"},{main:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.4.299/pdf.min.mjs",worker:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.4.299/pdf.worker.min.mjs"}];let lastError;for(const source of sources){try{const lib=await import(source.main);lib.GlobalWorkerOptions.workerSrc=source.worker;return lib;}catch(error){lastError=error;}}throw new Error("The PDF rendering library could not load from either supported CDN. Check your connection or content blocker, then reload the page. "+(lastError?.message||""));})().catch(error=>{pdfJsModulePromise=null;throw error;});}return pdfJsModulePromise;}
async function zipLib(){return loadLibraryScript("jszip",["https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"],"JSZip");}
let qpdfToolkitPromise=null;
async function qpdfToolkit(){
 if(!qpdfToolkitPromise){
  qpdfToolkitPromise=(async()=>{
   const sources=[
    {module:"https://cdn.jsdelivr.net/npm/pdfstudio@0.4.0/dist/index.js",wasm:"https://cdn.jsdelivr.net/npm/pdfstudio@0.4.0/dist/wasm/qpdf.wasm"},
    {module:"https://unpkg.com/pdfstudio@0.4.0/dist/index.js",wasm:"https://unpkg.com/pdfstudio@0.4.0/dist/wasm/qpdf.wasm"}
   ];
   let lastError;
   for(const source of sources){
    try{
     const mod=await import(source.module);
     if(typeof mod.createPdfToolkit!=="function")throw new Error("The PDF decryption engine did not expose its toolkit API.");
     return await mod.createPdfToolkit({wasmUrl:source.wasm});
    }catch(error){lastError=error;}
   }
   throw new Error("The secure PDF decryption engine could not load from either CDN. Check your internet connection or content blocker, then reload the page. "+(lastError?.message||""));
  })().catch(error=>{qpdfToolkitPromise=null;throw error;});
 }
 return qpdfToolkitPromise;
}
// pdf.js 6 removed PDFDocumentProxy.destroy(); release the document through its loading task.
async function closeRenderedPdf(pdf){if(typeof pdf?.destroy==="function")return pdf.destroy();return pdf?.loadingTask?.destroy();}
async function loadRenderedPdf(file){const lib=await pdfJs();return lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),useSystemFonts:true,isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/standard_fonts/"}).promise;}

async function docxLib(){return loadLibraryScript("docx",["https://cdn.jsdelivr.net/npm/docx@9.16.2/dist/index.iife.js","https://unpkg.com/docx@9.16.2/dist/index.iife.js"],"docx");}
async function sheetJsLib(){return loadLibraryScript("sheetjs",["https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"],"XLSX");}
function joinPdfText(items){
 const ordered=[...items].sort((a,b)=>a.x-b.x);let output="",previous=null;
 for(const item of ordered){const value=String(item.str||"").replace(/\u0000/g,"");if(!value)continue;
  if(output&&previous){const gap=item.x-(previous.x+Math.max(0,previous.width));if(gap>Math.max(1.2,Math.min(5,item.height*0.14))&&!/\s$/.test(output)&&! /^\s/.test(value))output+=" ";}
  output+=value;previous=item;
 }
 return output.replace(/[ \t]+/g," ").trim();
}
function buildPdfTextRows(textItems){
 const items=textItems.filter(item=>typeof item.str==="string"&&item.str.trim()&&Array.isArray(item.transform)&&Number.isFinite(item.transform[4])&&Number.isFinite(item.transform[5])).map(item=>({str:item.str,x:Number(item.transform[4]),y:Number(item.transform[5]),width:Math.max(0,Number(item.width)||0),height:Math.max(0,Number(item.height)||0)})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const rows=[];
 for(const item of items){
  const tolerance=Math.max(2.1,Math.min(4.5,(item.height||8)*0.38));
  let row=rows[rows.length-1];
  if(!row||Math.abs(row.y-item.y)>tolerance){row={y:item.y,items:[item]};rows.push(row);}
  else{row.items.push(item);row.y=(row.y*(row.items.length-1)+item.y)/row.items.length;}
 }
 return rows.map(row=>{row.items.sort((a,b)=>a.x-b.x);return {items:row.items,text:joinPdfText(row.items)};}).filter(row=>row.text);
}
function splitPdfRowCells(items,gapThreshold){
 const cells=[];let current=[],previous=null;
 for(const item of [...items].sort((a,b)=>a.x-b.x)){
  if(previous&&item.x-(previous.x+previous.width)>gapThreshold){if(current.length)cells.push(joinPdfText(current));current=[];}
  current.push(item);previous=item;
 }
 if(current.length)cells.push(joinPdfText(current));
 return cells.filter(Boolean);
}
async function extractPdfTextPages(file,pageRange,onProgress=()=>{}){
 const pdf=await loadRenderedPdf(file);
 try{
  const indices=parsePageList(pageRange||"all",pdf.numPages,{allowAll:true});
  if(indices.length>MAX_TEXT_PAGES)throw new Error("Select no more than "+MAX_TEXT_PAGES+" pages for text conversion in one run.");
  const results=[];
  for(let index=0;index<indices.length;index++){
   const pageNumber=indices[index]+1;onProgress("Reading text from page "+pageNumber+" of "+pdf.numPages+"…");
   const page=await pdf.getPage(pageNumber);const content=await page.getTextContent();const rows=buildPdfTextRows(content.items||[]);
   results.push({pageNumber,rows});page.cleanup?.();
  }
  if(!results.some(page=>page.rows.length))throw new Error("No selectable text was found. This PDF appears to be scanned or image-only. Run it through the PRAVI OCR Workspace first, then convert the extracted workpaper.");
  return results;
 }finally{await pdf.destroy?.();}
}
async function createWordFromPdf(pages){
 const lib=await docxLib();if(!lib.Document||!lib.Paragraph||!lib.TextRun||!lib.Packer)throw new Error("The Word document library loaded but its browser API was unavailable.");
 const children=[];
 pages.forEach((page,index)=>{
  children.push(new lib.Paragraph({pageBreakBefore:index>0,spacing:{before:index?160:0,after:140},children:[new lib.TextRun({text:"Page "+page.pageNumber,bold:true,color:"073B36",font:"Arial",size:24})]}));
  if(!page.rows.length){children.push(new lib.Paragraph({children:[new lib.TextRun({text:"No selectable text detected on this page. It may contain a scanned image; use OCR before conversion.",italics:true,color:"8A5A36",font:"Arial",size:19})]}));return;}
  page.rows.forEach(row=>children.push(new lib.Paragraph({spacing:{after:80},children:[new lib.TextRun({text:row.text,font:"Arial",size:20})]})));
 });
 const doc=new lib.Document({sections:[{children:children}]});
 return lib.Packer.toBlob(doc);
}
async function createExcelFromPdf(file,pages,gapThreshold){
 const XLSX=await sheetJsLib();if(!XLSX.utils||!XLSX.write)throw new Error("The Excel workbook library loaded but its browser API was unavailable.");
 const workbook=XLSX.utils.book_new();const readMe=[
  ["PDF to Excel — extraction notes",""],
  ["Source file",file.name],
  ["Pages processed",pages.map(page=>page.pageNumber).join(", ")],
  ["Extraction method","PDF.js selectable-text layer"],
  ["Column detection","Text blocks separated by more than "+gapThreshold+" PDF points are placed in separate cells."],
  ["Review requirement","Column placement is estimated from page layout. Check every row, heading, date, amount, sign, total and blank cell against the original PDF before using it in accounting, audit or tax work."],
  ["Scanned pages","Image-only pages are not OCR-processed by this converter. Use the PRAVI OCR Workspace first."],
  ["Formatting","Original fonts, cell shading, merged cells, formulas and exact table geometry are not reconstructed."]
 ];
 XLSX.utils.book_append_sheet(workbook,XLSX.utils.aoa_to_sheet(readMe),"Read Me");
 const fullText=[["Page","Line","Extracted text"]];
 pages.forEach(page=>page.rows.forEach((row,index)=>fullText.push([page.pageNumber,index+1,row.text])));
 XLSX.utils.book_append_sheet(workbook,XLSX.utils.aoa_to_sheet(fullText),"Full Text");
 pages.forEach(page=>{
  const extracted=page.rows.map(row=>splitPdfRowCells(row.items,gapThreshold));
  const maxColumns=Math.max(1,...extracted.map(cells=>cells.length));
  const aoa=[["Row",...Array.from({length:maxColumns},(_,index)=>"Column "+(index+1))]];
  extracted.forEach((cells,index)=>aoa.push([index+1,...cells]));
  const sheet=XLSX.utils.aoa_to_sheet(aoa);
  sheet["!autofilter"]={ref:XLSX.utils.encode_range({s:{r:0,c:0},e:{r:Math.max(0,aoa.length-1),c:maxColumns}})};
  XLSX.utils.book_append_sheet(workbook,sheet,"Page "+page.pageNumber);
 });
 const bytes=XLSX.write(workbook,{bookType:"xlsx",type:"array",compression:true});
 return new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}

async function loadPdfDoc(file){const {PDFDocument}=await pdfLib();try{return await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:false});}catch(error){const message=String(error?.message||error||"");if(/encrypt|password-protect/i.test(message)){throw new Error(`The file "${file.name}" is encrypted or password-protected. For security, this tool will not bypass PDF protection. If you are authorised to edit it, open it in a trusted PDF app, enter the password, and save an unprotected copy, then try again. If you do not know the password, request an accessible copy from the sender.`);}throw error;}}
function blobPdf(bytes){return new Blob([bytes],{type:"application/pdf"});}
async function canvasJpeg(canvas,quality){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("The browser could not create a JPEG image from a page.")),"image/jpeg",quality));}
async function renderPage(pdf,pageNo,scale,quality=0.9){const p=await pdf.getPage(pageNo);const base=p.getViewport({scale:1});const realScale=Math.min(scale,2600/Math.max(base.width,base.height));const viewport=p.getViewport({scale:realScale});const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw new Error("Canvas rendering is unavailable in this browser.");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);await p.render({canvasContext:ctx,viewport,background:"#ffffff"}).promise;const blob=await canvasJpeg(canvas,quality);const dims={width:base.width,height:base.height};canvas.width=0;canvas.height=0;return {blob,dims};}
function fileFromType(file){return /\.png$/i.test(file.name)?"png":"jpg";}
async function createImagesPdf(files){const {PDFDocument}=await pdfLib();const pdf=await PDFDocument.create();const pageSize=$("optImagePageSize").value,margin=Number($("optImageMargin").value);let pageNum=0;for(const file of files){const bytes=await file.arrayBuffer();let img;if(fileFromType(file)==="png")img=await pdf.embedPng(bytes);else img=await pdf.embedJpg(bytes);let w,h,m=pageSize==="fit"?0:margin;if(pageSize==="a4"){w=595.28;h=841.89;}else if(pageSize==="letter"){w=612;h=792;}else{const ratio=Math.min(1,595.28/img.width,841.89/img.height);w=img.width*ratio;h=img.height*ratio;}const scale=Math.min((w-2*m)/img.width,(h-2*m)/img.height);if(scale<=0)throw new Error("Image margin is too large for the chosen page size.");const drawW=img.width*scale,drawH=img.height*scale;const page=pdf.addPage([w,h]);page.drawImage(img,{x:(w-drawW)/2,y:(h-drawH)/2,width:drawW,height:drawH});pageNum++;}return await pdf.save({useObjectStreams:true});}
function getColor(name){const {rgb}=window.PDFLib;if(name==="forest")return rgb(7/255,59/255,54/255);if(name==="red")return rgb(0.72,0.14,0.1);if(name==="blue")return rgb(0.1,0.3,0.62);return rgb(0.45,0.48,0.46);}
async function perform(){if(!activeTool)return;if(!selectedFiles.length){setStatus("Add the file or files required by this tool first.","error");return;}const info=toolInfo[activeTool];if(activeTool==="merge"&&selectedFiles.length<2){setStatus("Select at least two PDF files to merge.","error");return;}if(!info.multiple&&selectedFiles.length!==1){setStatus("Select exactly one input file for this tool.","error");return;}const total=selectedFiles.reduce((sum,x)=>sum+x.file.size,0);if(total>MAX_JOB_BYTES){setStatus("This job exceeds the 150 MB total limit. Remove some files and try again.","error");return;}const processButton=$("processPdf");processButton.disabled=true;processButton.textContent="Processing…";setStatus("Processing in your browser. Larger documents may take a little time.");try{let blob,name;const files=selectedFiles.map(x=>x.file);const base=basename(files[0].name);
 switch(activeTool){
 case "merge":{const {PDFDocument}=await pdfLib();const merged=await PDFDocument.create();for(let i=0;i<files.length;i++){setStatus(`Merging file ${i+1} of ${files.length}…`);const src=await loadPdfDoc(files[i]);const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(p=>merged.addPage(p));}blob=blobPdf(await merged.save({useObjectStreams:true}));name="pravi-merged.pdf";break;}
 case "split":{const src=await loadPdfDoc(files[0]);const groups=parseSplitRanges($("optSplitRanges").value,src.getPageCount());const JSZip=await zipLib();const zip=new JSZip();for(let i=0;i<groups.length;i++){setStatus(`Creating split part ${i+1} of ${groups.length}…`);const {PDFDocument}=await pdfLib();const dest=await PDFDocument.create();(await dest.copyPages(src,groups[i].indices)).forEach(p=>dest.addPage(p));const bytes=await dest.save({useObjectStreams:true});zip.file(`${base}_part_${String(i+1).padStart(2,"0")}_pages_${groups[i].label.replace(/[^0-9-]/g,"")}.pdf`,bytes);}blob=await zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:4}});name=`${base}-split-parts.zip`;break;}
 case "unlock":{const password=$("optUnlockPassword").value;if(!password)throw new Error("Enter the existing PDF password.");if(!$("optUnlockAuthorised").checked)throw new Error("Confirm that you own the PDF or are authorised to modify it.");setStatus("Loading the secure decryption engine…");const toolkit=await qpdfToolkit();setStatus("Decrypting the PDF while preserving its original document structure…");let bytes;try{bytes=await toolkit.unlock(files[0],{password});}catch(error){const msg=String(error?.message||error||"");if(/invalid password|password.*(required|incorrect)|password.*invalid/i.test(msg))throw new Error("The password was not accepted. Check the password and try again.");throw new Error("The PDF could not be decrypted. It may be damaged or use an unsupported encryption feature. "+msg);}if(!(bytes instanceof Uint8Array)||bytes.length<8||String.fromCharCode(...bytes.slice(0,5))!=="%PDF-")throw new Error("The decryption engine did not return a valid PDF. Your original file has not been changed.");blob=blobPdf(bytes);name=base+"-unlocked.pdf";break;}
 case "compress":{const quality=$("optQuality").value;const presets={small:{scale:0.85,jpeg:0.48},balanced:{scale:1.15,jpeg:0.65},clear:{scale:1.55,jpeg:0.84}};const preset=presets[quality];const pdf=await loadRenderedPdf(files[0]);if(pdf.numPages>MAX_RENDER_PAGES){await closeRenderedPdf(pdf);throw new Error(`This file has ${pdf.numPages} pages. Compression is capped at ${MAX_RENDER_PAGES} pages to limit browser memory use.`);}const {PDFDocument}=await pdfLib();const dest=await PDFDocument.create();for(let p=1;p<=pdf.numPages;p++){setStatus(`Compressing page ${p} of ${pdf.numPages}…`);const {blob:jpeg,dims}=await renderPage(pdf,p,preset.scale,preset.jpeg);const img=await dest.embedJpg(await jpeg.arrayBuffer());const page=dest.addPage([dims.width,dims.height]);page.drawImage(img,{x:0,y:0,width:dims.width,height:dims.height});}await closeRenderedPdf(pdf);const bytes=await dest.save({useObjectStreams:true});blob=blobPdf(bytes);name=`${base}-compressed.pdf`;break;}
 case "pdfToJpg":{const quality=Number($("optJpgQuality").value),scale=Number($("optJpgScale").value);const pdf=await loadRenderedPdf(files[0]);if(pdf.numPages>MAX_RENDER_PAGES){await closeRenderedPdf(pdf);throw new Error(`This file has ${pdf.numPages} pages. Image conversion is capped at ${MAX_RENDER_PAGES} pages to limit browser memory use.`);}const JSZip=await zipLib(),zip=new JSZip();for(let p=1;p<=pdf.numPages;p++){setStatus(`Converting page ${p} of ${pdf.numPages}…`);const {blob:jpeg}=await renderPage(pdf,p,scale,quality);zip.file(`${base}-page-${String(p).padStart(3,"0")}.jpg`,await jpeg.arrayBuffer());}await closeRenderedPdf(pdf);blob=await zip.generateAsync({type:"blob",compression:"STORE"});name=`${base}-pages-jpg.zip`;break;}
 case "pdfToWord":{
  const pages=await extractPdfTextPages(files[0],$("optConvertPages").value,message=>setStatus(message));
  const missing=pages.filter(page=>!page.rows.length).map(page=>page.pageNumber);
  blob=await createWordFromPdf(pages);name=base+"-converted.docx";
  if(missing.length)setStatus("Created Word text export. No selectable text was found on page(s) "+missing.join(", ")+ "; those pages are flagged in the document.");
  break;
 }
 case "pdfToExcel":{
  const pages=await extractPdfTextPages(files[0],$("optConvertPages").value,message=>setStatus(message));
  const gap=Number($("optExcelGap").value);blob=await createExcelFromPdf(files[0],pages,gap);name=base+"-extracted.xlsx";
  const missing=pages.filter(page=>!page.rows.length).map(page=>page.pageNumber);
  if(missing.length)setStatus("Created Excel workpaper. No selectable text was found on page(s) "+missing.join(", ")+ "; see the Read Me sheet and run OCR for those pages.");
  break;
 }
 case "imagesToPdf":{const bytes=await createImagesPdf(files);blob=blobPdf(bytes);name="pravi-images-to-pdf.pdf";break;}
 case "rotate":{const pdf=await loadPdfDoc(files[0]);const indices=parsePageList($("optRotatePages").value,pdf.getPageCount(),{allowAll:true});const angle=Number($("optRotateAngle").value);for(const i of indices){const page=pdf.getPage(i),current=page.getRotation().angle;page.setRotation(window.PDFLib.degrees(((current+angle)%360+360)%360));}blob=blobPdf(await pdf.save({useObjectStreams:true}));name=`${base}-rotated.pdf`;break;}
 case "pageNumbers":{const pdf=await loadPdfDoc(files[0]);const {StandardFonts}=await pdfLib();const font=await pdf.embedFont(StandardFonts.Helvetica),size=Number($("optNumberSize").value),start=Number($("optNumberStart").value),pos=$("optNumberPosition").value,format=$("optNumberFormat").value;if(!Number.isInteger(start)||start<0||start>999999)throw new Error("Starting number must be an integer between 0 and 999,999.");const count=pdf.getPageCount(),margin=24;pdf.getPages().forEach((page,i)=>{const n=start+i,text=format==="of"?`Page ${n} of ${start+count-1}`:format==="page"?`Page ${n}`:String(n),dims=page.getSize(),w=font.widthOfTextAtSize(text,size);let x=(dims.width-w)/2,y=margin;if(pos.endsWith("left"))x=margin;if(pos.endsWith("right"))x=dims.width-w-margin;if(pos.startsWith("top"))y=dims.height-margin-size;page.drawText(text,{x:Math.max(0,x),y:Math.max(0,y),size,font,color:window.PDFLib.rgb(0.25,0.29,0.27)});});blob=blobPdf(await pdf.save({useObjectStreams:true}));name=`${base}-numbered.pdf`;break;}
 case "watermark":{const text=$("optWatermarkText").value.trim();if(!text)throw new Error("Enter watermark text.");if(!/^[\x20-\x7E]+$/.test(text))throw new Error("Watermark text currently supports basic Latin characters only. Remove emoji or non-Latin characters and try again.");const pdf=await loadPdfDoc(files[0]);const {StandardFonts,degrees}=await pdfLib();const font=await pdf.embedFont(StandardFonts.HelveticaBold),size=Number($("optWatermarkSize").value),opacity=Number($("optWatermarkOpacity").value)/100,angle=Number($("optWatermarkAngle").value),color=getColor($("optWatermarkColor").value);for(const page of pdf.getPages()){const dims=page.getSize(),width=font.widthOfTextAtSize(text,size);page.drawText(text,{x:Math.max(6,(dims.width-width)/2),y:dims.height/2,size,font,color,opacity,rotate:degrees(angle)});}blob=blobPdf(await pdf.save({useObjectStreams:true}));name=`${base}-watermarked.pdf`;break;}
 case "removePages":{const pdf=await loadPdfDoc(files[0]);const totalPages=pdf.getPageCount(),toRemove=new Set(parsePageList($("optRemovePages").value,totalPages));if(toRemove.size>=totalPages)throw new Error("You cannot remove every page. At least one page must remain.");for(let i=totalPages-1;i>=0;i--)if(toRemove.has(i))pdf.removePage(i);blob=blobPdf(await pdf.save({useObjectStreams:true}));name=`${base}-pages-removed.pdf`;break;}
 case "extractPages":{const src=await loadPdfDoc(files[0]);const indices=parsePageList($("optExtractPages").value,src.getPageCount());const dest=(await pdfLib()).PDFDocument;const result=await dest.create();(await result.copyPages(src,indices)).forEach(p=>result.addPage(p));blob=blobPdf(await result.save({useObjectStreams:true}));name=`${base}-extracted-pages.pdf`;break;}
 default:throw new Error("Unknown PDF tool.");
 }
 const inputSize=total,outputSize=blob.size;let message=`Done. Created ${name} (${fmtBytes(outputSize)}).`;if(activeTool==="compress"){const delta= inputSize?Math.round((1-outputSize/inputSize)*100):0;message+=delta>0?` File size reduced by about ${delta}%.`:` Output is ${Math.abs(delta)}% larger than the input; try a smaller-file preset or keep the original.`;message+=" This is an image-based PDF; text search and selection are not preserved.";}if(activeTool==="pdfToWord")message+=" Text and page breaks are reconstructed; original layout, images, fonts and exact table formatting are not retained.";if(activeTool==="pdfToExcel")message+=" Column breaks are estimated from text spacing. Review all extracted data against the original before use.";setSuccess(message,blob,name);
 }catch(error){console.warn("PRAVI PDF tool notice:",error);setStatus(error&&error.message?error.message:"The operation could not be completed. Try another file or a different browser.","error");}finally{const passwordField=$("optUnlockPassword");if(passwordField)passwordField.value="";processButton.disabled=false;processButton.innerHTML='Process PDF <span aria-hidden="true">→</span>';}}
$("processPdf").addEventListener("click",perform);
// Support links from a direct hash such as pdf-tools.html#merge.
const initial=location.hash.slice(1);if(toolInfo[initial])openTool(initial);
})();
