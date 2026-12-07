import { test, expect } from "@playwright/test";

test("service portfolio leads with startup compliance and finance leadership", async ({ page }) => {
  await page.goto("services.html");
  const cards = page.locator(".service-card");
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toContainText("Startup & corporate compliance");
  await expect(cards.nth(1)).toContainText("Virtual CFO & finance leadership");
  await expect(cards.nth(2)).toContainText("Accounting & management reporting");
  await expect(cards.nth(3)).toContainText("Tax and regulatory compliance");
  await expect(page.locator("main")).toContainText("ROC and governance records");
});

test("resources page uses practical guide positioning, not a generic checklist pitch", async ({ page }) => {
  await page.goto("resources.html");
  await expect(page.locator("main")).toContainText("startup entity and ROC compliance");
  await expect(page.locator("main")).toContainText("management reporting");
});

test("enquiry service choices follow PRAVI's primary service hierarchy", async ({ page }) => {
  await page.goto("contact.html");
  const serviceSelect = page.locator(".contact-form-react select").first();
  await expect(serviceSelect).toBeVisible();
  const options = await serviceSelect.locator("option").allTextContents();
  expect(options.slice(1, 5)).toEqual([
    "Startup, LLP & company compliance",
    "Corporate records and ROC support",
    "Virtual CFO & finance leadership",
    "Accounting, bookkeeping & MIS"
  ]);
});
