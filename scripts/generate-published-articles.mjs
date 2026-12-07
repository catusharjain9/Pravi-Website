import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function decodeFirestoreValue(value) {
  if (!value || typeof value !== "object") return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(decodeFirestoreValue);
  if ("mapValue" in value) {
    return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decodeFirestoreValue(item)]));
  }
  return null;
}

export function decodeFirestoreDocument(document) {
  const fields = Object.fromEntries(
    Object.entries(document.fields || {}).map(([key, value]) => [key, decodeFirestoreValue(value)])
  );
  const id = String(document.name || "").split("/").pop();
  return { id, ...fields };
}

export function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export function renderArticleText(raw) {
  return String(raw || "").split(/\n\s*\n/).map(block => {
    const lines = block.split("\n");
    if (/^###\s/.test(lines[0])) {
      const heading = escapeHtml(lines.shift().replace(/^###\s/, ""));
      return "<h3>" + heading + "</h3>" + lines.map(line => "<p>" + escapeHtml(line) + "</p>").join("");
    }
    if (/^##\s/.test(lines[0])) {
      const heading = escapeHtml(lines.shift().replace(/^##\s/, ""));
      return "<h2>" + heading + "</h2>" + lines.map(line => "<p>" + escapeHtml(line) + "</p>").join("");
    }
    if (lines.every(line => /^\s*[-*]\s+/.test(line))) {
      return "<ul>" + lines.map(line => "<li>" + escapeHtml(line.replace(/^\s*[-*]\s+/, "")) + "</li>").join("") + "</ul>";
    }
    return "<p>" + lines.map(escapeHtml).join("<br>") + "</p>";
  }).join("");
}

function setMeta(html, attribute, value, tag) {
  const pattern = new RegExp('<meta\\b(?=[^>]*' + attribute + '="' + value + '")[^>]*>', 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace(/<\/head>/i, tag + "\n</head>");
}

export function buildArticlePage(template, article, slug, canonical, socialImage) {
  const title = String(article.title || "PRAVI Insights").trim();
  const seoTitle = String(article.seoTitle || title + " | PRAVI Business Advisors LLP").slice(0, 180);
  const description = String(article.seoDescription || article.summary || "Practical business finance and compliance guidance from PRAVI Business Advisors LLP.").replace(/\s+/g, " ").slice(0, 160);
  const category = String(article.category || "PRAVI Insights");
  const author = String(article.author || "PRAVI Business Advisors LLP");
  const reviewed = String(article.reviewed || "");
  const publishedAt = article.publishedAt && !Number.isNaN(Date.parse(article.publishedAt)) ? new Date(article.publishedAt).toISOString() : "";
  const updatedAt = article.updatedAt && !Number.isNaN(Date.parse(article.updatedAt)) ? new Date(article.updatedAt).toISOString() : publishedAt;
  const articleHtml = renderArticleText(article.content || "");

  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/i, "<title>" + escapeHtml(seoTitle) + "</title>");
  html = html.replace(/<h1 id="article-title"[^>]*>[\s\S]*?<\/h1>/i, '<h1 id="article-title">' + escapeHtml(title) + "</h1>");
  html = html.replace(/<p id="article-category"[^>]*>[\s\S]*?<\/p>/i, '<p id="article-category" class="eyebrow">' + escapeHtml(category) + "</p>");
  html = html.replace(/<p id="article-meta"[^>]*>[\s\S]*?<\/p>/i, '<p id="article-meta" class="muted">' + escapeHtml([author ? "By " + author : "", reviewed ? "Last reviewed " + reviewed : ""].filter(Boolean).join(" · ")) + "</p>");
  html = html.replace(/<div id="article-content"[^>]*>[\s\S]*?<\/div>/i, '<div id="article-content" class="cms-body">' + articleHtml + "</div>");
  html = html.replace(/<script\b[^>]*assets\/js\/article-cms\.js[^>]*><\/script>/i, "");
  html = html.replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="index,follow" id="dynamic-robots">');
  html = html.replace(/<link rel="canonical"[^>]*>/i, '<link rel="canonical" href="' + escapeHtml(canonical) + '">');
  html = setMeta(html, "name", "description", '<meta name="description" content="' + escapeHtml(description) + '">');
  html = setMeta(html, "property", "og:title", '<meta property="og:title" content="' + escapeHtml(seoTitle) + '">');
  html = setMeta(html, "property", "og:description", '<meta property="og:description" content="' + escapeHtml(description) + '">');
  html = setMeta(html, "property", "og:type", '<meta property="og:type" content="article">');
  html = setMeta(html, "property", "og:url", '<meta property="og:url" content="' + escapeHtml(canonical) + '">');
  html = setMeta(html, "property", "og:image", '<meta property="og:image" content="' + escapeHtml(socialImage) + '">');
  html = setMeta(html, "name", "twitter:card", '<meta name="twitter:card" content="summary_large_image">');
  html = setMeta(html, "name", "twitter:title", '<meta name="twitter:title" content="' + escapeHtml(seoTitle) + '">');
  html = setMeta(html, "name", "twitter:description", '<meta name="twitter:description" content="' + escapeHtml(description) + '">');
  html = setMeta(html, "name", "twitter:image", '<meta name="twitter:image" content="' + escapeHtml(socialImage) + '">');

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    mainEntityOfPage: canonical,
    image: [socialImage],
    author: { "@type": "Organization", name: author },
    publisher: {
      "@type": "Organization",
      name: "PRAVI Business Advisors LLP",
      logo: { "@type": "ImageObject", url: new URL("assets/img/pravi-approved-lockup.webp", new URL("./", canonical)).href }
    },
    articleSection: category
  };
  if (publishedAt) schema.datePublished = publishedAt;
  if (updatedAt) schema.dateModified = updatedAt;
  const jsonLd = JSON.stringify(schema).replace(/</g, "\\u003c");
  html = html.replace(/<\/head>/i, '<script type="application/ld+json">' + jsonLd + "</script>\n</head>");
  return html;
}

async function fetchPublishedArticles(config) {
  const endpoint = "https://firestore.googleapis.com/v1/projects/" +
    encodeURIComponent(config.projectId) +
    "/databases/(default)/documents:runQuery?key=" + encodeURIComponent(config.apiKey);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "articles" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "status" },
            op: "EQUAL",
            value: { stringValue: "published" }
          }
        },
        orderBy: [{ field: { fieldPath: "publishedAt" }, direction: "DESCENDING" }],
        limit: 100
      }
    }),
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error("Firestore public published-article query returned HTTP " + response.status + ": " + detail);
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("Firestore runQuery returned an unexpected response shape.");
  return rows.filter(row => row.document).map(row => decodeFirestoreDocument(row.document)).filter(article => article.status === "published");
}

async function fetchPublishedArticlesWithAdmin(serviceAccountJson, expectedProjectId) {
  const serviceAccount = JSON.parse(serviceAccountJson);
  if (!serviceAccount.project_id || serviceAccount.project_id !== expectedProjectId) {
    throw new Error("Firebase service-account project_id does not match the website Firebase project.");
  }
  const [{ initializeApp, cert, getApps }, { getFirestore }] = await Promise.all([
    import("firebase-admin/app"),
    import("firebase-admin/firestore")
  ]);
  const appName = "pravi-static-cms-build";
  const app = getApps().find(item => item.name === appName) ||
    initializeApp({ credential: cert(serviceAccount), projectId: expectedProjectId }, appName);
  const snapshot = await getFirestore(app)
    .collection("articles")
    .where("status", "==", "published")
    .orderBy("publishedAt", "desc")
    .limit(100)
    .get();
  return snapshot.docs.map(document => {
    const article = { id: document.id, ...document.data() };
    for (const field of ["publishedAt", "updatedAt"]) {
      if (article[field] && typeof article[field].toDate === "function") {
        article[field] = article[field].toDate().toISOString();
      }
    }
    return article;
  }).filter(article => article.status === "published");
}

export async function generatePublishedArticles(options = {}) {
  const root = options.root || process.cwd();
  const dist = path.join(root, "dist");
  const templatePath = path.join(dist, "article.html");
  const indexPath = path.join(dist, "assets", "published-articles-index.json");
  fs.mkdirSync(path.dirname(indexPath), { recursive: true });
  const index = [];

  if (!fs.existsSync(templatePath)) {
    fs.writeFileSync(indexPath, "[]\n", "utf8");
    console.warn("Dynamic article template is missing; no static CMS article pages were generated.");
    return index;
  }

  let config;
  try {
    config = (await import(pathToFileURL(path.join(root, "assets", "js", "firebase-config.js")).href)).firebaseConfig;
  } catch {
    config = null;
  }
  if (!config?.apiKey || !config?.projectId || config.apiKey.startsWith("REPLACE_")) {
    fs.writeFileSync(indexPath, "[]\n", "utf8");
    console.log("Firebase client config is not available; dynamic article fallback remains enabled.");
    return index;
  }

  let articles;
  try {
    if (options.articles) {
      articles = options.articles;
    } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()) {
      try {
        articles = await fetchPublishedArticlesWithAdmin(process.env.FIREBASE_SERVICE_ACCOUNT_JSON, config.projectId);
        console.log("Fetched published CMS articles using the restricted build-time Firebase Admin query.");
      } catch (adminError) {
        console.warn("Firebase Admin static query was unavailable; trying the public Firestore query: " + adminError.message);
        articles = await fetchPublishedArticles(config);
      }
    } else {
      articles = await fetchPublishedArticles(config);
    }
  } catch (error) {
    fs.writeFileSync(indexPath, "[]\n", "utf8");
    console.warn("Could not fetch public published CMS articles; dynamic article fallback remains enabled: " + error.message);
    return index;
  }

  const originInput = process.env.VITE_SITE_ORIGIN || "https://catusharjain9.github.io";
  const basePathInput = process.env.VITE_BASE_PATH || "/Pravi-Website/";
  const siteRoot = new URL(basePathInput, originInput);
  const socialImage = new URL("assets/img/social-card.svg", siteRoot).href;
  const template = fs.readFileSync(templatePath, "utf8");
  const used = new Set();

  for (const article of articles) {
    if (article.status !== "published") continue;
    const rawSlug = slugify(article.slug || article.id);
    if (!rawSlug) continue;
    let slug = rawSlug;
    if (used.has(slug)) slug = rawSlug + "-" + String(article.id || "").slice(-6).toLowerCase();
    if (used.has(slug)) continue;
    used.add(slug);
    const filename = "insight-" + slug + ".html";
    const outputPath = path.join(dist, filename);
    if (fs.existsSync(outputPath)) {
      console.warn("Skipping CMS article because the static output path already exists: " + filename);
      continue;
    }
    if (!String(article.content || "").trim()) {
      console.warn("Skipping published CMS article with empty content: " + slug);
      continue;
    }
    const canonical = new URL(filename, siteRoot).href;
    const page = buildArticlePage(template, article, slug, canonical, socialImage);
    fs.writeFileSync(outputPath, page, "utf8");
    index.push({ slug, title: String(article.title || "PRAVI Insights"), summary: String(article.summary || article.seoDescription || ""), category: String(article.category || "PRAVI Insights"), filename });
  }

  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n", "utf8");
  console.log("Generated " + index.length + " static CMS article pages from published Firestore documents only.");
  return index;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await generatePublishedArticles();
}
