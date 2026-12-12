import { test, expect } from "@playwright/test";
import fs from "node:fs";

function makeSearchablePdf(label) {
  const stream = "BT /F1 18 Tf 40 200 Td (" + label.replace(/[\\\\()]/g, "\\\\$&") + ") Tj ET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + Buffer.byteLength(stream, "ascii") + " >>\nstream\n" + stream + "endstream"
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

test("OCR extracts selectable PDF text directly and exports a structured Excel workpaper", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("ocr-tools.html");
  await page.locator("#ocr-files").setInputFiles({
    name: "synthetic-digital-statement.pdf",
    mimeType: "application/pdf",
    buffer: makeSearchablePdf("PRAVI OCR DIGITAL TEXT SAMPLE")
  });
  await expect(page.locator("#ocr-file-count")).toContainText("1 file(s) selected");
  await page.locator("#ocr-run").click();
  await expect(page.locator("#ocr-results")).toBeVisible({ timeout: 60000 });
  await expect(page.locator("#ocr-page-list")).toContainText("Digital text");
  await expect(page.locator("#ocr-detail-text")).toContainText("PRAVI OCR DIGITAL TEXT SAMPLE");
  await expect(page.locator("#ocr-progress-label")).toContainText("Completed");

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#ocr-download-xlsx").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^PRAVI-OCR-Workpaper-\\d{4}-\\d{2}-\\d{2}\\.xlsx$/);

  const bytes = fs.readFileSync(await download.path());
  const workbook = await page.evaluate(input => {
    const parsed = window.XLSX.read(new Uint8Array(input), { type: "array" });
    return {
      sheets: parsed.SheetNames,
      pageResults: window.XLSX.utils.sheet_to_json(parsed.Sheets["Page Results"], { header: 1 }).flat().join(" "),
      lineDetails: window.XLSX.utils.sheet_to_json(parsed.Sheets["Line Details"], { header: 1 }).flat().join(" ")
    };
  }, [...bytes]);
  expect(workbook.sheets).toEqual(["Page Results", "Line Details", "Review Queue"]);
  expect(workbook.pageResults).toContain("PRAVI OCR DIGITAL TEXT SAMPLE");
  expect(workbook.lineDetails).toContain("PRAVI OCR DIGITAL TEXT SAMPLE");
});
