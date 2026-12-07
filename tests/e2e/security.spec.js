import { test, expect } from "@playwright/test";

const protectedRoutes = [
  "index.html",
  "services.html",
  "resources.html",
  "insights.html",
  "currency-converter.html",
  "ocr-tools.html",
  "pdf-tools.html"
];

test.describe("GitHub Pages-compatible security policy", () => {
  for (const route of protectedRoutes) {
    test(`does not block required resources on ${route}`, async ({ page }) => {
      await page.addInitScript(() => {
        window.__praviCspViolations = [];
        document.addEventListener("securitypolicyviolation", event => {
          window.__praviCspViolations.push({
            directive: event.violatedDirective,
            blocked: event.blockedURI,
            source: event.sourceFile
          });
        });
      });
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await page.waitForTimeout(500);
      const violations = await page.evaluate(() => window.__praviCspViolations || []);
      expect(violations, JSON.stringify(violations)).toEqual([]);
    });
  }
});
