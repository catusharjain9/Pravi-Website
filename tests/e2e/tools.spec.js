import { test, expect } from "@playwright/test";

const workpapers = [
  "ocr-tools.html",
  "gst-reconciliation.html",
  "tax-calculators.html",
  "depreciation-calculator.html",
  "currency-converter.html",
  "cashflow-planner.html",
  "mis-generator.html",
  "compliance-tracker.html",
  "pdf-tools.html",
  "depreciation-register.html"
];

test.describe("Specialist finance workpapers", () => {
  for (const route of workpapers) {
    test(`loads ${route} without a browser runtime exception`, async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response, `No document response for ${route}`).not.toBeNull();
      expect(response.status(), `Unexpected HTTP status for ${route}`).toBe(200);
      await expect(page.locator("main h1").first()).toBeVisible();
      await expect(page).not.toHaveTitle("");
      await page.waitForTimeout(250);
      expect(pageErrors, `Uncaught browser errors on ${route}`).toEqual([]);
    });
  }

  test("Tools hub exposes all nine primary workpapers", async ({ page }) => {
    await page.goto("tools.html", { waitUntil: "domcontentloaded" });
    for (const route of workpapers.slice(0, 9)) {
      await expect(page.locator(`a[href="${route}"]`).first(), `Missing Tools hub link: ${route}`).toBeAttached();
    }
  });
});
