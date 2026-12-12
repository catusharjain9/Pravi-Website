import { test, expect } from "@playwright/test";

const criticalRoutes = [
  "./",
  "services.html",
  "contact.html",
  "tools.html",
  "gst-reconciliation.html",
  "pdf-tools.html",
  "ocr-tools.html",
  "cashflow-planner.html",
  "mis-generator.html",
  "compliance-tracker.html"
];

test.describe("Cross-browser route resilience", () => {
  for (const route of criticalRoutes) {
    test(`serves ${route} without runtime or viewport failures`, async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response, `No document response for ${route}`).not.toBeNull();
      expect(response.status(), `Unexpected HTTP status for ${route}`).toBe(200);

      await expect(page.locator("body")).toBeVisible();
      await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
        "content",
        /width=device-width/i
      );

      const title = (await page.title()).trim();
      expect(title.length, `Missing document title for ${route}`).toBeGreaterThan(0);

      for (const viewport of [
        { width: 1365, height: 900 },
        { width: 375, height: 812 }
      ]) {
        await page.setViewportSize(viewport);
        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth
        }));

        expect(
          dimensions.document,
          `Document overflow at ${viewport.width}px on ${route}: ${JSON.stringify(dimensions)}`
        ).toBeLessThanOrEqual(dimensions.viewport + 1);
        expect(
          dimensions.body,
          `Body overflow at ${viewport.width}px on ${route}: ${JSON.stringify(dimensions)}`
        ).toBeLessThanOrEqual(dimensions.viewport + 1);
      }

      expect(pageErrors, `Uncaught page errors on ${route}`).toEqual([]);
    });
  }
});
