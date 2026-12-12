import { test, expect } from "@playwright/test";

const releaseRoutes = [
  "./", "about.html", "services.html", "who-we-help.html", "virtual-cfo.html",
  "startup-support.html", "direct-tax.html", "gst-compliance.html", "accounting-mis.html",
  "business-advisory.html", "resources.html", "insights.html", "contact.html", "privacy.html",
  "guide-startup-compliance.html", "guide-virtual-cfo.html", "guide-gst-reconciliation.html",
  "guide-monthly-mis.html", "article-13-week-cashflow.html",
  "article-first-90-days-accounting.html", "article-gst-purchase-reconciliation.html",
  "article-monthly-mis-review.html", "tools.html", "gst-reconciliation.html",
  "tax-calculators.html", "depreciation-calculator.html", "depreciation-register.html",
  "currency-converter.html", "cashflow-planner.html", "mis-generator.html",
  "compliance-tracker.html", "pdf-tools.html", "ocr-tools.html", "pdf-tools-licenses.html"
];

test("public routes meet the release-readiness accessibility and SEO baseline", async ({ page }) => {
  const findings = [];

  for (const route of releaseRoutes) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("main").first(), "Missing main landmark on " + route).toBeVisible();
    await expect(page.locator("main h1").first(), "The route heading should finish rendering on " + route).toBeVisible();

    const audit = await page.evaluate(() => {
      const visible = (element) => {
        const style = getComputedStyle(element);
        return style.display !== "none" &&
          style.visibility !== "hidden" &&
          Number(style.opacity) !== 0 &&
          element.getClientRects().length > 0;
      };
      const visibleMain = [...document.querySelectorAll("main")].filter(visible);
      const visibleH1 = [...document.querySelectorAll("main h1")].filter(visible);
      const imagesWithoutAlt = [...document.images]
        .filter(image => !image.hasAttribute("alt"))
        .map(image => image.currentSrc || image.src);
      const unnamedLinks = [...document.querySelectorAll("a[href]")]
        .filter(visible)
        .filter(link => {
          const imageAlt = [...link.querySelectorAll("img")].map(image => image.getAttribute("alt") || "").join(" ").trim();
          return !(
            link.getAttribute("aria-label") ||
            link.getAttribute("aria-labelledby") ||
            link.getAttribute("title") ||
            link.textContent.trim() ||
            imageAlt
          );
        })
        .map(link => link.outerHTML.slice(0, 180));
      const unnamedButtons = [...document.querySelectorAll("button")]
        .filter(visible)
        .filter(button => !(
          button.getAttribute("aria-label") ||
          button.getAttribute("aria-labelledby") ||
          button.getAttribute("title") ||
          button.innerText.trim()
        ))
        .map(button => button.outerHTML.slice(0, 180));
      const unlabelledFields = [...document.querySelectorAll('input:not([type="hidden"]),select,textarea')]
        .filter(visible)
        .filter(field => !(
          field.labels?.length ||
          field.getAttribute("aria-label") ||
          field.getAttribute("aria-labelledby") ||
          field.getAttribute("title")
        ))
        .map(field => field.outerHTML.slice(0, 180));
      const unsafeBlankLinks = [...document.querySelectorAll('a[target="_blank"]')]
        .filter(link => {
          const rel = new Set((link.getAttribute("rel") || "").toLowerCase().split(/\s+/));
          return !rel.has("noopener") || !rel.has("noreferrer");
        })
        .map(link => link.href);
      const skipLink = document.querySelector("a.skip-link");
      const skipTarget = skipLink?.getAttribute("href")?.startsWith("#")
        ? document.getElementById(skipLink.getAttribute("href").slice(1))
        : null;

      return {
        lang: document.documentElement.lang,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || "",
        canonical: document.querySelector('link[rel="canonical"]')?.href || "",
        visibleMainCount: visibleMain.length,
        visibleH1Count: visibleH1.length,
        imagesWithoutAlt,
        unnamedLinks,
        unnamedButtons,
        unlabelledFields,
        unsafeBlankLinks,
        hasSkipLink: Boolean(skipLink),
        skipTargetExists: Boolean(skipTarget)
      };
    });

    if (
      audit.lang !== "en" ||
      audit.title.length <= 10 ||
      audit.description.length <= 20 ||
      !audit.canonical.startsWith("https://") ||
      audit.visibleMainCount !== 1 ||
      audit.visibleH1Count !== 1 ||
      audit.imagesWithoutAlt.length ||
      audit.unnamedLinks.length ||
      audit.unnamedButtons.length ||
      audit.unlabelledFields.length ||
      audit.unsafeBlankLinks.length ||
      !audit.hasSkipLink ||
      !audit.skipTargetExists
    ) {
      findings.push({ route, audit });
    }
  }

  expect(findings, JSON.stringify(findings, null, 2)).toEqual([]);
});

test("skip navigation is the first keyboard stop on React and standalone tool pages", async ({ page }) => {
  for (const route of ["./", "contact.html", "tools.html", "gst-reconciliation.html", "pdf-tools.html", "ocr-tools.html", "pdf-tools-licenses.html"]) {
    await page.goto(route);
    await page.keyboard.press("Tab");
    const skip = page.locator("a.skip-link");
    await expect(skip, "Skip link should receive first focus on " + route).toBeFocused();
    const targetId = (await skip.getAttribute("href")).slice(1);
    await page.keyboard.press("Enter");
    await expect(page.locator("#" + targetId), "Skip link should move focus to main content on " + route).toBeFocused();
  }
});

test("primary navigation identifies the active section and opens the enquiry journey", async ({ page }) => {
  await page.goto("services.html");
  await expect(page.locator('#main-navigation a[aria-current="page"]')).toHaveText("Services");

  await page.getByRole("link", { name: /Discuss your requirement/ }).first().click();
  await expect(page).toHaveURL(/contact\.html$/);
  await expect(page.getByRole("heading", { name: /Tell us what you’re building/ })).toBeVisible();
});

test("unknown routes display a non-indexable page-not-found response", async ({ page }) => {
  await page.goto("unlisted-release-readiness-check");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page).toHaveTitle("Page not found | PRAVI Business Advisors LLP");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
});

test("contact form prepares the correct WhatsApp enquiry without sending automatically", async ({ page }) => {
  await page.addInitScript(() => {
    window.__praviWindowOpen = null;
    window.open = (url, target, features) => {
      window.__praviWindowOpen = { url: String(url), target, features };
      return null;
    };
  });

  await page.goto("contact.html");
  await page.locator('input[name="name"]').fill("Release Test Founder");
  await page.locator('input[name="email"]').fill("founder@example.com");
  await page.locator('select[name="service"]').selectOption({ label: "Virtual CFO & finance leadership" });
  await page.locator(".contact-form-react details > summary").click();
  await page.locator('input[name="organisation"]').fill("Example Ventures Private Limited");
  await page.locator('textarea[name="message"]').fill("We need a monthly MIS and a rolling cash-flow forecast for management review.");
  await page.locator(".consent-react input[type=checkbox]").check();
  await page.getByRole("button", { name: /Continue to WhatsApp/ }).click();

  const opened = await page.evaluate(() => window.__praviWindowOpen);
  expect(opened).not.toBeNull();
  expect(opened.url).toMatch(/^https:\/\/wa\.me\/919173121611\?text=/);
  expect(opened.target).toBe("_blank");
  expect(opened.features).toContain("noopener");

  const message = new URL(opened.url).searchParams.get("text");
  expect(message).toContain("Name: Release Test Founder");
  expect(message).toContain("Email: founder@example.com");
  expect(message).toContain("Service: Virtual CFO & finance leadership");
  expect(message).toContain("Business: Example Ventures Private Limited");
  expect(message).toContain("Requirement: We need a monthly MIS and a rolling cash-flow forecast for management review.");
  await expect(page).toHaveURL(/contact\.html$/);
});
