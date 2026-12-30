import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const exists = (file) => fs.existsSync(new URL(`../${file}`, import.meta.url));

// These are the nine client-facing workpaper entry points. Office Print is
// intentionally outside this inventory and is not modified by this test.
const tools = [
  { page: "ocr-tools.html", engine: "assets/js/pravi-ocr.js" },
  { page: "gst-reconciliation.html", engine: "assets/js/gst-reconciliation.js" },
  { page: "tax-calculators.html", engine: "assets/js/tax-calculators.js" },
  { page: "depreciation-calculator.html", engine: "assets/js/depreciation-calculator.js" },
  { page: "currency-converter.html", engine: "assets/js/currency-converter.js" },
  { page: "cashflow-planner.html", engine: "assets/js/cashflow-planner.js" },
  { page: "mis-generator.html", engine: "assets/js/mis-generator.js" },
  { page: "compliance-tracker.html", engine: "assets/js/compliance-tracker.js" },
  { page: "pdf-tools.html", engine: "assets/js/pdf-tools.js" }
];
const hub = read("tools.html");

for (const tool of tools) {
  assert.ok(exists(tool.page), `Missing public workpaper page: ${tool.page}`);
  assert.ok(exists(tool.engine), `Missing tool engine: ${tool.engine}`);
  const page = read(tool.page);
  assert.ok(page.includes("<title>") && page.includes("</title>"), `Missing page title: ${tool.page}`);
  assert.ok(page.includes("<h1") && page.includes("</h1>"), `Missing primary heading: ${tool.page}`);
  assert.ok(page.includes(tool.engine), `${tool.page} does not load its expected engine`);
  assert.ok(hub.includes(tool.page), `Tools hub no longer links to ${tool.page}`);
}

// The fixed-asset register is an additional retained workpaper, separate
// from the nine primary Tools-hub entries.
assert.ok(exists("depreciation-register.html"), "Fixed-asset depreciation register page missing");
assert.ok(exists("assets/js/depreciation-register.js"), "Fixed-asset depreciation register engine missing");
assert.ok(read("depreciation-register.html").includes("assets/js/depreciation-register.js"), "Depreciation register page does not load its engine");

console.log(`Tool coverage passed: ${tools.length} primary workpapers and the additional depreciation register.`);

const pdfPage = read("pdf-tools.html");
const pdfEngine = read("assets/js/pdf-tools.js");
for (const feature of ["pdfToWord", "pdfToExcel"]) {
  assert.ok(pdfPage.includes(`data-tool="${feature}"`), `Missing PDF tool card: ${feature}`);
  assert.ok(pdfEngine.includes(`${feature}:{title:`), `Missing PDF tool definition: ${feature}`);
  assert.ok(pdfEngine.includes(`case "${feature}"`), `Missing PDF tool processor: ${feature}`);
}
assert.ok(pdfPage.includes("pdf-tools-licenses.html"), "PDF library notices must be linked from the workspace");
console.log("PDF conversion coverage passed: PDF to Word and PDF to Excel are listed, wired and linked to library notices.");

const ocrEngine = read("assets/js/pravi-ocr.js");
assert.ok(
  ocrEngine.includes("https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"),
  "OCR Excel export must use the patched official SheetJS CDN build"
);
assert.ok(
  !ocrEngine.includes("xlsx@0.18.5"),
  "Vulnerable legacy SheetJS 0.18.5 must not be used by OCR export"
);
console.log("OCR export dependency coverage passed: official SheetJS 0.20.3 CDN is configured.");

for (const feature of [
  "merge", "split", "unlock", "compress", "pdfToJpg", "pdfToWord",
  "pdfToExcel", "imagesToPdf", "rotate", "pageNumbers", "watermark",
  "removePages", "extractPages"
]) {
  assert.ok(pdfPage.includes(`data-tool="${feature}"`), `Missing PDF workspace card: ${feature}`);
  assert.ok(pdfEngine.includes(`case "${feature}"`), `Missing PDF operation processor: ${feature}`);
}
console.log("PDF operation coverage passed: all 13 workspace actions have cards and processing cases.");

// pdf.js 6 has no PDFDocumentProxy.destroy(); calling it broke Compress PDF and PDF to JPG.
assert.ok(!/await pdf\.destroy\(\)/.test(pdfEngine), "PDF workspace must release pdf.js documents through closeRenderedPdf, not pdf.destroy()");
assert.ok(pdfEngine.includes("loadingTask?.destroy()"), "closeRenderedPdf must fall back to the pdf.js loading task");
console.log("PDF teardown coverage passed: rendered documents are released through the pdf.js loading task.");
