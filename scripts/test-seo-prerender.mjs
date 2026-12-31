import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const base = "https://catusharjain9.github.io/Pravi-Website/";
const routes = [
  "/", "about.html", "services.html", "virtual-cfo.html", "startup-support.html", "roc-compliance.html",
  "direct-tax.html", "gst-compliance.html", "accounting-mis.html", "business-advisory.html",
  "resources.html", "insights.html", "contact.html", "privacy.html", "who-we-help.html",
  "guide-startup-compliance.html", "guide-virtual-cfo.html", "guide-gst-reconciliation.html",
  "guide-monthly-mis.html", "article-13-week-cashflow.html",
  "article-first-90-days-accounting.html", "article-gst-purchase-reconciliation.html",
  "article-monthly-mis-review.html"
];

for (const route of routes) {
  const file = path.join(dist, route === "/" ? "index.html" : route);
  assert.ok(fs.existsSync(file), `Missing prerendered route: ${route}`);
  const html = fs.readFileSync(file, "utf8");
  assert.match(html, /<title>[^<]{10,}<[/]title>/i, `Missing page title: ${route}`);
  assert.ok(html.includes("<main") && html.includes("<h1"), `Missing static H1 content: ${route}`);
  assert.match(html, /<meta[^>]+name="description"[^>]+content="[^"]{20,}"/i, `Missing description: ${route}`);
  assert.match(html, /<meta[^>]+property="og:image"[^>]+content="https:/i, `Missing social image: ${route}`);
  assert.match(html, /<meta[^>]+name="twitter:card"[^>]+content="summary_large_image"/i, `Missing Twitter card: ${route}`);
  const expected = route === "/" ? base : new URL(route, base).href;
  assert.ok(html.includes(`href="${expected}"`), `Incorrect canonical URL for ${route}`);
}
const privacy = fs.readFileSync(path.join(dist, "privacy.html"), "utf8");
assert.match(privacy, /name="robots"[^>]+content="noindex,follow"/i, "Privacy draft must remain noindex");
const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<[/]loc>/g)].map((match) => match[1]);
assert.ok(urls.length >= 29, "Sitemap is missing expected public routes/tools");
assert.equal(new Set(urls).size, urls.length, "Sitemap contains duplicate URLs");
assert.ok(urls.every((url) => url.startsWith(base)), "Sitemap contains an off-site URL");
const cmsIndexPath = path.join(dist, "assets", "published-articles-index.json");
assert.ok(fs.existsSync(cmsIndexPath), "Published CMS article index is missing");
const cmsIndex = JSON.parse(fs.readFileSync(cmsIndexPath, "utf8"));
assert.ok(Array.isArray(cmsIndex), "Published CMS article index must be an array");
for (const article of cmsIndex) {
  const articleFile = path.join(dist, article.filename);
  assert.ok(fs.existsSync(articleFile), "Static CMS article page is missing: " + article.filename);
  assert.ok(urls.includes(new URL(article.filename, base).href), "Static CMS article is missing from sitemap: " + article.filename);
  const articleHtml = fs.readFileSync(articleFile, "utf8");
  assert.match(articleHtml, /name="robots"[^>]+content="index,follow"/i, "Published CMS article must be indexable");
  assert.ok(!articleHtml.includes("article-cms.js"), "Static CMS article must not depend on client-side document lookup");
}

assert.ok(!sitemap.includes("privacy.html") && !sitemap.includes("admin.html"), "Private/draft pages must not be indexed");
assert.ok(!urls.some(url => url.endsWith("/office-print.html")), "Noindex Office Print gateway must not appear in the sitemap");
assert.ok(urls.some(url => url.endsWith("/pdf-tools-licenses.html")), "Public PDF library notices must remain discoverable");
const officePrint = fs.readFileSync(path.join(dist, "office-print.html"), "utf8");
assert.match(officePrint, /name="robots"[^>]+content="noindex,nofollow"/i, "Office Print gateway must remain noindex,nofollow");
const robots = fs.readFileSync(path.join(dist, "robots.txt"), "utf8");
assert.ok(robots.includes(`Sitemap: ${new URL("sitemap.xml", base).href}`), "robots.txt sitemap directive is missing");
console.log(`SEO prerender checks passed: ${routes.length} static React pages and ${urls.length} public sitemap URLs.`);
