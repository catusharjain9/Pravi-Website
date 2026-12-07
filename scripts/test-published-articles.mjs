import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  decodeFirestoreValue,
  decodeFirestoreDocument,
  slugify,
  escapeHtml,
  renderArticleText,
  buildArticlePage,
  generatePublishedArticles
} from "./generate-published-articles.mjs";

assert.equal(decodeFirestoreValue({ stringValue: "published" }), "published");
assert.equal(decodeFirestoreValue({ integerValue: "42" }), 42);
assert.deepEqual(decodeFirestoreValue({ arrayValue: { values: [{ stringValue: "a" }, { booleanValue: true }] } }), ["a", true]);
assert.deepEqual(decodeFirestoreValue({ mapValue: { fields: { status: { stringValue: "published" } } } }), { status: "published" });
const decoded = decodeFirestoreDocument({
  name: "projects/demo/databases/(default)/documents/articles/doc-1",
  fields: { title: { stringValue: "Test article" }, status: { stringValue: "published" } }
});
assert.equal(decoded.id, "doc-1");
assert.equal(decoded.title, "Test article");
assert.equal(slugify("Quarterly Governance & ROC Review"), "quarterly-governance-roc-review");
assert.equal(escapeHtml("<script>"), "&lt;script&gt;");
assert.ok(renderArticleText("## Controls\n\n- Owner\n- Evidence").includes("<ul><li>Owner</li><li>Evidence</li></ul>"));
assert.ok(!renderArticleText("<script>alert(1)</script>").includes("<script>"));

const template = fs.readFileSync(new URL("../article.html", import.meta.url), "utf8");
const canonical = "https://catusharjain9.github.io/Pravi-Website/insight-quarterly-governance.html";
const page = buildArticlePage(template, {
  title: "Quarterly Governance Review",
  summary: "A practical governance review.",
  category: "Startup compliance",
  author: "PRAVI Business Advisors LLP",
  content: "## Governance records\n\nKeep board and statutory records organised.\n\n<script>alert('x')</script>",
  status: "published",
  publishedAt: "2026-12-01T00:00:00Z"
}, "quarterly-governance", canonical, "https://catusharjain9.github.io/Pravi-Website/assets/img/social-card.svg");
assert.ok(page.includes("<title>Quarterly Governance Review | PRAVI Business Advisors LLP</title>"));
assert.ok(page.includes('name="robots" content="index,follow"'));
assert.ok(page.includes('rel="canonical" href="' + canonical + '"'));
assert.ok(!page.includes("article-cms.js"));
assert.ok(page.includes("&lt;script&gt;alert"));
assert.ok(page.includes('"@type":"Article"'));

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "pravi-static-articles-"));
try {
  fs.mkdirSync(path.join(tempRoot, "dist", "assets"), { recursive: true });
  fs.mkdirSync(path.join(tempRoot, "assets", "js"), { recursive: true });
  fs.writeFileSync(path.join(tempRoot, "package.json"), '{ "type": "module" }\\n');
  fs.copyFileSync(new URL("../article.html", import.meta.url), path.join(tempRoot, "dist", "article.html"));
  fs.writeFileSync(
    path.join(tempRoot, "assets", "js", "firebase-config.js"),
    'export const firebaseConfig = { apiKey: "test-public-key", projectId: "demo-pravi-test" };\n'
  );
  const index = await generatePublishedArticles({
    root: tempRoot,
    articles: [
      {
        id: "published-1",
        slug: "quarterly-governance",
        status: "published",
        title: "Quarterly Governance Review",
        summary: "A practical governance review.",
        category: "Startup compliance",
        content: "## Governance records\n\nKeep the records organised.",
        publishedAt: "2026-12-01T00:00:00Z"
      },
      {
        id: "draft-1",
        slug: "unpublished-draft",
        status: "draft",
        title: "Private draft",
        content: "This must not be published."
      },
      {
        id: "empty-1",
        slug: "empty-article",
        status: "published",
        title: "Empty article",
        content: " "
      }
    ]
  });
  assert.equal(index.length, 1);
  assert.equal(index[0].filename, "insight-quarterly-governance.html");
  assert.ok(fs.existsSync(path.join(tempRoot, "dist", "insight-quarterly-governance.html")));
  assert.ok(!fs.existsSync(path.join(tempRoot, "dist", "insight-unpublished-draft.html")));
  const writtenIndex = JSON.parse(fs.readFileSync(path.join(tempRoot, "dist", "assets", "published-articles-index.json"), "utf8"));
  assert.deepEqual(writtenIndex.map(item => item.slug), ["quarterly-governance"]);
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Published CMS article tests passed: Firestore decoding, slug safety, HTML escaping, static metadata, published-only generation and index output.");
