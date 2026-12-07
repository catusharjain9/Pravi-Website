import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html'));
const hashes = new Set();
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  for (const match of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    hashes.add(`'sha256-${crypto.createHash('sha256').update(match[1], 'utf8').digest('base64')}'`);
  }
}
const configs = [
  ['firebase.json', JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8')).hosting.headers.flatMap(h => h.headers).find(h => h.key.toLowerCase() === 'content-security-policy')?.value || ''],
  ['_headers', fs.readFileSync(path.join(root, '_headers'), 'utf8')],
  ['.htaccess', fs.readFileSync(path.join(root, '.htaccess'), 'utf8')]
];
for (const [name, content] of configs) {
  for (const source of ["https://cdn.sheetjs.com", "https://unpkg.com", "https://api.exchangerate.dev", "https://api.frankfurter.dev", "wasm-unsafe-eval"]) {
    if (!content.includes(source)) {
      console.error(`${name}: missing required CSP source or WebAssembly permission: ${source}`);
      process.exit(1);
    }
  }
  if (!content.includes("worker-src")) {
    console.error(`${name}: missing worker-src directive`);
    process.exit(1);
  }
}
const missing = [];
for (const [name, content] of configs) {
  for (const hash of hashes) if (!content.includes(hash)) missing.push(`${name}: missing ${hash}`);
}
if (missing.length) {
  console.error(missing.join('\n'));
  process.exit(1);
}
console.log(`CSP hash test passed: ${hashes.size} inline JSON-LD block hashes are present in all ${configs.length} hosting policies.`);



const distRoot = path.join(root, 'dist');
function walkHtml(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walkHtml(full) : (entry.name.toLowerCase().endsWith('.html') ? [full] : []);
  });
}
const deployedPages = walkHtml(distRoot).filter(file => !path.basename(file).toLowerCase().includes('office-print'));
for (const file of deployedPages) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distRoot, file);
  const meta = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  if (!meta) throw new Error("Missing enforced CSP meta policy: " + rel);
  const policy = meta[1];
  if (policy.includes('frame-ancestors')) throw new Error("Unsupported frame-ancestors directive in meta CSP: " + rel);
  if (!policy.includes('https://api.exchangerate.dev') || !policy.includes('https://api.frankfurter.dev')) {
    throw new Error("Currency API origins missing from CSP: " + rel);
  }
  if (!policy.includes('wasm-unsafe-eval') || !policy.includes('https://unpkg.com')) {
    throw new Error("OCR/PDF runtime origins or WebAssembly permission missing from CSP: " + rel);
  }
  if (!/name=["']referrer["'] content=["']strict-origin-when-cross-origin["']/i.test(html)) {
    throw new Error("Referrer meta policy missing: " + rel);
  }
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(match[1])) continue;
    const hash = "'sha256-" + crypto.createHash('sha256').update(match[2], 'utf8').digest('base64') + "'";
    const scriptDirective = policy.split(';').find(item => item.trim().startsWith('script-src ')) || '';
    if (!scriptDirective.includes(hash)) throw new Error("Inline script hash missing from meta CSP: " + rel);
  }
  if (/\son[a-z]+\s*=/i.test(html)) throw new Error("Inline event handler remains in CSP-protected page: " + rel);
}
console.log("GitHub Pages meta-CSP test passed for " + deployedPages.length + " HTML pages; Office Print was intentionally excluded.");
