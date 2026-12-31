#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const read=path=>readFile(resolve(root,path),"utf8");
const fail=message=>{console.error(`FAIL: ${message}`);process.exit(1);};
const [main,app,home,css,index]=await Promise.all([
 read("src/main.jsx"),read("src/App.jsx"),Promise.all([read("src/Home.jsx"),read("src/HomeModules.jsx")]).then(parts=>parts.join("\n")),
 read("src/pravi-site-system.css"),read("index.html")
]);
if(!main.includes('import "./pravi-site-system.css";'))fail("site system layer must be imported in the React entry point");
if(main.indexOf('import "./pravi-site-system.css";')<main.indexOf('import "./pravi-pages.css";'))fail("site system layer must load after all page styles");
for(const token of ["--pravi-color-brand-yellow","--pravi-color-brand-yellow-pale","--pravi-color-surface-ivory","--pravi-color-surface-beige","--pravi-color-text-primary","--pravi-color-text-muted","--pravi-color-border-default"]){
 if(!css.includes(token))fail(`site system must use canonical design token ${token}`);
}
for(const selector of ["header.header","header.header .nav.open",".pr-home-hero-inner",".pr-finance-board",".pr-service-card",".pr-finance-fit-choice",".pr-founder-journey",".footer-editorial"]){
 if(!css.includes(selector))fail(`responsive site system selector missing: ${selector}`);
}
for(const media of ["@media(max-width:1080px)","@media(max-width:820px)","@media(max-width:560px)","@media(prefers-reduced-motion:reduce)"]){
 if(!css.includes(media))fail(`site system responsive or accessibility rule missing: ${media}`);
}
if(!home.includes("Build stronger businesses")||!home.includes("ControlContours")||!home.includes("FinanceFitSelector")||!home.includes("FounderJourney"))fail("homepage's key founder content and interactive modules must remain intact");
if(/#F2C653|#FFE000|#FFFBF3/i.test(home))fail("homepage JSX must not introduce deprecated shared brand palette values");
if(!app.includes('["Virtual CFO","/virtual-cfo.html"]')||app.includes('office-print')||app.includes('OFFICE_PRINT')||!app.includes('className="px-footer"'))fail("primary navigation and the shared footer must be present, and the internal Office Print link must stay out of public navigation");
if(!index.includes('name="theme-color" content="#FCF9F1"'))fail("browser theme colour must match the approved ivory canvas");
console.log("PASS: canonical token-backed site system, header and mobile navigation, homepage modules, footer identity and reduced-motion rules.");
