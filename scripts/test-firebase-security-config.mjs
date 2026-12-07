import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const rules = read("firestore.rules");
const admin = read("assets/js/admin-cms.js");
const config = read("assets/js/firebase-config.js");

const allowlist = admin.match(/const ADMIN_EMAILS\s*=\s*\[([^\]]*)\]/);
assert.ok(allowlist, "CMS administrator allowlist is missing");
const clientEmails = [...allowlist[1].matchAll(/['"]([^'"]+)['"]/g)].map(match => match[1].toLowerCase());
const ruleEmails = [...rules.matchAll(/request\.auth\.token\.email\s*==\s*['"]([^'"]+)['"]/g)].map(match => match[1].toLowerCase());
assert.ok(clientEmails.length > 0, "At least one CMS administrator must be explicitly authorised");
assert.deepEqual([...new Set(ruleEmails)].sort(), [...new Set(clientEmails)].sort(), "Client-side and Firestore administrator allowlists must match");
assert.ok(rules.includes("request.auth != null"), "Firestore administrator check must require an authenticated user");
assert.ok(rules.includes("request.auth.token.email_verified == true"), "Firestore administrator check must require a verified email");
assert.match(rules, /allow\s+read\s*:\s*if\s*\(resource\.data\.status\s*==\s*'published'\)\s*\|\|\s*isAdmin\(\)\s*;/, "Public article reads must be limited to published records");
assert.match(rules, /allow\s+create\s*,\s*update\s*,\s*delete\s*:\s*if\s*isAdmin\(\)\s*;/, "Article writes must be administrator-only");
assert.doesNotMatch(rules, /allow\s+(?:read|write|create|update|delete)\s*:\s*if\s*true\s*;/, "Firestore rules must not grant unrestricted access");
assert.ok(config.includes("apiKey:") && config.includes("projectId:"), "Firebase Web App configuration must be present");
assert.doesNotMatch(config, /REPLACE_[A-Z0-9_]+/, "Firebase client configuration still contains placeholder values");
assert.doesNotMatch(config, /-----BEGIN (?:RSA )?PRIVATE KEY-----/, "A private key must never be stored in the browser configuration");
console.log("Static Firebase CMS security checks passed: public client config, verified admin identity, matching allowlists, published-only public reads and admin-only writes.");
console.log("Note: this static check does not replace Firebase Emulator tests or live Firebase Console verification.");
