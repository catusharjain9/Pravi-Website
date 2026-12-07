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
