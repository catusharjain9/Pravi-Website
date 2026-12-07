import { test, expect } from "@playwright/test";

test("GST calculator produces a reproducible intra-state invoice breakdown", async ({ page }) => {
  await page.goto("tax-calculators.html");
  await page.locator("#gstAmount").fill("10000");
  await page.locator("#gstMode").selectOption("exclusive");
  await page.locator("#gstRate").selectOption("18");
  await page.locator("#gstSupply").selectOption("intra");
  await page.locator("#calcGst").click();
  const result = page.locator("#gstResult");
  await expect(result).toContainText("Taxable value");
  await expect(result).toContainText("10,000");
  await expect(result).toContainText("GST (18%)");
  await expect(result).toContainText("CGST");
  await expect(result).toContainText("SGST");
  await expect(result).toContainText("11,800");
});

test("13-week cash-flow planner loads a complete illustrative scenario", async ({ page }) => {
  await page.goto("cashflow-planner.html");
  await page.locator("#fillSample").click();
  await expect(page.locator("#cashStatus")).toContainText("Illustrative sample loaded");
  await expect(page.locator("#cashRows tr")).toHaveCount(13);
  await expect(page.locator("#scenarioRows tr")).toHaveCount(13);
  await expect(page.locator("#cashSummary")).not.toBeEmpty();
});

test("monthly MIS generator builds a report from its sample dataset", async ({ page }) => {
  await page.goto("mis-generator.html");
  await page.locator("#loadSample").click();
  await page.locator("#generateReport").click();
  await expect(page.locator("#inputStatus")).toContainText("Report generated");
  await expect(page.locator("#reportPane")).toBeVisible();
  await expect(page.locator("#reportTitle")).toContainText("Illustrative Sample Entity");
  await expect(page.locator("#metrics")).not.toBeEmpty();
});

test("compliance tracker saves and restores a browser-local obligation", async ({ page }) => {
  await page.goto("compliance-tracker.html");
  await page.locator("#client").fill("PRAVI E2E Sample Private Limited");
  await page.locator("#obligation").fill("Annual compliance review — test record");
  await page.locator("#period").fill("FY 2026-27");
  await page.locator("#dueDate").fill("2026-12-31");
  await page.locator("#owner").fill("Finance team");
  await page.locator("#saveTask").click();
  await expect(page.locator("#formStatus")).toContainText("Compliance item added");
  await expect(page.locator("#taskRows")).toContainText("PRAVI E2E Sample Private Limited");
  await page.reload();
  await expect(page.locator("#taskRows")).toContainText("Annual compliance review — test record");
});
