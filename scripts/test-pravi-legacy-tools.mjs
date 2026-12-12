#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const read=path=>readFile(resolve(root,path),"utf8");
const fail=message=>{console.error("FAIL: "+message);process.exit(1);};

const requiredPages=[
  "tools.html","gst-reconciliation.html","tax-calculators.html",
  "depreciation-calculator.html","depreciation-register.html","currency-converter.html",
  "cashflow-planner.html","mis-generator.html","compliance-tracker.html",
  "pdf-tools.html","ocr-tools.html"
];
const tokens=await read("assets/css/pravi-brand-tokens.css").catch(()=>null);
if(!tokens)fail("generated token mirror for standalone HTML tools is missing");
for(const value of [
  "--pravi-color-brand-yellow: #F6D365",
  "--pravi-color-brand-yellow-pale: #FFF0C8",
  "--pravi-color-surface-ivory: #FCF9F1",
  "--pravi-color-surface-beige: #FFF7E1",
  "--pravi-color-text-primary: #1F2A2E",
  "--pravi-color-text-muted: #66716C",
  "--pravi-color-border-default: #D9D2C6"
]){
  if(!tokens.includes(value))fail("generated static token mirror is missing "+value);
}
const css=await read("assets/css/pravi-tool-shell.css");
if(!css.startsWith('@import url("pravi-brand-tokens.css");'))fail("legacy tool design must import generated canonical tokens first");
for(const selector of [
  "html body .site-header","html body .tool-hero","html body .hero-tools",
  "html body .tool-card","html body .workspace","html body .pdf-workspace",
  "html body .ocr-workspace","html body .data-table",
  "html body .site-footer","prefers-reduced-motion:reduce"
]){
  if(!css.includes(selector))fail("legacy tool design layer missing "+selector);
}
for(const path of requiredPages){
  const html=await read(path);
  const legacy=html.indexOf("pravi-yellow-system.css");
  const modern=html.indexOf("pravi-tool-shell.css");
  if(legacy<0)fail(path+" does not load the existing shared tool stylesheet");
  if(modern<0||modern<legacy)fail(path+" must load the new canonical tool theme after the existing stylesheet");
  if(!html.includes('name="theme-color" content="#FCF9F1"')&&!html.includes('content="#FCF9F1" name="theme-color"'))fail(path+" browser theme colour must use the approved ivory token");
}
const scripts=await read("scripts/build-brand-tokens.mjs");
if(!scripts.includes("assets/css/pravi-brand-tokens.css"))fail("DTCG token generator must emit the static-page token mirror");
const packageJson=JSON.parse(await read("package.json"));
if(packageJson.scripts["test:legacy-tools"]!=="node scripts/test-pravi-legacy-tools.mjs")fail("legacy tool theme regression test must be wired to npm");
const workflow=await read(".github/workflows/quality.yml");
if(!workflow.includes("run: npm run test:legacy-tools"))fail("legacy tool regression test must run in GitHub Actions");
console.log("PASS: 11 standalone tool pages load the generated PRAVI token mirror and final warm editorial tool shell.");
console.log("PASS: tool pages retain their existing HTML/JS engines and receive the approved ivory/yellow/charcoal theme.");
