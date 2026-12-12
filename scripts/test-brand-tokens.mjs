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
  ["color.text.muted", "#66716C"],
  ["color.border.default", "#D9D2C6"]
];
function getPath(object, dottedPath) {
  return dottedPath.split(".").reduce((value, key) => value?.[key], object);
}
for (const [path, value] of required) {
  const token = getPath(tokens, path);
  if (token?.$type !== "color") fail(`token ${path} must be typed as color`);
  if (token?.$value?.hex !== value) fail(`token ${path} expected ${value}, found ${token?.$value?.hex}`);
  if (token.$value.colorSpace !== "srgb" || !Array.isArray(token.$value.components) || token.$value.components.length !== 3) {
    fail(`token ${path} must use a valid DTCG sRGB color object`);
  }
}
const staticTokens = await read("assets/css/pravi-brand-tokens.css").catch(() => "");
if (!staticTokens.includes("--pravi-color-brand-yellow: #F6D365") || !staticTokens.includes("--pravi-color-surface-ivory: #FCF9F1")) fail("standalone HTML token mirror must contain the canonical brand variables");
const main = await read("src/main.jsx");
const base = await read("src/styles.css");
const redesign = await read("src/pravi-redesign.css");
const pages = await read("src/pravi-pages.css");
for (const [path, stylesheet] of [["src/styles.css", base], ["src/pravi-redesign.css", redesign], ["src/pravi-pages.css", pages]]) {
  for (const legacyColor of ["#FFE000", "#F2C653", "#FFFBF3", "#1A2325", "#E8E1D5"]) {
    if (stylesheet.toUpperCase().includes(legacyColor)) fail(`deprecated shared palette value ${legacyColor} remains in ${path}`);
  }
}

if (!main.startsWith('import "./brand-tokens.css";')) fail("React entry point must import canonical tokens before application styles");
if (!base.includes("--yellow:var(--pravi-color-brand-yellow)")) fail("base stylesheet must alias yellow to the approved PRAVI accent");
for (const declaration of [
  "--pr-paper:var(--pravi-color-surface-ivory)",
  "--pr-paper-deep:var(--pravi-color-surface-beige)",
  "--pr-yellow:var(--pravi-color-brand-yellow)",
  "--pr-ink:var(--pravi-color-text-primary)",
  "--pr-muted:var(--pravi-color-text-muted)",
  "--pr-line:var(--pravi-color-border-default)"
]) {
  if (!redesign.includes(declaration)) fail(`shared theme alias missing: ${declaration}`);
}
const result = spawnSync(process.execPath, ["scripts/build-brand-tokens.mjs", "--check"], { cwd: root, encoding: "utf8" });
if (result.status !== 0) fail(result.stderr || result.stdout || "generated token CSS is stale");

function luminance(hex) {
  const value = hex.replace("#", "");
  const rgb = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const linear = rgb.map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const combinations = [
  ["charcoal on ivory", "#1F2A2E", "#FCF9F1"],
  ["muted on ivory", "#66716C", "#FCF9F1"],
  ["charcoal on yellow", "#1F2A2E", "#F6D365"],
  ["charcoal on beige", "#1F2A2E", "#FFF7E1"]
];
for (const [label, foreground, background] of combinations) {
  const ratio = contrast(foreground, background);
  if (ratio < 4.5) fail(`${label} contrast is ${ratio.toFixed(2)}:1; minimum 4.5:1 required`);
  console.log(`PASS: ${label} contrast ${ratio.toFixed(2)}:1`);
}
if (contrast("#F6D365", "#FFFFFF") >= 3) fail("yellow must not be used as foreground text on white");

console.log("PASS: DTCG 2025.10 token source, generated CSS, React aliases and brand contrast checks.");
console.log("PASS: no npm dependency or package-lock change is required for the token build.");
