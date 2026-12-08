import { test, expect } from "@playwright/test";
import fs from "node:fs";

function makePdf(label) {
  const stream = "BT\n/F1 18 Tf\n50 200 Td\n(" + label + ") Tj\nET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + Buffer.byteLength(stream, "ascii") + " >>\nstream\n" + stream + "\nendstream"
  ];
  let output = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(output, "ascii"));
    output += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xrefOffset = Buffer.byteLength(output, "ascii");
  output += "xref\n0 6\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index++) {
    output += String(offsets[index]).padStart(10, "0") + " 00000 n \n";
  }
  output += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  return Buffer.from(output, "ascii");
}


function makePdfWithStream(stream) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 300] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + Buffer.byteLength(stream, "ascii") + " >>\nstream\n" + stream + "\nendstream"
  ];
  let output = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(output, "ascii"));
    output += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xrefOffset = Buffer.byteLength(output, "ascii");
  output += "xref\n0 6\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index++) {
    output += offsets[index].toString().padStart(10, "0") + " 00000 n \n";
  }
  output += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  return Buffer.from(output, "ascii");
}

function makePdfTable() {
  const rows = [
    ["50", "260", "Date"], ["190", "260", "Narration"], ["440", "260", "Amount"],
    ["50", "235", "01-04-2026"], ["190", "235", "Opening balance"], ["440", "235", "1500.00"],
    ["50", "210", "02-04-2026"], ["190", "210", "Sales receipt"], ["440", "210", "2750.00"]
  ];
  const stream = rows.map(row => "BT /F1 10 Tf " + row[0] + " " + row[1] + " Td (" + row[2] + ") Tj ET").join("\n");
  return makePdfWithStream(stream);
}

test("PDF workspace merges two valid one-page PDFs into a two-page download", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("pdf-tools.html");
  await page.locator('[data-tool="merge"]').click();
  await expect(page.locator("#pdfWorkspace")).toBeVisible();
  await page.locator("#pdfFiles").setInputFiles([
    { name: "first.pdf", mimeType: "application/pdf", buffer: makePdf("PRAVI PDF ONE") },
    { name: "second.pdf", mimeType: "application/pdf", buffer: makePdf("PRAVI PDF TWO") }
  ]);
  await expect(page.locator("#processPdf")).toBeEnabled();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#processPdf").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("pravi-merged.pdf");
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const bytes = fs.readFileSync(filePath);
  expect(bytes.length).toBeGreaterThan(100);
  const pageCount = await page.evaluate(async input => {
    const document = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return document.getPageCount();
  }, [...bytes]);
  expect(pageCount).toBe(2);
});


test("PDF to Word exports selectable text into an editable DOCX", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("pdf-tools.html");
  await page.locator('[data-tool="pdfToWord"]').click();
  await page.locator("#pdfFiles").setInputFiles({ name: "word-source.pdf", mimeType: "application/pdf", buffer: makePdf("PRAVI WORD EXPORT") });
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#processPdf").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("word-source-converted.docx");
  const bytes = fs.readFileSync(await download.path());
  const documentXml = await page.evaluate(async input => {
    const zip = await window.JSZip.loadAsync(new Uint8Array(input));
    return zip.file("word/document.xml").async("string");
  }, [...bytes]);
  expect(documentXml).toContain("PRAVI WORD EXPORT");
});

test("PDF to Excel exports page-level extracted rows and full text", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("pdf-tools.html");
  await page.locator('[data-tool="pdfToExcel"]').click();
  await page.locator("#pdfFiles").setInputFiles({ name: "statement.pdf", mimeType: "application/pdf", buffer: makePdfTable() });
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#processPdf").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("statement-extracted.xlsx");
  const bytes = fs.readFileSync(await download.path());
  const workbook = await page.evaluate(input => {
    const wb = window.XLSX.read(new Uint8Array(input), { type: "array" });
    return {
      sheets: wb.SheetNames,
      fullText: window.XLSX.utils.sheet_to_json(wb.Sheets["Full Text"], { header: 1 }),
      pageRows: window.XLSX.utils.sheet_to_json(wb.Sheets["Page 1"], { header: 1 })
    };
  }, [...bytes]);
  expect(workbook.sheets).toContain("Read Me");
  expect(workbook.fullText.flat().join(" ")).toContain("Sales receipt");
  expect(workbook.pageRows.flat().join(" ")).toContain("2750.00");
});
