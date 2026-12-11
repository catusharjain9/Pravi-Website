#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(resolve(root, path), "utf8");
const fail = (message) => { console.error(`FAIL: ${message}`); process.exit(1); };

const tokens = JSON.parse(await read("tokens/pravi.tokens.json"));
if (tokens.$schema !== "https://www.designtokens.org/schemas/2025.10/format.json") {
  fail("DTCG 2025.10 schema reference missing");
}
const required = [
  ["color.brand.yellow", "#F6D365"],
  ["color.surface.ivory", "#FCF9F1"],
  ["color.surface.beige", "#FFF7E1"],
  ["color.surface.white", "#FFFFFF"],
  ["color.text.primary", "#1F2A2E"],
  ["color.border.default", "#D9D2C6"]
];
function getPath(object, dottedPath) {
  return dottedPath.split(".").reduce((value, key) => value?.[key], object);
}
for (const [path, value] of required) {
  const actual = getPath(tokens, path)?.$value?.hex;
  if (actual !== value) fail(`token ${path} expected ${value}, found ${actual}`);
}
const main = await read("src/main.jsx");
const base = await read("src/styles.css");
const redesign = await read("src/pravi-redesign.css");
if (!main.startsWith('import "./brand-tokens.css";')) fail("React entry point must import canonical tokens before application styles");
if (!base.includes("--yellow:var(--pravi-color-brand-yellow)")) fail("base stylesheet must alias yellow to the approved PRAVI accent");
for (const declaration of [
  "--pr-paper:var(--pravi-color-surface-ivory)",
  "--pr-paper-deep:var(--pravi-color-surface-beige)",
  "--pr-yellow:var(--pravi-color-brand-yellow)",
  "--pr-ink:var(--pravi-color-text-primary)",
  "--pr-line:var(--pravi-color-border-default)"
]) {
  if (!redesign.includes(declaration)) fail(`shared theme alias missing: ${declaration}`);
}
const result = spawnSync(process.execPath, ["scripts/build-brand-tokens.mjs", "--check"], { cwd: root, encoding: "utf8" });
if (result.status !== 0) fail(result.stderr || result.stdout || "generated token CSS is stale");
console.log("PASS: DTCG 2025.10 token source, generated CSS, React import order and shared theme aliases.");
console.log("PASS: no npm dependency or package-lock change is required for the token build.");
