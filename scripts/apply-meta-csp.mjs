import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const dist = path.join(root, "dist");
const firebase = JSON.parse(fs.readFileSync(path.join(root, "firebase.json"), "utf8"));
const cspHeader = firebase.hosting.headers
  .flatMap(item => item.headers)
  .find(item => item.key.toLowerCase() === "content-security-policy");
if (!cspHeader?.value) throw new Error("Firebase Hosting Content-Security-Policy is missing");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
function directivesFrom(policy) {
  return policy.split(";").map(item => item.trim()).filter(Boolean).map(item => item.split(/\s+/));
}
function serialize(directives) {
  return directives.map(parts => parts.join(" ")).join("; ");
}
function hashInlineScripts(html) {
  const hashes = new Set();
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(match[1])) continue;
    const digest = crypto.createHash("sha256").update(match[2], "utf8").digest("base64");
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes];
}
function makeMetaPolicy(html) {
  const directives = directivesFrom(cspHeader.value).filter(parts => parts[0].toLowerCase() !== "frame-ancestors");
  const byName = new Map(directives.map(parts => [parts[0].toLowerCase(), parts]));
  const script = byName.get("script-src");
  if (!script) throw new Error("CSP script-src directive is missing");
  const scriptBase = script.filter(token => !token.startsWith("'sha256-"));
  for (const source of ["'wasm-unsafe-eval'", "https://unpkg.com"]) {
    if (!scriptBase.includes(source)) scriptBase.push(source);
  }
  for (const hash of hashInlineScripts(html)) if (!scriptBase.includes(hash)) scriptBase.push(hash);
  byName.set("script-src", scriptBase);

  const workers = byName.get("worker-src");
  if (workers && !workers.includes("https://unpkg.com")) workers.push("https://unpkg.com");
  const connects = byName.get("connect-src");
  for (const source of ["https://api.exchangerate.dev", "https://api.frankfurter.dev", "https://cdnjs.cloudflare.com", "https://unpkg.com"]) {
    if (connects && !connects.includes(source)) connects.push(source);
  }
  return serialize([...byName.values()]);
}

const pages = walk(dist).filter(file => file.toLowerCase().endsWith(".html"));
let updated = 0;
for (const file of pages) {
  // Office Print is deliberately excluded from this change set.
  if (path.basename(file).toLowerCase().includes("office-print")) continue;
  let html = fs.readFileSync(file, "utf8");
  if (!/<head\b[^>]*>/i.test(html)) throw new Error(`Missing <head> in ${path.relative(dist, file)}`);
  if (/\son[a-z]+\s*=/i.test(html)) throw new Error(`Inline event handler requires refactoring before CSP can be enforced: ${path.relative(dist, file)}`);
  if (/href\s*=\s*["']\s*javascript:/i.test(html)) throw new Error(`javascript: URL requires refactoring before CSP can be enforced: ${path.relative(dist, file)}`);

  const policy = makeMetaPolicy(html);
  const cspTag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  const referrerTag = '<meta name="referrer" content="strict-origin-when-cross-origin">';
  if (/<meta\s+http-equiv=["']Content-Security-Policy["']/i.test(html)) {
    html = html.replace(/<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i, cspTag);
  } else {
    const charset = html.match(/<meta\b[^>]*charset=["']?[^\s"'>]+["']?[^>]*>/i);
    if (charset) {
      html = html.replace(charset[0], `${charset[0]}\n    ${cspTag}\n    ${referrerTag}`);
    } else {
      html = html.replace(/<head\b[^>]*>/i, match => `${match}\n    ${cspTag}\n    ${referrerTag}`);
    }
  }
  fs.writeFileSync(file, html);
  updated++;
}
console.log(`Applied per-page Content Security Policy meta tags and referrer policy to ${updated} HTML pages. Office Print was excluded.`);
console.log("Meta CSP cannot enforce frame-ancestors, X-Frame-Options, HSTS, Permissions-Policy or nosniff response headers; those still require a host that supports response headers.");
