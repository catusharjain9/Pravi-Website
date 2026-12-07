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
