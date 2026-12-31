import React from "react";
import {Link,Navigate,Route,Routes,useLocation} from "react-router-dom";
import {motion,useReducedMotion,useScroll,useSpring} from "motion/react";
import HomePage from "./Home.jsx";
import { FounderJourney } from "./HomeModules.jsx";
const loadPage=(name)=>React.lazy(()=>import("./pages.jsx").then((module)=>({default:module[name]})));
const AboutPage=loadPage("AboutPage");
const ServicesPage=loadPage("ServicesPage");
const WhoWeHelpPage=loadPage("WhoWeHelpPage");
const VirtualCfoPage=loadPage("VirtualCfoPage");
const StartupSupportPage=loadPage("StartupSupportPage");
const RocCompliancePage=loadPage("RocCompliancePage");
const DirectTaxPage=loadPage("DirectTaxPage");
const GstCompliancePage=loadPage("GstCompliancePage");
const AccountingMisPage=loadPage("AccountingMisPage");
const BusinessAdvisoryPage=loadPage("BusinessAdvisoryPage");
const ResourcesPage=loadPage("ResourcesPage");
const InsightsPage=loadPage("InsightsPage");
const GuidePage=loadPage("GuidePage");
const ArticlePage=loadPage("ArticlePage");
const ContactPage=loadPage("ContactPage");
const PrivacyPage=loadPage("PrivacyPage");
const nav=[["Services","/services.html"],["Virtual CFO","/virtual-cfo.html"],["Who we help","/who-we-help.html"],["Tools","/tools.html"],["Insights","/insights.html"],["About","/about.html"]];
const footerColumns=[["Services",[["Virtual CFO","/virtual-cfo.html"],["Startup & ROC compliance","/startup-support.html"],["GST","/gst-compliance.html"],["Direct tax","/direct-tax.html"],["Accounting & MIS","/accounting-mis.html"],["Business advisory","/business-advisory.html"]]],["Tools",[["GSTR-2B reconciliation","/gst-reconciliation.html"],["Cash-flow planner","/cashflow-planner.html"],["Monthly MIS","/mis-generator.html"],["PDF workspace","/pdf-tools.html"],["All tools","/tools.html"]]],["Company",[["About PRAVI","/about.html"],["Who we help","/who-we-help.html"],["Resources","/resources.html"],["Insights","/insights.html"]]]];
const SITE_ORIGIN=(import.meta.env.VITE_SITE_ORIGIN||"https://catusharjain9.github.io").replace(/\/+$/,"");
const SITE_BASE_URL=new URL(import.meta.env.BASE_URL,`${SITE_ORIGIN}/`);
const legacyHref=(path)=>`${import.meta.env.BASE_URL.replace(/\/$/,"")}${path}`;

const routeMeta={
 "/":{title:"PRAVI Business Advisors LLP | Startup Finance & Virtual CFO",description:"Startup finance, Virtual CFO, accounting, tax and compliance advisory for founders and growing businesses. PRAVI Business Advisors LLP."},
 "/about.html":{title:"About PRAVI | Business Advisors for Founders",description:"Learn about PRAVI Business Advisors LLP and its approach to startup finance, accounting, tax, compliance and business advisory."},
 "/services.html":{title:"Services | PRAVI Business Advisors LLP",description:"Explore startup support, Virtual CFO, accounting and MIS, GST, direct tax and business advisory services from PRAVI."},
 "/who-we-help.html":{title:"Who We Help | Finance Pathways by Business Context | PRAVI",description:"Explore finance, accounting, working-capital and compliance control themes for startups, manufacturing, trading and professional services."},
 "/virtual-cfo.html":{title:"Virtual CFO & Finance Leadership | PRAVI",description:"Virtual CFO support for cash-flow forecasting, budgets, MIS, performance reviews and finance-function coordination."},
 "/startup-support.html":{title:"Startup Legal & Compliance Support | PRAVI",description:"Founder-focused startup support for entity setup pathways, ROC compliance mapping, registrations, records and finance foundations."},
 "/roc-compliance.html":{title:"ROC & Corporate Compliance Support | PRAVI",description:"Company and LLP compliance calendar, annual filing coordination, board and general meeting papers, statutory registers and event-based filing maps."},
 "/direct-tax.html":{title:"Direct Tax Support | PRAVI Business Advisors",description:"Structured direct-tax support for return preparation, TDS workflows, tax issue analysis and assessment documentation."},
 "/gst-compliance.html":{title:"GST Compliance & Reconciliation | PRAVI",description:"GST compliance support, books-to-portal reconciliation, input tax credit review and return preparation workflows."},
 "/accounting-mis.html":{title:"Accounting & Monthly MIS | PRAVI",description:"Accounting, reconciliations, month-end close, management reporting and financial information for growing businesses."},
 "/business-advisory.html":{title:"Business Advisory & Financial Planning | PRAVI",description:"Business planning, budgets, forecasts, feasibility, working-capital review and management decision support."},
 "/resources.html":{title:"Founder Resources & Finance Guides | PRAVI",description:"Practical founder guides for startup compliance, Virtual CFO, GST reconciliation, accounting and monthly MIS."},
 "/insights.html":{title:"Business Finance Insights & Articles | PRAVI",description:"Practical articles on startup accounting, cash-flow planning, GST reconciliation and management reporting."},
 "/contact.html":{title:"Contact PRAVI Business Advisors",description:"Contact PRAVI about startup compliance, GST, accounting, Virtual CFO, financial planning and business advisory requirements."},
 "/privacy.html":{title:"Privacy Information (Draft) | PRAVI Business Advisors LLP",description:"Draft website privacy information for PRAVI Business Advisors LLP. Hosting retention and the firm's privacy contact still require confirmation.",robots:"noindex,follow"},
 "/guide-startup-compliance.html":{title:"Startup Compliance Checklist | PRAVI",description:"A founder checklist for entity details, registrations, accounting records, compliance calendars and responsibility ownership."},
 "/guide-virtual-cfo.html":{title:"Virtual CFO Scope & Deliverables Guide | PRAVI",description:"Define Virtual CFO outputs, finance responsibilities, reporting cadence, cash-flow forecasts and management reviews."},
 "/guide-gst-reconciliation.html":{title:"GST Reconciliation Preparation Checklist | PRAVI",description:"Prepare GST purchase reconciliations with clean source data, exception categories, evidence and follow-up owners."},
 "/guide-monthly-mis.html":{title:"Monthly MIS Reporting Guide | PRAVI",description:"Build a useful monthly MIS through management questions, period close, variance explanations and action ownership."},
 "/article-13-week-cashflow.html":{title:"13-Week Cash-Flow Forecast Guide | PRAVI",description:"Build a rolling 13-week cash-flow forecast with opening cash, expected receipts, payments, scenarios and weekly controls."},
 "/article-first-90-days-accounting.html":{title:"The First 90 Days of Startup Accounting | PRAVI",description:"Set up startup accounting records, monthly close routines, compliance ownership and first management reports."},
 "/article-gst-purchase-reconciliation.html":{title:"GST Purchase Reconciliation: Organising Mismatches | PRAVI",description:"A practical process for matching purchase data, classifying GST differences and documenting evidence and follow-up."},
 "/article-monthly-mis-review.html":{title:"Monthly MIS: What Business Owners Should Review | PRAVI",description:"Review revenue, profitability, cash, working capital, balance-sheet quality and management actions in a monthly MIS."}
};
function RouteMeta(){
 const location=useLocation();
 React.useEffect(()=>{
  const path=location.pathname;
  const meta=routeMeta[path]||{title:"Page not found | PRAVI Business Advisors LLP",description:"The requested page could not be found on the PRAVI Business Advisors LLP website.",robots:"noindex,follow"};
  document.title=meta.title;
  const setMeta=(key,value,kind="name")=>{
   let node=document.head.querySelector(`meta[${kind}="${key}"]`);
   if(!node){node=document.createElement("meta");node.setAttribute(kind,key);document.head.appendChild(node);}
   node.setAttribute("content",value);
  };
  const canonicalPath=path==="/"?"":path.replace(/^\/+/, "");
  const canonical=new URL(canonicalPath,SITE_BASE_URL).href;
  const socialImage=new URL("assets/img/social-card.svg",SITE_BASE_URL).href;
  setMeta("description",meta.description);
  setMeta("og:title",meta.title,"property");
  setMeta("og:description",meta.description,"property");
  setMeta("og:type",path.startsWith("/article-")?"article":"website","property");
  setMeta("og:site_name","PRAVI Business Advisors LLP","property");
  setMeta("og:url",canonical,"property");
  setMeta("og:image",socialImage,"property");
  setMeta("og:image:alt","PRAVI Business Advisors LLP — finance, compliance and business advisory","property");
  setMeta("twitter:card","summary_large_image");
  setMeta("twitter:title",meta.title);
  setMeta("twitter:description",meta.description);
  setMeta("twitter:image",socialImage);
  setMeta("robots",meta.robots||"index,follow");
  let canonicalNode=document.head.querySelector('link[rel="canonical"]');
  if(!canonicalNode){canonicalNode=document.createElement("link");canonicalNode.rel="canonical";document.head.appendChild(canonicalNode);}
  canonicalNode.href=canonical;
 },[location.pathname]);
 return null;
}
function Brand(){
 return <Link className="px-brand" to="/" aria-label="PRAVI Business Advisors home">
  <img src={import.meta.env.BASE_URL + "assets/img/pravi-approved-lockup.webp"} width="400" height="200" alt="PRAVI Business Advisors LLP — approved logo and descriptor"/>
 </Link>;
}
function Header(){
 const[open,setOpen]=React.useState(false);
 const location=useLocation();
 React.useEffect(()=>{
  const closeOnEscape=(event)=>{if(event.key==="Escape")setOpen(false);};
  window.addEventListener("keydown",closeOnEscape);
  return ()=>window.removeEventListener("keydown",closeOnEscape);
 },[]);
 return <header className="px-header">
  <div className="px-wrap px-bar">
   <Brand/>
   <button className="px-menu" type="button" onClick={()=>setOpen(value=>!value)} aria-controls="main-navigation" aria-expanded={open} aria-label={open?"Close navigation":"Open navigation"}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={open?"m6 6 12 12M18 6 6 18":"M4 7h16M4 12h16M4 17h16"}/></svg>
   </button>
   <nav id="main-navigation" className={open?"px-nav is-open":"px-nav"} aria-label="Main navigation">
    {nav.map(([n,p])=><a key={p} href={legacyHref(p)} aria-current={location.pathname===p?"page":undefined} onClick={()=>setOpen(false)}>{n}</a>)}
    <a className="px-cta" href={legacyHref("/contact.html")} onClick={()=>setOpen(false)}>Book a consultation</a>
   </nav>
  </div>
 </header>;
}


function SiteScrollProgress(){
 const reduce=useReducedMotion();
 const {scrollYProgress}=useScroll();
 const scaleX=useSpring(scrollYProgress,{stiffness:120,damping:30,restDelta:.001});
 if(reduce)return null;
 return <motion.div className="site-scroll-progress" style={{scaleX}} aria-hidden="true"/>;
}

function SiteReveal(){const location=useLocation();const reduce=useReducedMotion();React.useEffect(()=>{const items=document.querySelectorAll("main .page-hero-react,main .section,main .story-react,main .closing,main .resource-card-react,main .service-card,main .steps-react article,main .scope-react article");if(reduce){items.forEach(el=>el.classList.add("is-visible"));return;}items.forEach(el=>el.classList.add("pravi-reveal"));const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}});},{threshold:.12,rootMargin:"0px 0px -35px 0px"});items.forEach(el=>observer.observe(el));return()=>observer.disconnect();},[location.pathname,reduce]);return null;}

function NotFound(){return <main className="wrap legacy"><p className="eyebrow">PRAVI BUSINESS ADVISORS LLP</p><h1>Page not found</h1><p>The page may have moved. Return to the homepage or use the navigation to continue.</p><Link to="/">Return home ↗</Link></main>}
// Remember keyboard focus on the prerendered skip link so it survives React's first render.
let skipLinkHadFocus=document.activeElement?.classList.contains("skip-link")||false;
document.addEventListener("focusin",event=>{skipLinkHadFocus=event.target.classList?.contains("skip-link")||false;});
export default function App(){
 const location=useLocation();
 const reduce=useReducedMotion();
 React.useEffect(()=>{
  // Keep the skip link working when React replaces the prerendered page.
  if(window.location.hash==="#main-content")document.getElementById("main-content")?.focus();
  else if(skipLinkHadFocus&&document.activeElement===document.body)document.querySelector("a.skip-link")?.focus();
 },[]);
 return <>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <SiteScrollProgress/>
  <RouteMeta/>
  <SiteReveal/>
  <Header/>
  <motion.div className="route-stage" id="main-content" tabIndex="-1" key={location.pathname} initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.42,ease:"easeOut"}}>
   <React.Suspense fallback={<main className="wrap legacy" aria-live="polite"><p>Loading page…</p></main>}>
    <Routes location={location}>
     <Route path="/" element={<HomePage/>}/>
     <Route path="/index.html" element={<Navigate to="/" replace/>}/>
     <Route path="/about.html" element={<AboutPage/>}/>
     <Route path="/services.html" element={<ServicesPage/>}/>
     <Route path="/who-we-help.html" element={<WhoWeHelpPage/>}/>
     <Route path="/virtual-cfo.html" element={<VirtualCfoPage/>}/>
     <Route path="/startup-support.html" element={<StartupSupportPage><FounderJourney/></StartupSupportPage>}/>
     <Route path="/roc-compliance.html" element={<RocCompliancePage/>}/>
     <Route path="/direct-tax.html" element={<DirectTaxPage/>}/>
     <Route path="/gst-compliance.html" element={<GstCompliancePage/>}/>
     <Route path="/accounting-mis.html" element={<AccountingMisPage/>}/>
     <Route path="/business-advisory.html" element={<BusinessAdvisoryPage/>}/>
     <Route path="/resources.html" element={<ResourcesPage/>}/>
     <Route path="/insights.html" element={<InsightsPage/>}/>
     <Route path="/contact.html" element={<ContactPage/>}/>
     <Route path="/privacy.html" element={<PrivacyPage/>}/>
     <Route path="/guide-startup-compliance.html" element={<GuidePage path="/guide-startup-compliance.html"/>}/>
     <Route path="/guide-virtual-cfo.html" element={<GuidePage path="/guide-virtual-cfo.html"/>}/>
     <Route path="/guide-gst-reconciliation.html" element={<GuidePage path="/guide-gst-reconciliation.html"/>}/>
     <Route path="/guide-monthly-mis.html" element={<GuidePage path="/guide-monthly-mis.html"/>}/>
     <Route path="/article-13-week-cashflow.html" element={<ArticlePage path="/article-13-week-cashflow.html"/>}/>
     <Route path="/article-first-90-days-accounting.html" element={<ArticlePage path="/article-first-90-days-accounting.html"/>}/>
     <Route path="/article-gst-purchase-reconciliation.html" element={<ArticlePage path="/article-gst-purchase-reconciliation.html"/>}/>
     <Route path="/article-monthly-mis-review.html" element={<ArticlePage path="/article-monthly-mis-review.html"/>}/>
     <Route path="*" element={<NotFound/>}/>
    </Routes>
   </React.Suspense>
  </motion.div>
  <footer className="px-footer">
   <div className="px-wrap px-footer-top">
    <div className="px-footer-brand"><Brand/><p>Financial management, startup advisory and regulatory compliance for growing businesses.</p></div>
    {footerColumns.map(([title,links])=><div key={title}><h2>{title}</h2><ul>{links.map(([n,p])=><li key={p}><a href={legacyHref(p)}>{n}</a></li>)}</ul></div>)}
    <div><h2>Contact</h2><ul>
      <li><a href="mailto:info@praviba.com">info@praviba.com</a></li>
      <li><a href="tel:+919173121611">+91 91731 21611</a></li>
      <li><a href="https://wa.me/919173121611" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
      <li><a href="https://www.linkedin.com/company/145352736/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
      <li><a href="https://www.instagram.com/pravi.ba/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
     </ul></div>
   </div>
   <div className="px-wrap px-footer-bottom">
    <span>© {new Date().getFullYear()} PRAVI Business Advisors LLP. All rights reserved.</span>
    <a href={legacyHref("/privacy.html")} aria-label="Privacy information (draft; not approved for publication)">Privacy information (draft)</a>
   </div>
  </footer>
 </>;
}
