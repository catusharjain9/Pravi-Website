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


function makePdfPages(labels) {
  const count = labels.length;
  const fontId = count + 3;
  const firstContentId = count + 4;
  const kids = labels.map((_, index) => `${index + 3} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${kids}] /Count ${count} >>`
  ];

  labels.forEach((label, index) => {
    const pageId = index + 3;
    const contentId = firstContentId + index;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
  });
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

  labels.forEach((label) => {
    const safeLabel = String(label).replace(/[\\\\()]/g, "\\\\$&");
    const stream = `BT /F1 18 Tf 40 200 Td (${safeLabel}) Tj ET\\n`;
    objects.push(
      `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\\nstream\\n${stream}endstream`
    );
  });

  let output = "%PDF-1.4\\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(output, "ascii"));
    output += `${index + 1} 0 obj\\n${object}\\nendobj\\n`;
  });
  const xrefOffset = Buffer.byteLength(output, "ascii");
  output += `xref\\n0 ${objects.length + 1}\\n0000000000 65535 f \\n`;
  for (let index = 1; index < offsets.length; index++) {
    output += offsets[index].toString().padStart(10, "0") + " 00000 n \\n";
  }
  output += `trailer\\n<< /Size ${objects.length + 1} /Root 1 0 R >>\\nstartxref\\n${xrefOffset}\\n%%EOF`;
  return Buffer.from(output, "ascii");
}

async function downloadPdf(page, tool, file = makePdfPages(["PRAVI PAGE ONE", "PRAVI PAGE TWO"]), filename = "sample.pdf", configure) {
  await page.goto("pdf-tools.html");
  await page.locator(`[data-tool="${tool}"]`).click();
  await page.locator("#pdfFiles").setInputFiles({ name: filename, mimeType: "application/pdf", buffer: file });
  if (configure) await configure(page);
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#processPdf").click();
  return downloadPromise;
}

test("PDF Split creates one valid PDF for each requested range", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "split", makePdfPages(["SPLIT PAGE ONE", "SPLIT PAGE TWO"]), "split-source.pdf", async p => {
    await p.locator("#optSplitRanges").fill("1,2");
  });
  expect(download.suggestedFilename()).toBe("split-source-split-parts.zip");
  const bytes = fs.readFileSync(await download.path());
  const details = await page.evaluate(async input => {
    const zip = await window.JSZip.loadAsync(new Uint8Array(input));
    const names = Object.keys(zip.files).filter(name => name.endsWith(".pdf"));
    const counts = [];
    for (const name of names) {
      const pdfBytes = await zip.file(name).async("uint8array");
      const pdf = await window.PDFLib.PDFDocument.load(pdfBytes);
      counts.push(pdf.getPageCount());
    }
    return { names, counts };
  }, [...bytes]);
  expect(details.names).toHaveLength(2);
  expect(details.counts).toEqual([1, 1]);
});

test("PDF Rotate changes the selected page rotation", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "rotate", makePdfPages(["ROTATE CHECK"]), "rotate-source.pdf", async p => {
    await p.locator("#optRotatePages").fill("1");
    await p.locator("#optRotateAngle").selectOption("90");
  });
  expect(download.suggestedFilename()).toBe("rotate-source-rotated.pdf");
  const bytes = fs.readFileSync(await download.path());
  const angle = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPage(0).getRotation().angle;
  }, [...bytes]);
  expect(angle).toBe(90);
});

test("PDF Remove pages retains the requested remaining page count", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "removePages", makePdfPages(["KEEP THIS PAGE", "REMOVE THIS PAGE"]), "remove-source.pdf", async p => {
    await p.locator("#optRemovePages").fill("2");
  });
  expect(download.suggestedFilename()).toBe("remove-source-pages-removed.pdf");
  const bytes = fs.readFileSync(await download.path());
  const count = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPageCount();
  }, [...bytes]);
  expect(count).toBe(1);
});

test("PDF Extract pages creates a document with only the selected page", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "extractPages", makePdfPages(["FIRST PAGE", "SECOND PAGE"]), "extract-source.pdf", async p => {
    await p.locator("#optExtractPages").fill("2");
  });
  expect(download.suggestedFilename()).toBe("extract-source-extracted-pages.pdf");
  const bytes = fs.readFileSync(await download.path());
  const count = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPageCount();
  }, [...bytes]);
  expect(count).toBe(1);
});

test("PDF page numbering produces a valid numbered PDF", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "pageNumbers", makePdfPages(["NUMBER PAGE"]), "number-source.pdf", async p => {
    await p.locator("#optNumberStart").fill("7");
    await p.locator("#optNumberFormat").selectOption("page");
    await p.locator("#optNumberPosition").selectOption("bottom-right");
  });
  expect(download.suggestedFilename()).toBe("number-source-numbered.pdf");
  const bytes = fs.readFileSync(await download.path());
  const count = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPageCount();
  }, [...bytes]);
  expect(count).toBe(2);
});

test("PDF watermark produces a valid marked copy", async ({ page }) => {
  test.setTimeout(90000);
  const download = await downloadPdf(page, "watermark", makePdfPages(["WATERMARK PAGE"]), "watermark-source.pdf", async p => {
    await p.locator("#optWatermarkText").fill("PRAVI REVIEW COPY");
    await p.locator("#optWatermarkOpacity").fill("25");
  });
  expect(download.suggestedFilename()).toBe("watermark-source-watermarked.pdf");
  const bytes = fs.readFileSync(await download.path());
  const count = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPageCount();
  }, [...bytes]);
  expect(count).toBe(2);
});

test("PDF compression creates a valid image-based PDF copy", async ({ page }) => {
  test.setTimeout(120000);
  const download = await downloadPdf(page, "compress", makePdfPages(["COMPRESS THIS PAGE"]), "compress-source.pdf", async p => {
    await p.locator("#optQuality").selectOption("small");
  });
  expect(download.suggestedFilename()).toBe("compress-source-compressed.pdf");
  const bytes = fs.readFileSync(await download.path());
  const info = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return { count: pdf.getPageCount(), size: input.length };
  }, [...bytes]);
  expect(info.count).toBe(2);
  expect(info.size).toBeGreaterThan(100);
});

test("PDF to JPG exports page images in a ZIP archive", async ({ page }) => {
  test.setTimeout(120000);
  const download = await downloadPdf(page, "pdfToJpg", makePdfPages(["IMAGE PAGE ONE", "IMAGE PAGE TWO"]), "jpg-source.pdf", async p => {
    await p.locator("#optJpgScale").selectOption("1");
    await p.locator("#optJpgQuality").selectOption("0.78");
  });
  expect(download.suggestedFilename()).toBe("jpg-source-pages-jpg.zip");
  const bytes = fs.readFileSync(await download.path());
  const files = await page.evaluate(async input => {
    const zip = await window.JSZip.loadAsync(new Uint8Array(input));
    const names = Object.keys(zip.files).filter(name => name.endsWith(".jpg"));
    const signatures = [];
    for (const name of names) {
      const data = await zip.file(name).async("uint8array");
      signatures.push([data[0], data[1], data[data.length - 2], data[data.length - 1]]);
    }
    return { names, signatures };
  }, [...bytes]);
  expect(files.names).toHaveLength(2);
  for (const signature of files.signatures) expect(signature).toEqual([255, 216, 255, 217]);
});

test("JPG to PDF combines supported image files into a valid PDF", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("pdf-tools.html");
  await page.locator('[data-tool="imagesToPdf"]').click();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S9sAAAAASUVORK5CYII=", "base64");
  await page.locator("#pdfFiles").setInputFiles({ name: "single-pixel.png", mimeType: "image/png", buffer: png });
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#processPdf").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("pravi-images-to-pdf.pdf");
  const bytes = fs.readFileSync(await download.path());
  const count = await page.evaluate(async input => {
    const pdf = await window.PDFLib.PDFDocument.load(new Uint8Array(input));
    return pdf.getPageCount();
  }, [...bytes]);
  expect(count).toBe(1);
});

test("PDF unlock requires an existing password and an authorisation acknowledgement", async ({ page }) => {
  await page.goto("pdf-tools.html");
  await page.locator('[data-tool="unlock"]').click();
  await page.locator("#pdfFiles").setInputFiles({ name: "protected-source.pdf", mimeType: "application/pdf", buffer: makePdf("PROTECTED FILE") });
  await page.locator("#processPdf").click();
  await expect(page.locator("#pdfStatus")).toContainText("Enter the existing PDF password.");
  await page.locator("#optUnlockPassword").fill("sample-password");
  await page.locator("#processPdf").click();
  await expect(page.locator("#pdfStatus")).toContainText("Confirm that you own the PDF or are authorised to modify it.");
});
