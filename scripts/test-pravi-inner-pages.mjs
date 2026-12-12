#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const read=path=>readFile(resolve(root,path),"utf8");
const fail=message=>{console.error(\`FAIL: \${message}\`);process.exit(1);};
const [main,css,app,pages]=await Promise.all([
  read("src/main.jsx"),
  read("src/pravi-inner-pages.css"),
  read("src/App.jsx"),
  read("src/pages.jsx")
]);

const importPath='import "./pravi-inner-pages.css";';
if(!main.includes(importPath))fail("inner-page refinement layer must be imported");
if(main.indexOf(importPath)<main.indexOf('import "./pravi-site-system.css";'))fail("inner-page refinement layer must load after the shared site system");

const tokens=[
  "--pravi-color-brand-yellow",
  "--pravi-color-brand-yellow-pale",
  "--pravi-color-surface-ivory",
  "--pravi-color-surface-beige",
  "--pravi-color-surface-white",
  "--pravi-color-text-primary",
  "--pravi-color-text-muted",
  "--pravi-color-border-default"
];
for(const token of tokens){
  if(!css.includes(token))fail(\`inner-page design must use canonical token \${token}\`);
}
const selectors=[
  ".pr-page-hero-grid",".pr-page-hero-panel",".pr-story-panel",
  "main:not(.pr-home) .service-grid-react .service-card",
  "main:not(.pr-home) .scope-react article",
  "main:not(.pr-home) .resource-card-react",
  "main:not(.pr-home) .contact-form-react",
  ".sector-detail-react"
];
for(const selector of selectors){
  if(!css.includes(selector))fail(\`inner-page styling missing: \${selector}\`);
}
for(const rule of ["@media(max-width:1080px)","@media(max-width:820px)","@media(max-width:560px)","@media(prefers-reduced-motion:reduce)"]){
  if(!css.includes(rule))fail(\`responsive or reduced-motion rule missing: \${rule}\`);
}
for(const route of [
  'path="/about.html"','path="/services.html"','path="/who-we-help.html"',
  'path="/virtual-cfo.html"','path="/startup-support.html"','path="/direct-tax.html"',
  'path="/gst-compliance.html"','path="/accounting-mis.html"','path="/business-advisory.html"',
  'path="/resources.html"','path="/insights.html"','path="/contact.html"'
]){
  if(!app.includes(route))fail(\`existing inner route must remain available: \${route}\`);
}
for(const component of [
  "AboutPage","ServicesPage","VirtualCfoPage","StartupSupportPage",
  "DirectTaxPage","GstCompliancePage","AccountingMisPage",
  "BusinessAdvisoryPage","ResourcesPage","InsightsPage","ContactPage"
]){
  if(!pages.includes(\`export function \${component}(\`))fail(\`inner page component missing: \${component}\`);
}
if(/#(?:3F6254|486C63|F2C653|FFFBF3)/i.test(css))fail("new inner-page layer must not reintroduce legacy palette literals");
console.log("PASS: inner-page routes retained; canonical PRAVI tokens, responsive layouts, reduced-motion and core page patterns verified.");
