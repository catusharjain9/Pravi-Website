import { test, expect } from "@playwright/test";

test("React Insights renders published static CMS articles with crawlable links", async ({ page }) => {
  await page.route("**/assets/published-articles-index.json", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify([{
      slug: "cms-static-seo-test",
      title: "CMS Static SEO Test Article",
      summary: "A published article rendered as static HTML.",
      category: "Startup compliance",
      filename: "insight-cms-static-seo-test.html"
    }])
  }));
  await page.goto("insights.html");
  const card = page.locator(".resource-card-react").filter({ hasText: "CMS Static SEO Test Article" });
  await expect(card).toBeVisible();
  await expect(card.locator("a")).toHaveAttribute("href", /insight-cms-static-seo-test\.html/);
});
