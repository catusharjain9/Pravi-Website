import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { firebaseConfig } from "../assets/js/firebase-config.js";
const legacyHref=(path)=>`${import.meta.env.BASE_URL.replace(/\/$/,"")}${path}`;

const heroProfiles = [
  {
    test: /about/,
    eyebrow: "PROFESSIONAL WORKING MODEL",
    title: "A disciplined process for work that needs to stand up to review.",
    rows: [
      ["CLARITY", "Understand the request, entity and constraints"],
      ["EVIDENCE", "Work from records and identify what is missing"],
      ["ACCOUNTABILITY", "Agree scope, reviewer and next action"]
    ],
    doodle: "pravi-doodle-founder.svg",
    footer: "PROFESSIONAL RIGOUR / CLEAR COMMUNICATION"
  },
  {
    test: /service areas/,
    eyebrow: "PRAVI SERVICE PORTFOLIO",
    title: "Connect recurring obligations with financial control.",
    rows: [
      ["STARTUP", "Entity setup, governance and ROC responsibilities"],
      ["FINANCE", "Virtual CFO, cash flow and management reporting"],
      ["OPERATIONS", "Accounting, tax workflows and reconciliations"]
    ],
    doodle: "pravi-doodle-compliance.svg",
    footer: "STARTUP / FINANCE / COMPLIANCE"
  },
  {
    test: /startup|entity|roc|founder/,
    eyebrow: "ENTITY SETUP & GOVERNANCE",
    title: "A clear view of the entity, records and responsibilities.",
    rows: [
      ["ENTITY", "Structure, ownership and registration details"],
      ["GOVERNANCE", "Minutes, resolutions and statutory registers"],
      ["OWNERSHIP", "Filing trigger, information owner and reviewer"]
    ],
    doodle: "pravi-doodle-compliance.svg",
    footer: "STARTUP FOUNDATION / COMPLIANCE CONTROL"
  },
  {
    test: /virtual cfo|finance leadership|cash flow|planning/,
    eyebrow: "FINANCE LEADERSHIP",
    title: "Connect the cash position to the decisions ahead.",
    rows: [
      ["CASH", "Opening position, receipts and planned payments"],
      ["PERFORMANCE", "Revenue, margin and budget movement"],
      ["ACTIONS", "Management questions, owners and due dates"]
    ],
    doodle: "pravi-doodle-cashflow.svg",
    footer: "FORECAST / REVIEW / ACTION"
  },
  {
    test: /gst|tax|tds|filing/,
    eyebrow: "TAX & RETURN WORKFLOW",
    title: "Reconcile the evidence before relying on the return.",
    rows: [
      ["BOOKS", "Accounting records and source documents"],
      ["PORTAL", "Return data, statements and acknowledgements"],
      ["EXCEPTIONS", "Differences, evidence and review decisions"]
    ],
    doodle: "pravi-doodle-compliance.svg",
    footer: "SOURCE DATA / RECONCILIATION / REVIEW"
  },
  {
    test: /accounting|mis|reporting|month.end/,
    eyebrow: "MONTH-END CONTROL",
    title: "Turn transaction records into a reviewable picture.",
    rows: [
      ["CAPTURE", "Complete source documents and ledger entries"],
      ["RECONCILE", "Bank, tax, control accounts and schedules"],
      ["REPORT", "Variance notes, balance-sheet review and actions"]
    ],
    doodle: "pravi-doodle-growth.svg",
    footer: "CLOSE / RECONCILE / REPORT"
  },
  {
    test: /business advisory|feasibility|forecast|budget/,
    eyebrow: "BUSINESS PLANNING",
    title: "Make the assumptions visible before choosing a path.",
    rows: [
      ["MODEL", "Revenue, cost base and operating drivers"],
      ["SENSITIVITY", "Scenarios, constraints and funding needs"],
      ["DECISION", "Options, milestones and accountable owners"]
    ],
    doodle: "pravi-doodle-growth.svg",
    footer: "ASSUMPTIONS / SCENARIOS / DECISIONS"
  },
  {
    test: /resource|guide|insight|article/,
    eyebrow: "FOUNDER KNOWLEDGE BASE",
    title: "Practical guidance, organised around the work.",
    rows: [
      ["UNDERSTAND", "Get clear on the business question"],
      ["ORGANISE", "Use a checklist or repeatable workflow"],
      ["APPLY", "Verify the facts and current requirements"]
    ],
    doodle: "pravi-doodle-founder.svg",
    footer: "GUIDES / EXPLAINERS / WORKPAPERS"
  },
  {
    test: /contact|enquiry/,
    eyebrow: "FIRST CONVERSATION",
    title: "A useful engagement starts with the right context.",
    rows: [
      ["REQUIREMENT", "The business question and service area"],
      ["CONTEXT", "Entity, stage, records and relevant timing"],
      ["SCOPE", "Inputs, boundaries and practical next steps"]
    ],
    doodle: "pravi-doodle-founder.svg",
    footer: "CONTEXT / SCOPE / NEXT STEP"
  }
];

function getHeroProfile(value = "") {
  const match = heroProfiles.find(profile => profile.test.test(value.toLowerCase()));
  return match || {
    eyebrow: "PRAVI BUSINESS ADVISORS LLP",
    title: "Clear scope. Reliable information. Practical execution.",
    rows: [
      ["CONTEXT", "Understand the business and the question"],
      ["EVIDENCE", "Review records, assumptions and dependencies"],
      ["DELIVERY", "Agree outputs, owners and review points"]
    ],
    doodle: "pravi-doodle-growth.svg",
    footer: "CLARITY / CONTROL / GROWTH"
  };
}

function PageHero({kicker,title,lead}) {
  const reduce = useReducedMotion();
  const profile = getHeroProfile(kicker + " " + title);
  return (
    <section className="page-hero-react pr-page-hero">
      <div className="wrap pr-page-hero-grid">
        <div className="pr-page-hero-copy">
          <p className="eyebrow pr-page-eyebrow"><span className="pr-page-eyebrow-rule"/> {kicker}</p>
          <h1>{title}</h1>
          <p className="pr-page-lead">{lead}</p>
          <span className="pr-page-index">PRAVI / {profile.footer}</span>
        </div>
        <motion.aside
          className="pr-page-hero-panel"
          aria-label={profile.eyebrow + " overview"}
          initial={reduce ? false : {opacity:0,y:16}}
          animate={{opacity:1,y:0}}
          transition={{duration:0.55,ease:"easeOut"}}
        >
          <div className="pr-page-panel-head">
            <span>{profile.eyebrow}</span>
            <b>PRAVI / 01</b>
          </div>
          <h2>{profile.title}</h2>
          <div className="pr-page-panel-rows">
            {profile.rows.map(([label,copy],index)=>(
              <div className="pr-page-panel-row" key={label}>
                <span>{String(index+1).padStart(2,"0")}</span>
                <div><strong>{label}</strong><small>{copy}</small></div>
                <i aria-hidden="true">↗</i>
              </div>
            ))}
          </div>
          <div className="pr-page-panel-foot"><span>WORKING VIEW</span><span>CLARITY → CONTROL</span></div>
          <img className="pr-page-hero-doodle" src={import.meta.env.BASE_URL + "assets/img/" + profile.doodle} alt="" aria-hidden="true" />
        </motion.aside>
      </div>
    </section>
  );
}

function Story({index,title,body,href="/services.html",label="Explore how we work"}) {
  const reduce = useReducedMotion();
  const stages = [
    ["01","DEFINE","The question, objective and scope"],
    ["02","DOCUMENT","The records, evidence and assumptions"],
    ["03","REVIEW","The output, open points and next action"]
  ];
  return (
    <section className="story-react pr-story wrap">
      <div className="pr-story-copy">
        <small>{index}</small>
        <h2>{title}</h2>
        <p>{body}</p>
        {href === "/services.html" ? <Link to={href}>{label} ↗</Link> : <a href={legacyHref(href)}>{label} ↗</a>}
      </div>
      <motion.aside
        className="pr-story-panel"
        initial={reduce ? false : {opacity:0,y:12}}
        whileInView={{opacity:1,y:0}}
        viewport={{once:true,amount:0.2}}
        transition={{duration:0.5,ease:"easeOut"}}
        aria-label="The PRAVI working sequence"
      >
        <div className="pr-story-panel-head"><span>THE PRAVI WORKING SEQUENCE</span><b>03 STAGES</b></div>
        <div className="pr-story-stages">
          {stages.map(([num,name,copy])=>(
            <div className="pr-story-stage" key={num}>
              <span>{num}</span><div><strong>{name}</strong><small>{copy}</small></div>
            </div>
          ))}
        </div>
        <div className="pr-story-panel-foot"><span>DEFINED RESPONSIBILITIES</span><span>DOCUMENTED OUTPUTS</span></div>
      </motion.aside>
    </section>
  );
}
function SectionTitle({kicker,title,copy}) {
  return <div className="section-head"><div><p className="eyebrow">{kicker}</p><h2>{title}</h2></div>{copy&&<p>{copy}</p>}</div>;
}
export function AboutPage(){
 return <main><PageHero kicker="ABOUT PRAVI" title="Practical finance support for people building a business." lead="PRAVI BUSINESS ADVISORS LLP works across startup foundations, accounting, tax and compliance, management reporting and finance planning. The aim is to help founders understand the work in front of them, define a realistic scope and build routines that can grow with the business."/>
 <Story index="02 / THE PRAVI APPROACH" title="Professional rigour. Clear communication. Practical execution." body="We connect the records, responsibilities and decisions that shape a business—within a clearly agreed professional scope."/>
 <section className="section wrap"><SectionTitle kicker="OUR POINT OF VIEW" title="Start with the founder’s real question."/><div className="two-col-react"><div><p>A founder may need to choose an entity structure, organise financial records, understand an obligation or decide how long cash will last. The useful answer starts with the business model, stage, available evidence and the decision that needs to be made.</p><blockquote>The aim is not a one-size-fits-all package. It is to understand the founder’s context, define the work and make the next step clearer.</blockquote></div><div><p>PRAVI’s service model is designed to connect recurring compliance with dependable accounting records and useful management information. Depending on the engagement, support may also include due-diligence readiness, budget and feasibility work, startup documentation coordination, and virtual CFO-style finance support.</p><p>Each organisation has its own systems, deadlines, transaction history and priorities. The first step is to understand the question, review the available information, identify what is missing and agree a realistic scope, required inputs, timelines and responsibility split.</p><p>Where an assignment calls for statutory audit, assurance, certification, legal drafting, tax representation or other reserved work, it must be accepted only after the relevant professional eligibility, authorisation, independence and appointment requirements have been confirmed.</p></div></div></section>
 <section className="section pale-react"><div className="wrap"><SectionTitle kicker="WORKING PRINCIPLES" title="Evidence first. Scope clear. Decisions documented." copy="A practical sequence for keeping responsibilities and limitations visible throughout an engagement."/><div className="steps-react">{[["01","Context","Understand the entity, request and information available."],["02","Evidence","Work from records and identify missing or inconsistent items."],["03","Boundaries","Make assumptions, scope and any specialist referral clear."],["04","Next steps","Record open points, responsibilities and follow-up actions."]].map(x=><article key={x[0]}><b>{x[0]}</b><h3>{x[1]}</h3><p>{x[2]}</p></article>)}</div></div></section>
 <section className="section wrap"><SectionTitle kicker="MISSION & VISION" title="Built around trusted, practical working relationships."/><div className="two-col-react"><article className="value-react"><small>OUR MISSION</small><h3>Deliver timely, tailored support with care.</h3><p>Build lasting working relationships through well-scoped accounting, tax, compliance and advisory support grounded in integrity, diligence and clear communication.</p></article><article className="value-react"><small>OUR VISION</small><h3>Be a dependable partner for business decisions.</h3><p>Help organisations navigate obligations and choices with reliable execution, useful insight and a clear view of the next action.</p></article></div></section>
 </main>;
}
const serviceGroups=[
 ["01","Startup & corporate compliance","Entity governance, ROC records and recurring statutory responsibilities.",[["Startup, LLP & company support","/startup-support.html"],["ROC & corporate compliance","/roc-compliance.html"],["Startup compliance guide","/guide-startup-compliance.html"]]],
 ["02","Virtual CFO & finance leadership","Cash visibility, budgets, management reporting and decision support.",[["Virtual CFO","/virtual-cfo.html"],["Planning & feasibility","/business-advisory.html"]]],
 ["03","Accounting & management reporting","Reliable books, reconciliations and a disciplined month-end close.",[["Accounting & MIS","/accounting-mis.html"],["Monthly MIS guide","/guide-monthly-mis.html"]]],
 ["04","Tax and regulatory compliance","GST, direct tax, TDS and tax records, where applicable.",[["Direct tax","/direct-tax.html"],["GST compliance","/gst-compliance.html"]]]
];
export function ServicesPage(){
 return <main><PageHero kicker="SERVICE AREAS" title="A clear scope for the work your business needs." lead="Startup and company/LLP compliance, ROC and governance records, Virtual CFO support, accounting and management reporting, and tax compliance—scoped to the entity, activity and agreed responsibilities."/>
 <Story index="01 / THE CONNECTED BUSINESS" title="Good finance is a system. Not a pile of filings." body="Entity governance and recurring compliance create the foundation. Finance oversight, dependable accounting records and tax controls then connect that foundation to better business decisions." href="/contact.html" label="Discuss your requirement"/>
 <section className="section wrap"><SectionTitle kicker="SERVICE PORTFOLIO" title="Choose support by the business problem." copy="The detailed service areas explain what may be included. Applicability, inputs, timelines and responsibilities are confirmed for each engagement."/><div className="steps-react">{[["ENTITY & GOVERNANCE","Company/LLP records, ROC calendars, event-based obligations and responsibility mapping."],["FINANCE CONTROL","Cash-flow visibility, budgets, monthly MIS and management review routines."],["TAX & RECORDS","GST, direct tax, TDS and reconciliations, based on the entity and applicable requirements."]].map((x,i)=><article key={i}><small>{x[0]}</small><p>{x[1]}</p></article>)}</div><div className="service-grid service-grid-react">{serviceGroups.map(g=><article className="service-card" key={g[0]}><span>{g[0]} / {g[1]}</span><h3>{g[2]}</h3>{g[3].map(l=>["/direct-tax.html","/gst-compliance.html","/accounting-mis.html","/business-advisory.html","/virtual-cfo.html","/startup-support.html","/roc-compliance.html"].includes(l[1])?<Link key={l[1]} to={l[1]}>{l[0]} ↗</Link>:<a key={l[1]} href={legacyHref(l[1])}>{l[0]} ↗</a>)}</article>)}</div></section>
 <section className="section pale-react"><div className="wrap"><SectionTitle kicker="HOW ENGAGEMENTS ARE STRUCTURED" title="A clear path from the question to the workpaper."/><div className="steps-react">{[["01","Understand","Clarify the business question, entity and available information."],["02","Review","Identify evidence, gaps, assumptions and dependencies."],["03","Agree","Confirm scope, deliverables, responsibilities and exclusions."],["04","Execute","Work to the agreed milestones and record open actions."]].map(x=><article key={x[0]}><b>{x[0]}</b><h3>{x[1]}</h3><p>{x[2]}</p></article>)}</div></div></section></main>;
}
/* Service pages. Each page has its own layout; shared pieces are the hero, steps and next-step band. */
const contactHref=legacyHref("/contact.html");
const scopeNote="Scope, inputs, timelines and responsibilities are agreed for each engagement. Work reserved for other professionals is accepted only after eligibility, authorisation and appointment requirements are confirmed.";
function ServiceHero({kicker,title,lead,problem}){
 const doodle=/cfo/i.test(kicker)?"pravi-doodle-cashflow.svg":/startup|roc|compliance|tax|gst/i.test(kicker)?"pravi-doodle-compliance.svg":"pravi-doodle-growth.svg";
 return <section className="sv-hero">
  <div className="wrap sv-hero-grid">
   <div>
    <p className="eyebrow sv-kicker">{kicker}</p>
    <h1>{title}</h1>
    <p className="sv-lead">{lead}</p>
    <p className="sv-actions"><a className="button dark" href={contactHref}>Book a consultation ↗</a></p>
   </div>
   <aside className="pr-page-hero-panel sv-problem-panel" aria-label="The problem this service addresses">
    <div className="sv-problem">
     <span>THE PROBLEM</span>
     <p>{problem}</p>
    </div>
    <img className="pr-page-hero-doodle" src={import.meta.env.BASE_URL + "assets/img/" + doodle} alt="" aria-hidden="true"/>
   </aside>
  </div>
 </section>;
}
function ServiceWhen({items}){
 return <section className="section wrap sv-when">
  <div><p className="eyebrow">WHEN THIS HELPS</p><h2>Useful when a decision or deadline depends on records nobody has reviewed.</h2></div>
  <ul className="sv-list">{items.map(x=><li key={x}>{x}</li>)}</ul>
 </section>;
}
function ServiceDeliverables({items}){
 return <section className="section wrap sv-deliver">
  <p className="eyebrow">WHAT PRAVI DELIVERS</p>
  <h2>The outputs, and what each one is for.</h2>
  <ol className="sv-deliverables">{items.map((x,i)=><li key={x[0]}><b>{String(i+1).padStart(2,"0")}</b><div><h3>{x[0]}</h3><p>{x[1]}</p></div></li>)}</ol>
  <p className="sv-note">{scopeNote}</p>
 </section>;
}
function ServiceSteps({steps}){
 return <section className="section sv-steps-band"><div className="wrap">
  <p className="eyebrow">HOW THE WORK RUNS</p>
  <h2>From the first question to a reviewed output.</h2>
  <ol className="sv-steps">{steps.map(([name,copy],i)=><li key={name}><b>{String(i+1).padStart(2,"0")}</b><h3>{name}</h3><p>{copy}</p></li>)}</ol>
 </div></section>;
}
function ServiceNext({title,copy}){
 return <section className="sv-next"><div className="wrap sv-next-grid">
  <div><p className="eyebrow">NEXT STEP</p><h2>{title}</h2><p>{copy}</p></div>
  <div className="sv-next-actions"><a className="button dark" href={contactHref}>Book a consultation ↗</a><Link to="/services.html">Compare service areas ↗</Link></div>
 </div></section>;
}
const defaultSteps=[
 ["Understand","Clarify the business question, the entity, its stage and the records that already exist."],
 ["Review","Check the records against the obligation or decision, and list what is missing or inconsistent."],
 ["Agree","Confirm scope, deliverables, review dates, responsibilities and exclusions before work starts."],
 ["Run","Work to the agreed calendar, review each output with you and record open actions with owners."]
];

export function VirtualCfoPage(){
 const cadence=[
  ["Every week","Cash position, collections due and payments waiting for approval."],
  ["Every month","Books closed, MIS issued, budget compared with actual, and open actions updated."],
  ["Every quarter","Performance and margin review, working-capital view and a refresh of the cash forecast."]
 ];
 return <main className="sv sv-cfo">
  <ServiceHero kicker="VIRTUAL CFO & FINANCE LEADERSHIP" title="Finance oversight shaped around the decisions ahead." lead="A reporting rhythm for cash, performance, budgets and open actions, working alongside your accounts team or as a defined outsourced finance workflow." problem="Numbers arrive late, the cash question comes up every week, and nobody owns the answer before the next decision is due."/>
  <ServiceWhen items={["You are deciding on hiring, pricing or new spend and need the cash position for the coming months.","The accounts team records transactions, but no one reviews the picture before the month closes.","An investor, lender or board asks for numbers you cannot produce quickly from the books."]}/>
  <section className="sv-band-dark"><div className="wrap">
   <p className="eyebrow">THE REPORTING RHYTHM</p>
   <h2>What is reviewed, and how often.</h2>
   <div className="sv-cadence">{cadence.map(([when,what])=><div key={when}><span>{when}</span><p>{what}</p></div>)}</div>
  </div></section>
  <ServiceDeliverables items={[
   ["Periodic performance review","Review selected financial metrics, key movements and unresolved questions with management."],
   ["Cash-flow forecasting","Organise opening cash, expected receipts, planned payments, timing assumptions and scenarios."],
   ["Budget-versus-actual review","Compare outcomes against an agreed budget and record the reasons requiring follow-up."],
   ["MIS and management pack","Define the recurring output, reporting calendar, data sources and review responsibilities."],
   ["Working-capital and margin views","Focus analysis on agreed drivers such as receivables, stock, payables and cost categories."],
   ["Finance process coordination","Clarify the split among accounts staff, management, external professionals and approvers."]
  ]}/>
  <ServiceSteps steps={defaultSteps}/>
  <ServiceNext title="Agree the reporting rhythm before the first forecast." copy="Tell us which decisions are coming up and what the books look like today. We will say whether a Virtual CFO engagement fits."/>
 </main>;
}

export function StartupSupportPage({children}){
 const stages=[
  ["Before incorporation","Choose the structure",[["Entity setup pathway","Compare the information and decision points before choosing an incorporation or registration route. This is not a substitute for legal advice."],["Founder and transaction documents","Coordinate inputs and specialist review for founder arrangements, MOUs, NDAs or transaction-specific documents."]]],
  ["First months","Set up the foundation",[["Registration and onboarding map","Map the registrations and documents likely to apply to the chosen structure and activity."],["Accounting and finance foundation","Set up a basic record flow, a month-end responsibility map and a management reporting routine."]]],
  ["Every year","Run the entity",[["Recurring entity compliance","Set out the obligation calendar, information owners and documentation workflow."],["ROC compliance","Map company or LLP filing requirements, event-based obligations and the dependencies between filings."],["Corporate records","Organise notices, minutes, resolutions and registers within the agreed scope."]]],
  ["When triggered","Watch the edges",[["FEMA coordination","Identify foreign investment, remittance or cross-border questions and coordinate specialist review where required."],["MSME compliance support","Review registration and payment-related questions based on the entity, supplier and customer facts."]]]
 ];
 return <main className="sv sv-startup">
  <ServiceHero kicker="STARTUP & ENTITY SUPPORT" title="Founder-first setup and compliance for your startup." lead="Turn early decisions into an organised foundation: clarify the entity pathway, set up core finance records, identify applicable registrations and assign ownership for recurring tasks." problem="Entity, records and ownership decisions are made quickly at the start, and the obligations they create are discovered later, usually when a notice arrives."/>
  <section className="section wrap sv-timeline">
   <div className="sv-timeline-head"><p className="eyebrow">THE ENTITY LIFECYCLE</p><h2>Set up in the right order, then keep it running.</h2></div>
   <div className="sv-stages">{stages.map(([when,name,items])=><div className="sv-stage" key={name}>
    <div className="sv-stage-label"><span>{when}</span><h3>{name}</h3></div>
    <ul>{items.map(([t,c])=><li key={t}><strong>{t}</strong><p>{c}</p></li>)}</ul>
   </div>)}</div>
  </section>
  <div className="sv-children">{children}</div>
  <ServiceSteps steps={defaultSteps}/>
  <ServiceNext title="Start with the entity and the first set of records." copy="Share the stage of the business, the structure you have or are considering, and the next decision. We will map what is needed."/>
 </main>;
}

export function RocCompliancePage(){
 return <main className="sv sv-roc">
  <ServiceHero kicker="ROC & CORPORATE COMPLIANCE" title="Filings, registers and board records kept current before a notice arrives." lead="A compliance calendar and filing coordination for companies and LLPs: annual returns, event-based filings, board and general meeting papers and statutory registers." problem="Annual filings are remembered only when a notice arrives, and board and shareholder records are rebuilt in a hurry at the time of an audit, a funding round or a sale."/>
  <ServiceWhen items={["Your company or LLP has no one who owns the compliance calendar.","A director, shareholder, address or capital change has happened and the filing trail is unclear.","An investor, bank or buyer has asked for corporate records you cannot locate quickly."]}/>
  <ServiceDeliverables items={[
   ["Compliance calendar","Annual and event-based due dates, the owner of each one, and the information each filing needs."],
   ["Annual filing coordination","Preparation of the financial and governance inputs for annual return and financial statement filings, for review and certification by the authorised person."],
   ["Board and general meeting papers","Notices, agendas, draft minutes and resolutions for the meetings the entity is required to hold."],
   ["Statutory registers","Maintenance of the registers the company or LLP must keep, with supporting documents indexed to each entry."],
   ["Event-based filing map","Mapping of changes in directors, registered details, share capital or constitution to the filings they trigger."],
   ["Records review","A one-time review of past filings and registers to identify gaps and agree a clean-up plan."]
  ]}/>
  <section className="sv-band-dark"><div className="wrap sv-split-dark">
   <div><p className="eyebrow">WHO SIGNS</p><h2>Filings are made and certified by the authorised director or partner, after review.</h2></div>
   <p>Corporate secretarial drafting and other work that calls for a company secretary or legal opinion is referred or scoped separately. The Startup &amp; entity support page covers the setup stage that comes before this one.</p>
  </div></section>
  <ServiceSteps steps={[
   ["Review the records","Collect the incorporation papers, past filings, registers and meeting records that exist."],
   ["Map the obligations","List the annual and event-based filings that apply to the entity, with due dates and owners."],
   ["Agree the calendar","Confirm who provides which information, who reviews it and who certifies the filing."],
   ["Maintain","Keep the calendar, registers and meeting papers current, and report open items each month."]
  ]}/>
  <ServiceNext title="Get a compliance calendar for the entity." copy="Tell us the entity type, the filings made so far and any recent changes in directors, address or share capital."/>
 </main>;
}

export function DirectTaxPage(){
 return <main className="sv sv-tax">
  <ServiceHero kicker="COMPLIANCE & TAX · DIRECT TAX" title="Direct tax support, organised around the facts and the deadline." lead="Bring returns, TDS, information requests and tax questions into a defined workflow: identify the facts, map the outstanding items and agree the work that is appropriate for your situation." problem="The tax position is worked out close to the deadline, when the facts are scattered across bank statements, salary sheets, vendor invoices and notices, and little can still be changed."/>
  <section className="section wrap sv-tax-split">
   <div className="sv-tax-need">
    <p className="eyebrow">WHAT WE NEED FROM YOU</p>
    <h2>The facts come before the position.</h2>
    <ul>
     <li>Income details for the year, from salary, business, property and other sources.</li>
     <li>Deduction and investment proofs, and TDS certificates for tax deducted at source.</li>
     <li>Records of advance tax and self-assessment payments made.</li>
     <li>Any notices, orders or correspondence with the tax department.</li>
    </ul>
   </div>
   <div className="sv-tax-items">
    <p className="eyebrow">WHAT PRAVI DELIVERS</p>
    <ol className="sv-deliverables">{[
     ["Return preparation support","Organise income, expense, deduction and supporting schedules needed for preparation and review."],
     ["TDS compliance support","Map applicable information, reconcile records and prepare the agreed periodic compliance work."],
     ["Tax issue analysis","Identify the specific question, the applicable facts, the relevant documents and the points that need research."],
     ["Assessment documentation","Help structure factual responses, reconciliations and supporting evidence, subject to the proceeding and authority to act."],
     ["Applications and registrations","Support documentation for relevant tax onboarding or applications, where applicable and accepted."],
     ["Deadline and document map","Set out the immediate due dates, missing inputs, responsible people and review steps."]
    ].map((x,i)=><li key={x[0]}><b>{String(i+1).padStart(2,"0")}</b><div><h3>{x[0]}</h3><p>{x[1]}</p></div></li>)}</ol>
    <p className="sv-note">{scopeNote}</p>
   </div>
  </section>
  <ServiceSteps steps={defaultSteps}/>
  <ServiceNext title="Send the deadline and the facts you have." copy="We will map the outstanding items, the missing inputs and the work that fits your position. No outcome is promised before the facts are reviewed."/>
 </main>;
}

export function GstCompliancePage(){
 const flow=[
  ["Books","Sales, purchase and tax ledgers from your accounting records."],
  ["Portal","Outward supply and GSTR-2B data as made available on the GST portal."],
  ["Exceptions","Differences grouped by cause, with the evidence needed to resolve each one."],
  ["Return","Return information prepared or coordinated for review and authorisation."]
 ];
 return <main className="sv sv-gst">
  <ServiceHero kicker="COMPLIANCE & TAX · GST" title="GST compliance with the reconciliation behind the return." lead="A clear workflow for outward supplies, input tax credit, books-to-portal differences, return preparation and supporting documents, based on the records and scope agreed." problem="Input credit and the portal data do not agree, the reasons are unknown, and the return is filed before anyone has explained the difference."/>
  <section className="section wrap sv-flow-wrap">
   <p className="eyebrow">THE RECONCILIATION PATH</p>
   <h2>A return is only as reliable as the reconciliation behind it.</h2>
   <ol className="sv-flow">{flow.map(([name,copy],i)=><li key={name}><span>{String(i+1).padStart(2,"0")}</span><h3>{name}</h3><p>{copy}</p></li>)}</ol>
  </section>
  <ServiceWhen items={["Purchase credit in your return does not match the supplier data on the portal.","Several returns are filed each month and nobody checks the differences before filing.","A notice or query has arrived and the supporting trail is incomplete."]}/>
  <ServiceDeliverables items={[
   ["Registration and profile support","Document coordination for relevant GST registration, amendment or profile requirements."],
   ["Return preparation support","Prepare or coordinate the agreed GSTR-1, GSTR-3B or related return information, subject to review and authorisation."],
   ["Books-to-portal reconciliation","Compare accounting records with available GSTR-2A and GSTR-2B data and identify differences requiring investigation."],
   ["Input tax credit review support","Prepare exception lists and supporting schedules for consideration against the applicable facts and rules."],
   ["Refund documentation","Organise transaction details and supporting evidence for a scoped refund application."],
   ["Notice and query preparation","Map the issue, the information required and the response timeline. Representation is scoped separately where applicable."]
  ]}/>
  <ServiceSteps steps={defaultSteps}/>
  <ServiceNext title="Bring one month of books and the portal data." copy="We will show the differences by cause, which ones need evidence, and what the return needs before it is filed."/>
 </main>;
}

export function AccountingMisPage(){
 const ledger=[
  ["Bookkeeping and classification","Record and organise transactions using the agreed source documents and accounting policies."],
  ["Bank and ledger reconciliation","Compare records, investigate outstanding entries and maintain an exception list for review."],
  ["Period-end close","Coordinate schedules, cut-off matters and ledger checks required for the agreed close process."],
  ["Financial statement support","Prepare agreed financial statement schedules or drafts based on the records and review responsibilities defined."],
  ["Monthly MIS pack","Structure revenue, cost, margin, working-capital, cash and open-action views relevant to the business."],
  ["Process and system workflows","Document recurring tasks, access responsibilities, approvals and hand-offs between business and accounts teams."]
 ];
 return <main className="sv sv-acc">
  <ServiceHero kicker="ACCOUNTING & REPORTING" title="Accounting that gives the business a clearer monthly picture." lead="Organise the books, close the period, reconcile the balances and prepare a reporting pack that explains the current position and the items needing attention." problem="The books are complete only at year end, so the monthly numbers used to run the business are estimates that nobody has checked."/>
  <section className="section wrap sv-ledger-wrap">
   <div className="sv-ledger-head"><p className="eyebrow">WHAT IS COVERED</p><h2>From transaction to reviewed statement.</h2></div>
   <div className="sv-ledger" role="list">{ledger.map(([t,c])=><div className="sv-ledger-row" role="listitem" key={t}><h3>{t}</h3><span aria-hidden="true"/><p>{c}</p></div>)}</div>
   <p className="sv-note">{scopeNote}</p>
  </section>
  <ServiceWhen items={["Bank balances do not agree with the books at month end.","Management reports arrive after the month has been closed and the questions are stale.","The accounts team needs a documented close routine with clear responsibilities."]}/>
  <ServiceSteps steps={[
   ["Understand","Clarify the books in use, the reporting questions management asks and the close deadline."],
   ["Review","Check the trial balance, bank reconciliations and open items against the source records."],
   ["Agree","Confirm the close calendar, the accounting policies and who approves each schedule."],
   ["Close and report","Run the close, issue the pack, and record the variances and actions for the next review."]
  ]}/>
  <ServiceNext title="Start with one closed month." copy="Share the accounting software in use, the last closed month and the questions management needs answered each month."/>
 </main>;
}

export function BusinessAdvisoryPage(){
 const items=[
  ["Business plan structure","Clarify the model, customer and market assumptions, cost base, resource needs and milestones."],
  ["Budgets and forecasts","Build the agreed period view and document the assumptions that materially influence results."],
  ["Working-capital review","Map receivables, inventory, payables, cash conversion and near-term funding pressure."],
  ["Feasibility and scenario analysis","Compare scenarios, key sensitivities, required investment and operational dependencies."],
  ["Financial ratios and management review","Prepare a coherent view of selected metrics, with definitions and limitations stated."],
  ["Policies, procedures and manuals","Document recurring responsibilities, approvals, workflows and review points."]
 ];
 return <main className="sv sv-adv">
  <ServiceHero kicker="PLANNING & FINANCE LEADERSHIP · BUSINESS ADVISORY" title="Make the assumptions visible before making the plan." lead="Structure business questions around assumptions, options, resource needs, working capital and an implementation path, not only around a spreadsheet." problem="A plan is only as strong as its assumptions, and the assumptions are often hidden inside a spreadsheet that only one person understands."/>
  <section className="section wrap sv-adv-split">
   <div className="sv-adv-sticky">
    <p className="eyebrow">THE DECISION FIRST</p>
    <h2>Name the decision, then the numbers that test it.</h2>
    <p>Business advisory work starts with the choice in front of the business: a new market, a capital requirement, a pricing change or a new entity. The output is a structured view of the options and the assumptions behind each one.</p>
   </div>
   <ol className="sv-adv-items">{items.map(([t,c],i)=><li key={t}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{t}</h3><p>{c}</p></div></li>)}</ol>
  </section>
  <ServiceWhen items={["A large spending or funding decision is coming and the numbers behind it have not been tested.","The business needs a budget, but the assumptions have never been written down.","Working capital is tight and the timing of receipts and payments is unclear."]}/>
  <p className="sv-note sv-note-wide">{scopeNote}</p>
  <ServiceSteps steps={defaultSteps}/>
  <ServiceNext title="Bring the decision and the numbers you have." copy="We will set out the assumptions, the scenarios to test and the information still needed before a plan is relied on."/>
 </main>;
}

const resources = [
 ["STARTUP FOUNDATIONS","Startup compliance: what to map first","Map the entity, activity, registrations, records and ownership of recurring obligations.","/guide-startup-compliance.html","Read the checklist"],
 ["FINANCE LEADERSHIP","Define a useful Virtual CFO engagement","Separate bookkeeping from oversight, agree outputs and establish a practical review cadence.","/guide-virtual-cfo.html","Read the guide"],
 ["GST & RECONCILIATION","Organise a GST purchase reconciliation","Create clean source data, exception categories, evidence trails and clear follow-up ownership.","/guide-gst-reconciliation.html","Read the checklist"],
 ["ACCOUNTING & MIS","Build a monthly MIS that supports decisions","Start with management questions, close routines, variance commentary and action ownership.","/guide-monthly-mis.html","Read the guide"]
];
const articles = [
 ["FINANCE & CASH FLOW","How to build a useful 13-week cash-flow forecast","A rolling short-horizon forecast for receipts, committed payments, cash pressure and weekly action.","/article-13-week-cashflow.html"],
 ["STARTUP OPERATIONS","The first 90 days of accounting","The record-keeping foundation, monthly close and reporting routine to establish early.","/article-first-90-days-accounting.html"],
 ["GST & TAX OPERATIONS","GST purchase reconciliation: how to organise mismatches","A structured approach to matching, classifying, evidencing and resolving differences.","/article-gst-purchase-reconciliation.html"],
 ["ACCOUNTING & MIS","Monthly MIS: what a business owner should review","A decision-focused review of profitability, cash, working capital and balance-sheet quality.","/article-monthly-mis-review.html"]
];
function EditorialCard({item,article=false}) {
 const [kicker,title,copy,href,label]=item;
 const reduce=useReducedMotion();
 return (
  <motion.article
   className="resource-card-react pr-resource-card"
   initial={reduce?false:{opacity:0,y:12}}
   whileInView={{opacity:1,y:0}}
   viewport={{once:true,amount:0.15}}
   whileHover={reduce?{}:{y:-4}}
   transition={{duration:reduce?0:.28,ease:"easeOut"}}
  >
   <div className="resource-card-topline">
    <span className="pr-resource-type">{kicker}</span>
    <span className="pr-resource-index">{article?"INSIGHT":"GUIDE"} / PRAVI</span>
   </div>
   <h3>{title}</h3>
   <p>{copy}</p>
   <a href={legacyHref(href)}>{label||"Read more"} <b aria-hidden="true">↗</b></a>
  </motion.article>
 );
}
export function ResourcesPage(){
 return <main><PageHero kicker="FOUNDER RESOURCES" title="Practical resources for building and running a business." lead="Use practical guides to organise startup entity and ROC compliance, finance operations, GST reconciliation and management reporting. Each resource is a starting point; applicability depends on the entity, activity, period and facts."/>
 <section className="section wrap"><SectionTitle kicker="START WITH THE QUESTION" title="What do you need to get clearer on?" copy="Choose a practical guide based on the work in front of you."/><div className="editorial-grid-react">{resources.map(x=><EditorialCard key={x[3]} item={x}/>)}</div></section>
 <section className="section pale-react"><div className="wrap"><SectionTitle kicker="PRACTICAL INSIGHTS" title="Ideas for better financial decisions."/><div className="editorial-grid-react">{articles.map(x=><EditorialCard key={x[3]} item={[...x,"Read article"]} article/>)}</div></div></section>
 <section className="section wrap"><div className="resource-cta-react"><p className="eyebrow">MOVE FROM READING TO DOING</p><h2>Get clear on the next step for your business.</h2><p>Share the broad requirement and the context. Scope, inputs and responsibilities can then be discussed.</p><a href={legacyHref("/contact.html")}>Discuss your requirement ↗</a></div></section></main>;
}
function slugifyCmsArticle(value){
 return String(value||"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80);
}
function useCmsArticles(){
 const [cmsArticles,setCmsArticles]=React.useState([]);
 React.useEffect(()=>{
  let active=true;
  const load=async()=>{
   let staticItems=[];
   try{
    const indexUrl=new URL(import.meta.env.BASE_URL+"assets/published-articles-index.json",window.location.origin);
    const response=await fetch(indexUrl,{cache:"no-store"});
    if(response.ok){
     const data=await response.json();
     if(Array.isArray(data)) staticItems=data.filter(item=>item&&item.slug&&item.filename);
    }
   }catch(error){console.warn("Static published article index is unavailable.",error);}
   if(active){
    setCmsArticles(staticItems.map(item=>({
     slug:item.slug,
     category:item.category||"PRAVI Insights",
     title:item.title||"Article",
     summary:item.summary||"",
     href:"/"+item.filename
    })));
    await new Promise(resolve=>window.requestAnimationFrame(resolve));
    const marker=document.querySelector("[data-cms-index-ready]");
    if(marker) marker.setAttribute("data-cms-index-ready","true");
   }
   if(!firebaseConfig?.apiKey||firebaseConfig.apiKey.startsWith("REPLACE_")) return;
   try{
    const [{initializeApp,getApps,getApp},{getFirestore,collection,getDocs,query,where,orderBy}]=await Promise.all([
     import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
     import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    const app=getApps().length?getApp():initializeApp(firebaseConfig);
    const db=getFirestore(app);
    const snap=await getDocs(query(collection(db,"articles"),where("status","==","published"),orderBy("publishedAt","desc")));
    const staticSlugs=new Set(staticItems.map(item=>slugifyCmsArticle(item.slug)));
    const dynamicItems=[];
    snap.forEach(docSnap=>{
     const article=docSnap.data();
     const slug=slugifyCmsArticle(article.slug||docSnap.id);
     if(staticSlugs.has(slug)) return;
     dynamicItems.push({
      slug,
      category:article.category||"PRAVI Insights",
      title:article.title||"Article",
      summary:article.summary||"",
      href:"/article.html?slug="+encodeURIComponent(docSnap.id)
     });
    });
    if(active&&dynamicItems.length) setCmsArticles(current=>[...current,...dynamicItems]);
   }catch(error){console.warn("Published CMS articles are unavailable; static articles remain visible.",error);}
  };
  load();
  return ()=>{active=false;};
 },[]);
 return cmsArticles;
}
export function InsightsPage(){
 const cmsArticles=useCmsArticles();
 return <main><PageHero kicker="PRAVI INSIGHTS" title="Founder notes for the decisions behind the numbers." lead="Look beyond the transaction. Understand the decision, the evidence behind it and the operating routine that makes the information useful."/>
 <section className="section wrap"><SectionTitle kicker="ARTICLES & EXPLAINERS" title="Start with the question you need to solve." copy="Practical, educational material for founders and finance teams. Verify current rules and requirements against official sources before acting."/><div className="editorial-grid-react">{articles.map(x=><EditorialCard key={x[3]} item={[...x,"Read article"]} article/>)}</div></section>
 <div data-cms-index-ready="false" hidden aria-hidden="true"></div>
 {cmsArticles.length>0&&<section className="section wrap"><SectionTitle kicker="LATEST PRAVI INSIGHTS" title="More practical guidance for founders and finance teams."/><div className="editorial-grid-react">{cmsArticles.map(item=><EditorialCard key={item.slug} item={[item.category,item.title,item.summary,item.href,"Read article"]} article/>)}</div></section>}
 <section className="section pale-react"><div className="wrap"><SectionTitle kicker="USE A WORKPAPER" title="Turn the idea into a repeatable process."/><div className="editorial-grid-react">{[["CASH FLOW","13-week cash-flow planner","Organise opening cash, expected receipts, planned payments and weekly forecast actions.","/cashflow-planner.html"],["GST","GST reconciliation workspace","Prepare a structured view of purchase data and mismatches for review.","/gst-reconciliation.html"],["MANAGEMENT REPORTING","MIS generator","Build a reporting pack from organised business information.","/mis-generator.html"]].map(x=><EditorialCard key={x[3]} item={[...x,"Open tool"]}/>)}</div><p className="resource-inline-link"><a href={legacyHref("/tools.html")}>Explore all business tools ↗</a></p></div></section></main>;
}
const editorialDetails = {
 "/guide-startup-compliance.html":{kind:"FOUNDER CHECKLIST",title:"Startup compliance begins by mapping the entity, activity and responsibility.",lead:"A practical starting framework for founders to identify the compliance landscape, organise records and assign ownership.",sections:[
 ["1. Describe the business activity","Document what the business actually does, where it operates, how it earns revenue, who its customers and suppliers are, and whether any regulated activity or sector-specific licence may be relevant."],
 ["2. Confirm the entity route and ownership records","Record the selected legal structure, incorporation details, ownership, authorised signatories and the documents that evidence decisions. Entity choice should be based on the business model, funding plans, liability, governance and professional advice."],
 ["3. Map registrations and licences","Build an applicability register for tax registrations, local permissions, labour-related registrations, sector licences and other approvals. Do not assume every registration applies to every startup; validate against activity, location, thresholds and current law."],
 ["4. Establish books and supporting documents","Set up a chart of accounts, invoice controls, expense evidence, bank access, payroll records and a monthly reconciliation process. Keep business and personal transactions separate."],
 ["5. Create a calendar and assign owners","For every recurring or event-based obligation, record the trigger, due date, information owner, reviewer, filing responsibility and evidence of completion."],
 ["6. Build a basic reporting routine","Review cash, revenue, costs, receivables, payables, tax balances and open compliance items. A simple monthly close is more useful than an elaborate report built on incomplete data."]
 ]},
 "/guide-virtual-cfo.html":{kind:"FINANCE LEADERSHIP GUIDE",title:"Virtual CFO support works best with a clear responsibility split.",lead:"A useful engagement defines the outputs, decision cadence, information sources and boundaries between finance oversight and transaction processing.",sections:[
 ["1. Separate bookkeeping from finance oversight","Clarify who records transactions, reconciles accounts, prepares schedules, reviews results and approves payments. A finance oversight role does not automatically replace bookkeeping, statutory audit or management approval."],
 ["2. Define the recurring outputs","Agree a concise management pack: profit and loss, cash position, receivables and payables, working capital, budget variance, forecast and action log. Define each metric and its source."],
 ["3. Confirm the cadence and availability","Set a monthly close date, management review date, forecast refresh frequency, escalation route and expected turnaround for queries."],
 ["4. Clarify responsibilities and approvals","Document who supplies source data, who prepares and reviews the pack, who approves transactions and who makes business decisions. Retain management accountability for decisions."],
 ["5. Understand forecast limitations","Record assumptions, data gaps, seasonality, customer concentration and scenarios. Forecasts are decision tools, not guarantees of future results."],
 ["6. Review whether the model is helping","Track close timeliness, unresolved reconciliations, forecast accuracy, action completion and the quality of decisions supported by the information."]
 ]},
 "/guide-gst-reconciliation.html":{kind:"GST WORKPAPER GUIDE",title:"GST reconciliation starts with reliable source data.",lead:"A disciplined reconciliation connects accounting records, portal data, document evidence and a controlled exception-resolution process.",sections:[
 ["1. Confirm the period and source","Fix the relevant tax period and download or obtain the source records with an identifiable extraction date. Preserve original files and document any filters applied."],
 ["2. Align the data before comparing","Standardise GSTIN, document number, document date, taxable value, tax rates, tax amounts, credit/debit note references and amendment indicators. Retain source identifiers."],
 ["3. Prepare exception categories","Separate exact matches, timing differences, missing in books, missing in portal, value or tax differences, duplicate records, amendments and items requiring eligibility review."],
 ["4. Assign follow-up and evidence","Give each exception an owner, amount, counterparty, explanation, evidence required, action and target date. Keep supplier follow-up separate from tax treatment conclusions."],
 ["5. Assess tax treatment separately","A data match does not by itself establish input tax credit eligibility. Consider the applicable statutory conditions, restrictions, time limits, business use and supporting evidence for the relevant period."],
 ["6. Close the loop","Record adjustments or decisions in the accounting records only after review and approval. Carry unresolved items into the next period with clear ownership."]
 ]},
 "/guide-monthly-mis.html":{kind:"MANAGEMENT REPORTING GUIDE",title:"A monthly MIS should answer the questions management actually has.",lead:"A reporting pack is useful when its measures are defined, reconciled and connected to actions—not merely when it contains many schedules.",sections:[
 ["1. Set the questions first","Identify what management needs to decide: pricing, collections, hiring, inventory, spending, capacity or funding. Build the report around those decisions."],
 ["2. Establish the monthly close","Set cut-off rules, source-data deadlines, bank and ledger reconciliations, accrual review, inventory checks where relevant and a sign-off process."],
 ["3. Present the core financial picture","Include revenue, gross margin, operating expenses, profitability, cash, receivables, payables and key balance-sheet balances with comparable prior-period or budget data."],
 ["4. Explain variance, not only totals","For material movements, show amount, driver, evidence, whether the explanation is confirmed and the effect on the outlook. Avoid false precision when source data is incomplete."],
 ["5. Track actions and ownership","Record the issue, decision required, owner, due date and status. Revisit open actions in the next management meeting."],
 ["6. Maintain consistent definitions","Document metric definitions, reporting cut-off, data sources and exclusions so trends remain comparable over time."]
 ]}
};
const articleDetails = {
 "/article-13-week-cashflow.html":{kind:"CASH-FLOW PLANNING",title:"How to build a useful 13-week cash-flow forecast",lead:"A short-horizon forecast helps a business see when cash may be tight, which assumptions need checking and who must act next.",sections:[
 ["1. Reconcile the opening cash position","Start with bank and cash balances at a defined cut-off. Reconcile them to bank statements and identify restricted balances, uncleared payments and material transfers."],
 ["2. Forecast receipts using evidence and timing","List customer receipts by expected date, amount and confidence. Use invoice due dates, customer commitments, collection history and known disputes. Separate committed receipts from optimistic assumptions."],
 ["3. Separate committed payments from flexible spending","Include payroll, taxes, rent, loan instalments, supplier commitments and other expected outflows. Distinguish essential payments from discretionary spending and verify due dates."],
 ["4. Make the weekly view actionable","For each week, show opening cash, expected receipts, expected payments and closing cash. The next week's opening cash should agree with the prior week's closing cash."],
 ["5. Create a downside case","Model plausible collection delays, lower receipts or an unexpected payment. State assumptions clearly; a downside case is a planning scenario, not a prediction."],
 ["6. Assign actions and update weekly","Give material items an owner, record the source and last-updated date, compare forecast with actual and roll the forecast forward each week."]
 ]},
 "/article-first-90-days-accounting.html":{kind:"STARTUP OPERATIONS",title:"Starting a business: the first 90 days of accounting",lead:"A practical sequence for setting up records, establishing a close routine and making early financial information dependable.",sections:[
 ["1. Establish the record-keeping foundation","Open and use appropriate business banking, define a chart of accounts, establish invoice numbering and document storage, and set a clear process for capturing sales, purchases and expenses."],
 ["2. Define a monthly close routine","Set deadlines for bank reconciliation, receivable and payable review, expense cut-off, payroll and statutory balances. Identify preparer and reviewer responsibilities."],
 ["3. Track compliance obligations separately","Maintain an applicability register and calendar for recurring and event-based obligations. Record the trigger, owner, reviewer, filing status and proof of completion."],
 ["4. Start reporting with a few useful numbers","Review cash, revenue, gross margin, fixed costs, receivables, payables and runway assumptions. Define each metric and its source."],
 ["5. Review the process after the first quarter","Identify recurring errors, missing source documents, late approvals and unclear responsibilities. Improve the workflow before transaction volume increases."]
 ]},
 "/article-gst-purchase-reconciliation.html":{kind:"GST & TAX OPERATIONS",title:"GST purchase reconciliation: how to organise mismatches",lead:"A structured approach to matching purchase records, classifying differences and assigning evidence-based follow-up.",sections:[
 ["1. Prepare clean source data","Retain the purchase register, relevant portal statement and document-level records. Standardise GSTIN, document number, date, taxable value and tax amounts."],
 ["2. Match using more than one field","Use a combination of supplier GSTIN, normalised document number, date and value. Avoid relying on invoice number alone where suppliers use inconsistent formats."],
 ["3. Classify the differences","Separate missing invoices, timing differences, amendments, credit notes, value mismatches, duplicate records and potential eligibility restrictions."],
 ["4. Assign evidence and ownership","Create an exception log with supplier, document, amount, category, evidence required, owner, next action and target date."],
 ["5. Assess tax treatment separately","Reconciliation is not an automatic entitlement to credit. Evaluate the statutory conditions and restrictions applicable to the facts and tax period."],
 ["What a useful reconciliation output contains","A control total, matched population, exception summary, ageing of unresolved items, evidence references, reviewer sign-off and a documented adjustment trail."]
 ]},
 "/article-monthly-mis-review.html":{kind:"ACCOUNTING & MIS",title:"Monthly MIS: what a business owner should review",lead:"A decision-focused monthly review of performance, cash, working capital and follow-up actions.",sections:[
 ["1. Revenue and profitability","Review revenue against prior period, budget or forecast where meaningful. Separate volume, price and mix effects when the underlying data supports the analysis."],
 ["2. Cash and working capital","Review available bank balances, overdue receivables, disputed invoices, supplier dues, statutory payments and forecast-versus-actual cash movements."],
 ["3. Balance-sheet quality","Review bank reconciliations, advances, loans, statutory balances, inventory where relevant, fixed assets and suspense or clearing accounts."],
 ["4. Explain the exceptions","Use a variance log: issue, amount or impact, likely explanation, evidence needed, owner and next action. Distinguish confirmed facts from estimates."],
 ["5. End with actions","Finish with prioritised actions, named owners and dates. Track whether prior actions were completed and whether the expected result occurred."],
 ["Suggested monthly review pack","Profit and loss summary, cash position, receivables and payables ageing, key balance-sheet reconciliations, variance commentary and an action tracker."]
 ]}
};
function EditorialDetail({data,backHref="/resources.html"}) {
 return <main><PageHero kicker={data.kind} title={data.title} lead={data.lead}/><section className="section wrap"><article className="editorial-detail-react">{data.sections.map(([h,p],i)=><section key={h}><span className="detail-number">{String(i+1).padStart(2,"0")}</span><div><h2>{h}</h2><p>{p}</p></div></section>)}<div className="article-note-react"><strong>Practical note</strong><p>This material is general educational information. Applicability and conclusions depend on the entity, transaction facts, relevant period and current law. Verify official requirements and obtain advice for the specific situation.</p></div><p className="resource-inline-link"><a href={legacyHref(backHref)}>← Back to {backHref.includes("insights")?"Insights":"Resources"}</a></p></article></section><section className="section pale-react"><div className="wrap resource-cta-react"><p className="eyebrow">DISCUSS THE BUSINESS CONTEXT</p><h2>Clarify the requirement and the expected output.</h2><a href={legacyHref("/contact.html")}>Prepare an enquiry ↗</a></div></section></main>;
}
export function GuidePage({path}) {return <EditorialDetail data={editorialDetails[path]||editorialDetails["/guide-startup-compliance.html"]}/>;}
export function ArticlePage({path}) {return <EditorialDetail data={articleDetails[path]||articleDetails["/article-13-week-cashflow.html"]} backHref="/insights.html"/>;}
export function ContactPage(){
 const submit=(event)=>{event.preventDefault();const f=new FormData(event.currentTarget);const lines=["PRAVI WEBSITE ENQUIRY",`Name: ${f.get("name")}`,`Email: ${f.get("email")}`,`Service: ${f.get("service")}`,`Business: ${f.get("organisation")||"Not provided"}`,`Phone: ${f.get("phone")||"Not provided"}`,`Follow-up: ${f.get("contact-preference")||"No preference"}`,`Preferred window: ${f.get("preferred-window")||"No preference"}`,`Timing: ${f.get("deadline")||"Not provided"}`,"",`Requirement: ${f.get("message")}`];const url="https://wa.me/919173121611?text="+encodeURIComponent(lines.join("\n"));window.open(url,"_blank","noopener,noreferrer");};
 return <main><PageHero kicker="CONTACT PRAVI" title="Tell us what you’re building—and what needs to be clearer." lead="Share the business question, the service area and any relevant timing. The first conversation helps establish whether the requirement fits the services and scope PRAVI can undertake."/><section className="section wrap contact-grid-react"><form className="contact-form-react" onSubmit={submit}><p className="eyebrow">PREPARE AN ENQUIRY</p><h2>Tell us a little about the requirement.</h2><p>The form prepares a WhatsApp message for you to review. It does not submit automatically; you decide whether to send it.</p><label>Your name *<input name="name" type="text" autoComplete="name" minLength="2" maxLength="100" required placeholder="Full name"/></label><label>Email address *<input name="email" type="email" autoComplete="email" maxLength="255" required placeholder="name@example.com"/></label><label>Service area *<select name="service" required defaultValue=""><option value="" disabled>Select a service area</option>{["Startup, LLP & company compliance","Corporate records and ROC support","Virtual CFO & finance leadership","Accounting, bookkeeping & MIS","Business advisory & planning","Direct tax","GST compliance","Compliance coordination","Other / not sure"].map(x=><option key={x}>{x}</option>)}</select></label><details><summary>Additional details (optional)</summary><label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="25"/></label><label>Business / organisation<input name="organisation" type="text" autoComplete="organization" maxLength="150"/></label><label>Preferred follow-up<select name="contact-preference" defaultValue="No preference"><option>No preference</option><option>WhatsApp message</option><option>Phone call requested (not a confirmed appointment)</option></select></label><label>Preferred callback window<select name="preferred-window" defaultValue="No preference"><option>No preference</option><option>Morning (9 AM–12 PM IST)</option><option>Afternoon (12 PM–4 PM IST)</option><option>Evening (4 PM–7 PM IST)</option></select></label><label>Timing or deadline<input name="deadline" maxLength="150" placeholder="e.g. month-end or notice deadline"/></label></details><label>How can we help? *<textarea name="message" minLength="10" maxLength="2000" required rows="5" placeholder="Briefly describe the business question or support needed…"/></label><label className="consent-react"><input type="checkbox" required/> I understand this prepares a WhatsApp message. I will review it and choose whether to send it.</label><button className="button dark" type="submit">Continue to WhatsApp ↗</button></form><aside className="contact-aside-react"><span className="eyebrow">CONNECT WITH PRAVI</span><h2>Start with a clear conversation.</h2><a href="mailto:info@praviba.com">info@praviba.com</a><a href="tel:+919173121611">+91 91731 21611</a><a href="https://wa.me/919173121611" target="_blank" rel="noopener noreferrer">WhatsApp PRAVI ↗</a><a href="https://www.linkedin.com/company/145352736/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><p>Please do not send passwords, bank credentials, identity documents or sensitive records through an initial WhatsApp message.</p></aside></section></main>;
}
export function PrivacyPage(){
 return <main><PageHero kicker="PRIVACY & DATA — DRAFT" title="Website privacy information — publication review pending." lead="This page is a draft summary of the website's visible data flows. It is not PRAVI's final privacy policy or a compliance representation. Confirm the hosting, retention, contact and operational details below before publication."/><section className="section wrap"><article className="editorial-detail-react"><div className="article-note-react privacy-status-react" role="note"><strong>Draft — not approved for publication</strong><p>This page is intentionally excluded from search indexing. It describes known website behaviour; it does not confirm provider-side log retention or the firm's full privacy process. PRAVI still needs to confirm its registered contact details, a privacy-request contact and the hosting provider's actual log and retention settings.</p></div>{[
 ["1. Who operates this website?","The website is presented by PRAVI Business Advisors LLP. Its registered or business address and a nominated privacy-request contact have not yet been confirmed for this page."],
 ["2. Enquiry information","The current enquiry form validates the required fields and prepares a message for WhatsApp. It does not post the form to a PRAVI website server or database. No message reaches PRAVI unless the visitor reviews and sends it in WhatsApp."],
 ["3. Information you choose to include","The form can include your name, email, selected service and requirement description, plus optional contact and timing details. Do not include passwords, bank credentials, government identity numbers, confidential client data or sensitive financial records in an initial enquiry."],
 ["4. WhatsApp and external services","If you continue to WhatsApp, that service processes information under its own terms, privacy notice and settings. Social networks and third-party content delivery networks also operate under their own terms. Review those policies before sharing information through external services."],
 ["5. Browser-based workpapers and document processing","The PDF and OCR workspaces are designed to process selected files in the browser; the site does not provide a PRAVI cloud file store or intentionally upload selected documents to a PRAVI server. The tools load JavaScript libraries and, for OCR, language data from third-party CDNs. Those requests can expose technical connection information to the CDN providers. The compliance tracker stores entries in the visitor's browser storage on that device; it is not a shared PRAVI database. Do not enter confidential client information unless you have assessed the device, browser and storage risks, and export/securely manage any backup."],
 ["6. Insights publishing dashboard","A public Firebase Web App client configuration is present in the repository; it is not a private credential. The article dashboard is designed to use Google sign-in and Cloud Firestore. However, Google sign-in settings, Firestore provisioning, authorised domains, deployed rules and the authorised/unauthorised access matrix have not been independently confirmed. If enabled, published article fields are intended to be publicly readable and drafts are intended to be restricted by Firestore rules. Do not use this article CMS for client files, tax records or confidential engagement data."],
 ["7. Hosting and server logs","The website is currently published through GitHub Pages. The hosting provider may process technical information such as IP address, browser details, request time and security or error logs. Provider-side log fields, access, retention and deletion arrangements still need confirmation. The repository's _headers, .htaccess and firebase.json response-header settings are not applied by GitHub Pages, so they do not establish that custom security headers are active on the live website."],
 ["8. Cookies, analytics and browser storage","The public website code does not intentionally add analytics or advertising pixels. This should be rechecked if scripts or integrations change. The compliance tracker uses browser-local storage; its records remain on the visitor's device unless the visitor exports or otherwise shares them."],
 ["9. Requests and contact","For a privacy-related query, visitors may use info@praviba.com and identify the request as privacy-related. PRAVI should confirm a dedicated privacy-request contact and document how it verifies, routes and responds to such requests before approving this notice."]
 ].map(([h,p])=><section key={h}><h2>{h}</h2><p>{p}</p></section>)}</article></section></main>;
}


const sectorPathways = [
  {
    id:"startup", number:"01", label:"Startups & founder-led businesses",
    hint:"Entity foundations, runway and reporting",
    headline:"Connect the company's foundations to its next milestone.",
    context:"Early-stage businesses often move quickly while ownership records, accounting routines and financial visibility are still being established. The control model should be proportionate to the entity and its stage.",
    focus:[
      "Entity, ownership and governance records, with recurring and event-based responsibilities mapped to clear owners.",
      "A monthly close routine covering bank, ledger, tax and key balance-sheet reconciliations.",
      "A rolling cash runway view that links expected receipts, committed payments, hiring and funding assumptions.",
      "Management information and supporting schedules that can be explained and traced when a lender or investor requests them."
    ],
    workstreams:[
      ["Startup support","/startup-support.html","Entity records, compliance mapping and governance workflows."],
      ["Virtual CFO","/virtual-cfo.html","Cash forecasts, budgets, monthly MIS and management review."],
      ["Accounting & MIS","/accounting-mis.html","Books, reconciliations and a repeatable close process."]
    ],
    prepare:"Entity and ownership details, current trial balance, bank statements, existing compliance calendar and the latest cash forecast, where available."
  },
  {
    id:"manufacturing", number:"02", label:"Manufacturing & processing",
    hint:"Cost visibility, inventory and working capital",
    headline:"Understand what is moving through production—and what it costs.",
    context:"Manufacturing and processing businesses can have several layers between purchase, production, stock and sale. The accounting view is more useful when those movements and their assumptions can be reconciled.",
    focus:[
      "Product or process-level cost assumptions, including material, labour and production overhead allocation where reliable data exists.",
      "Reconciliation of purchases, consumption, work-in-progress, finished goods and stock movement.",
      "GST classification and input-tax-credit records supported by invoice, receipt and usage evidence, subject to the facts and law.",
      "Working-capital and cash planning that considers inventory holding, supplier terms, customer collection and planned capital expenditure."
    ],
    workstreams:[
      ["Accounting & MIS","/accounting-mis.html","Close routines, stock-related schedules and management reporting."],
      ["GST compliance","/gst-compliance.html","Books-to-portal reconciliation, exception tracking and return preparation workflows."],
      ["Business advisory","/business-advisory.html","Cost assumptions, budgets, working capital and feasibility inputs."]
    ],
    prepare:"A current trial balance, purchase and sales data, inventory/production records, bank statements, GST reports and any existing costing method or budget."
  },
  {
    id:"trading", number:"03", label:"Trading, distribution & D2C",
    hint:"Product margins, stock and cash conversion",
    headline:"Link product movement, channel economics and cash conversion.",
    context:"For trading, distribution and direct-to-consumer models, the headline sales number can hide differences in product margin, returns, discounts, inventory ageing, channel charges and collection timing.",
    focus:[
      "Product or channel-level revenue and margin analysis using consistently mapped sales, discounts, returns and direct costs.",
      "Inventory ageing, slow-moving stock and reconciliation of purchase, sale, return and stock records.",
      "Order-to-cash and purchase-to-payment controls, including marketplace or channel settlements where relevant.",
      "GST and input-tax-credit reconciliation alongside receivable, payable and 13-week cash-flow review."
    ],
    workstreams:[
      ["Accounting & MIS","/accounting-mis.html","Product/channel reporting, reconciliations and month-end close."],
      ["GST compliance","/gst-compliance.html","Return preparation support and books-to-portal exception review."],
      ["Virtual CFO","/virtual-cfo.html","Cash conversion, forecasts, budgets and periodic performance review."]
    ],
    prepare:"Sales and purchase registers, stock summary, channel/marketplace settlement statements, GST data, debtor/creditor ageing and bank statements."
  },
  {
    id:"services", number:"04", label:"Professional & knowledge services",
    hint:"Project economics, receivables and capacity",
    headline:"Make service delivery, billing and collections visible together.",
    context:"Professional and knowledge-led businesses may have limited inventory but still need a clear view of project economics, unbilled work, receivables, people costs and cash commitments.",
    focus:[
      "Client or project revenue and cost views where time, billing and cost records support a reliable allocation.",
      "Unbilled work, contract milestones, invoicing discipline, receivable ageing and collection follow-up.",
      "Consistent treatment and reconciliation of operating expenses, payroll-related records, TDS and GST workflows as applicable.",
      "A monthly reporting and cash forecast that connects pipeline assumptions, capacity, collections and fixed commitments."
    ],
    workstreams:[
      ["Accounting & MIS","/accounting-mis.html","Month-end close, expense mapping and management reporting."],
      ["Direct tax","/direct-tax.html","Tax workflow and assessment documentation, within the accepted scope."],
      ["GST compliance","/gst-compliance.html","GST data, return and reconciliation workflows, as applicable."],
      ["Virtual CFO","/virtual-cfo.html","Budgets, cash planning and performance reviews."]
    ],
    prepare:"Client/project billing data, receivable ageing, expense records, payroll summaries where applicable, bank statements and the current accounting trial balance."
  }
];

export function WhoWeHelpPage(){
  const location = useLocation();
  const requestedSector = new URLSearchParams(location.search).get("sector");
  const [active,setActive] = React.useState(() => sectorPathways.some(item => item.id === requestedSector) ? requestedSector : "startup");
  React.useEffect(() => {
    if (sectorPathways.some(item => item.id === requestedSector)) setActive(requestedSector);
  },[requestedSector]);
  const sector = sectorPathways.find(item => item.id === active) || sectorPathways[0];
  return <main>
    <PageHero kicker="WHO WE HELP · BY BUSINESS CONTEXT" title="Different business models need different finance controls." lead="Explore the operating questions that tend to matter across four business contexts. Start with the closest fit, then connect the questions to a practical finance, accounting and compliance workstream."/>
    <section className="section wrap sector-pathways-react">
      <SectionTitle kicker="CHOOSE A BUSINESS CONTEXT" title="Start with the way the business operates." copy="The same accounting or compliance task can have a different control implication depending on how a business earns, spends, holds stock and collects cash."/>
      <fieldset className="sector-selector-react">
        <legend>Select the closest business context.</legend>
        <div className="sector-selector-grid">
          {sectorPathways.map(item=><label key={item.id} className={"sector-choice-react"+(active===item.id?" is-active":"")}>
            <input type="radio" name="pravi-sector" value={item.id} checked={active===item.id} onChange={()=>setActive(item.id)} aria-label={item.label}/>
            <span>{item.number}</span><strong>{item.label}</strong><small>{item.hint}</small><b aria-hidden="true">↗</b>
          </label>)}
        </div>
      </fieldset>
      <section className="sector-detail-react" aria-live="polite" aria-atomic="true" aria-labelledby="sector-detail-title">
        <div className="sector-detail-top"><span>PRAVI / BUSINESS CONTEXT · {sector.number}</span><span>ILLUSTRATIVE REVIEW FRAMEWORK</span></div>
        <div className="sector-detail-intro">
          <p className="eyebrow">THE CONTROL QUESTION</p>
          <h2 id="sector-detail-title">{sector.headline}</h2>
          <p>{sector.context}</p>
        </div>
        <div className="sector-detail-grid">
          <article>
            <p className="sector-detail-label">AREAS TO EXAMINE</p>
            <ul>{sector.focus.map(item=><li key={item}>{item}</li>)}</ul>
          </article>
          <aside>
            <p className="sector-detail-label">CONNECTED PRAVI WORKSTREAMS</p>
            <div className="sector-workstream-list">{sector.workstreams.map(([label,href,copy])=><Link key={href} to={href}><span><strong>{label}</strong><small>{copy}</small></span><b aria-hidden="true">↗</b></Link>)}</div>
            <p className="sector-prepare"><strong>Useful starting information</strong>{sector.prepare}</p>
          </aside>
        </div>
        <p className="sector-detail-note">These are illustrative review themes, not client case studies, evidence of prior sector assignments, a fixed package or a claim of specialist authorisation. Applicability, deliverables and professional responsibilities are assessed against the entity, records, current requirements and agreed engagement.</p>
      </section>
    </section>
    <section className="section pale-react">
      <div className="wrap">
        <SectionTitle kicker="FROM CONTEXT TO SCOPE" title="A clear review before work is agreed." copy="The selected pathway helps organise the first discussion. It does not replace an assessment of the entity, transactions, available evidence or applicable professional requirements."/>
        <div className="steps-react">
          <article><b>01</b><h3>Understand the model</h3><p>Clarify the entity, how it earns and spends, its operating cycle and the business question.</p></article>
          <article><b>02</b><h3>Review the information</h3><p>Identify available records, reconciliation gaps, assumptions and statutory dependencies.</p></article>
          <article><b>03</b><h3>Agree the work</h3><p>Confirm deliverables, exclusions, responsibilities, timing and review points before commencement.</p></article>
        </div>
        <div className="resource-cta-react"><p className="eyebrow">DISCUSS YOUR BUSINESS CONTEXT</p><h2>Start with the question that matters now.</h2><p>Share the business model, current finance setup and immediate requirement. The engagement scope is confirmed separately.</p><Link to="/contact.html">Discuss your requirement ↗</Link></div>
      </div>
    </section>
  </main>;
}
