import { test, expect } from "@playwright/test";

test("GSTR-2B reconciliation classifies matched, variance and missing invoices", async ({ page }) => {
  await page.goto("gst-reconciliation.html");
  await page.waitForFunction(() => Boolean(window.XLSX), null, { timeout: 15000 });

  const gstr2b = [
    "GSTIN of Supplier,Invoice Number,Invoice Date,Taxable Value,Integrated Tax,Central Tax,State/UT Tax",
    "27ABCDE1234F1Z5,INV-001,01-04-2026,10000,1800,0,0",
    "27ABCDE1234F1Z5,INV-002,02-04-2026,5000,900,0,0",
    "27ABCDE1234F1Z5,INV-004,04-04-2026,2000,360,0,0"
  ].join("\n");
  const purchaseRegister = [
    "GSTIN,Invoice No,Date,Taxable Amount,IGST,CGST,SGST",
    "27ABCDE1234F1Z5,INV-001,01-04-2026,10000,1800,0,0",
    "27ABCDE1234F1Z5,INV-002,02-04-2026,5100,918,0,0",
    "27ABCDE1234F1Z5,INV-003,03-04-2026,3000,540,0,0"
  ].join("\n");

  await page.locator("#g2bFile").setInputFiles({
    name: "sample-gstr2b.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(gstr2b)
  });
  await expect(page.locator("#loadStatus")).toContainText("sample-gstr2b.csv");
  await page.locator("#prFile").setInputFiles({
    name: "sample-purchase-register.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(purchaseRegister)
  });
  await expect(page.locator("#mappingArea")).toBeVisible();
  await expect(page.locator("#mapStatus")).not.toContainText("Map the required field");

  await page.locator("#runRecon").click();
  await expect(page.locator("#resultArea")).toBeVisible();
  await expect(page.locator("#summaryText")).toContainText("1 row(s) matched");
  const results = await page.locator("#resultRows").innerText();
  expect(results).toContain("Matched");
  expect(results).toContain("Value variance");
  expect(results).toContain("Only in GSTR-2B");
  expect(results).toContain("Only in purchase register");
});


test("GSTR-2B reconciliation reads real XLSX workbooks and exports an exception report", async ({ page }) => {
  await page.goto("gst-reconciliation.html");
  await page.waitForFunction(() => Boolean(window.XLSX), null, { timeout: 20000 });

  const createWorkbook = async rows => Buffer.from(await page.evaluate(data => {
    const workbook = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(workbook, window.XLSX.utils.aoa_to_sheet(data), "Invoices");
    return Array.from(window.XLSX.write(workbook, { bookType: "xlsx", type: "array" }));
  }, rows));

  const gstr2b = await createWorkbook([
    ["GSTIN of Supplier", "Invoice Number", "Invoice Date", "Taxable Value", "Integrated Tax", "Central Tax", "State/UT Tax"],
    ["27ABCDE1234F1Z5", "XLSX-001", "01-04-2026", 10000, 1800, 0, 0],
    ["27ABCDE1234F1Z5", "XLSX-002", "02-04-2026", 5000, 900, 0, 0]
  ]);
  const purchaseRegister = await createWorkbook([
    ["GSTIN", "Invoice No", "Date", "Taxable Amount", "IGST", "CGST", "SGST"],
    ["27ABCDE1234F1Z5", "XLSX-001", "01-04-2026", 10000, 1800, 0, 0],
    ["27ABCDE1234F1Z5", "XLSX-002", "02-04-2026", 5200, 936, 0, 0],
    ["27ABCDE1234F1Z5", "XLSX-003", "03-04-2026", 3000, 540, 0, 0]
  ]);

  await page.locator("#g2bFile").setInputFiles({
    name: "synthetic-gstr2b.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: gstr2b
  });
  await expect(page.locator("#loadStatus")).toContainText("synthetic-gstr2b.xlsx");
  await page.locator("#prFile").setInputFiles({
    name: "synthetic-purchase-register.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: purchaseRegister
  });
  await expect(page.locator("#mappingArea")).toBeVisible();
  await expect(page.locator("#mapStatus")).not.toContainText("Map the required field");

  await page.locator("#runRecon").click();
  await expect(page.locator("#resultArea")).toBeVisible();
  await expect(page.locator("#summaryText")).toContainText("1 row(s) matched");
  const results = await page.locator("#resultRows").innerText();
  expect(results).toContain("Matched");
  expect(results).toContain("Value variance");
  expect(results).toContain("Only in purchase register");

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#exportRecon").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("PRAVI_GSTR2B_purchase_register_reconciliation.csv");
  const report = (await download.path()) && require("node:fs").readFileSync(await download.path(), "utf8");
  expect(report).toContain("XLSX-001");
  expect(report).toContain("Value variance");
});
