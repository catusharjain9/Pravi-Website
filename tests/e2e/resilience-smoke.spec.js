import { test, expect } from "@playwright/test";

test.describe("site-wide resilience smoke checks", () => {
  test("home page serves a document with viewport metadata", async ({ page }) => {
    const response = await page.goto("/");
    expect(response, "home page should return an HTTP response").not.toBeNull();
    expect(response.status()).toBeLessThan(400);
    await expect(page.locator("body")).toBeVisible();

    const viewport = page.locator('meta[name="viewport"]');
    await expect(viewport).toHaveAttribute("content", /width=device-width/i);
    await expect(page).toHaveTitle(/.+/);
  });

  test("home page does not raise uncaught JavaScript exceptions", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));

    await page.goto("/");
    await page.waitForLoadState("networkidle").catch(() => {});
    expect(pageErrors, "uncaught browser exceptions").toEqual([]);
  });

  test("primary document layout remains usable at mobile and desktop widths", async ({ page }) => {
    for (const width of [375, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto("/");
      expect(response.status(), `home page status at ${width}px`).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();
      await expect(page.locator("meta[name='viewport']")).toHaveCount(1);
    }
  });
});
