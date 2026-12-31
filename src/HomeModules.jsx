import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

const founderStages = [
  {tab:"Set up",caption:"Establish the foundation",index:"01",phase:"STARTUP FOUNDATIONS",title:"Make the foundation dependable.",description:"The early decisions create the records and responsibilities that the business will rely on later.",items:[["Entity & ownership records","Clarify the chosen structure, ownership, decision rights and core corporate records."],["Registration applicability","Map registrations and permissions against the activity, location and actual facts."],["ROC calendar & governance","Set out recurring and event-based obligations, owners, reviewers and evidence."]],href:"/startup-support.html",link:"Explore startup support"},
  {tab:"Build control",caption:"Make finance visible",index:"02",phase:"FINANCE OPERATIONS",title:"Turn records into a useful view.",description:"Bring reconciliations, cash visibility and monthly reporting into one dependable operating rhythm.",items:[["Month-end & reconciliations","Close the books with bank, ledger and balance-sheet checks."],["13-week cash-flow view","Track timing, expected receipts, committed payments and scenarios."],["Monthly MIS","Explain performance, working capital, exceptions and management actions."]],href:"/virtual-cfo.html",link:"Explore Virtual CFO support"},
  {tab:"Prepare to scale",caption:"Plan the next stage",index:"03",phase:"GROWTH & READINESS",title:"Give growth a stronger operating base.",description:"Connect the growth plan to financial assumptions, evidence, governance and accountable decisions.",items:[["Budgets & scenarios","Connect growth plans to costs, headcount, margins and funding assumptions."],["Diligence-ready records","Keep schedules, reconciliations and supporting evidence organised."],["Governance & finance rhythm","Review recurring obligations, cash, reporting and open management actions."]],href:"/business-advisory.html",link:"Explore business advisory"}
];
const financeSetups = [
  {
    id:"founder", number:"01", title:"Founder-led", subtitle:"I manage finance myself",
    resultTitle:"A founder needs timely numbers—not another admin burden.",
    resultIntro:"When finance work competes with sales and operations, the business can lose a reliable view between filing deadlines.",
    watch:["Books and reconciliations may fall behind during busy periods.","Cash decisions may rely on the bank balance rather than a forward view.","Compliance follow-ups can depend on the founder remembering every action."],
    support:["Set a practical monthly close and reconciliation rhythm.","Build a 13-week cash-flow view from expected receipts and committed payments.","Map applicable obligations, evidence and owners in one working calendar."]
  },
  {
    id:"inhouse", number:"02", title:"In-house accountant", subtitle:"One person handles the day-to-day work",
    resultTitle:"A review layer protects continuity and quality.",
    resultIntro:"An internal accountant can know the business well, but a single-person process may leave limited review capacity or backup.",
    watch:["Key knowledge and month-end progress may sit with one person.","Unreviewed balances or old reconciling items can accumulate.","Management may receive reports without clear explanations or actions."],
    support:["Introduce a documented month-end checklist and review points.","Review bank, ledger and control-account reconciliations with an exception log.","Turn recurring reports into a concise MIS review and action list."]
  },
  {
    id:"ca", number:"03", title:"External CA firm", subtitle:"Year-end work and filings are handled externally",
    resultTitle:"Year-end compliance and monthly management serve different needs.",
    resultIntro:"An external CA relationship can remain valuable. The separate question is whether the business also receives timely operating information during the year.",
    watch:["Management visibility may be limited between periodic or year-end work.","Clean-up and reconciliation can bunch up near statutory deadlines.","Cash, margins and working-capital movement may be reviewed too late."],
    support:["Complement the existing professional relationship where the agreed scope allows.","Organise monthly books, reconciliations and a management reporting rhythm.","Prepare schedules and supporting records so year-end handover is more orderly."]
  },
  {
    id:"split", number:"04", title:"Split across people or systems", subtitle:"Books, tax and reporting sit in different places",
    resultTitle:"Disconnected responsibilities need one operating rhythm.",
    resultIntro:"When data and ownership are spread across teams or providers, the hand-offs can become as important as the accounting entries.",
    watch:["The same issue may be checked by several people—or missed by everyone.","Different spreadsheets and exports can create inconsistent versions of the numbers.","Open exceptions may have no clear owner or closure date."],
    support:["Set a responsibility matrix for preparation, review and approval.","Standardise the close calendar, source files and reconciliation records.","Maintain a shared exception list and a consistent monthly MIS structure."]
  }
];

export function FinanceFitSelector(){
  const [active,setActive]=React.useState("founder");
  const setup=financeSetups.find(item=>item.id===active)||financeSetups[0];
  return (
    <section className="pr-finance-fit" aria-labelledby="pr-finance-fit-title">
      <div className="pr-finance-fit-inner">
        <div className="pr-finance-fit-heading">
          <p className="pr-section-label">START WITH YOUR CURRENT SETUP</p>
          <h2 id="pr-finance-fit-title">How is finance managed<br/><em>in your business today?</em></h2>
          <p>The right support depends on how the work is organised now. Choose the closest description to see the pressure points worth reviewing and a practical control model.</p>
        </div>
        <fieldset className="pr-finance-fit-fieldset">
          <legend>Choose the setup that sounds closest.</legend>
          <div className="pr-finance-fit-options">
            {financeSetups.map(item=>(
              <label key={item.id} className={`pr-finance-fit-choice${active===item.id?" is-active":""}`}>
                <input type="radio" name="pr-finance-setup" value={item.id} checked={active===item.id} onChange={()=>setActive(item.id)}/>
                <span className="pr-fit-choice-number">{item.number}</span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
                <b aria-hidden="true">↗</b>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="pr-finance-fit-result" aria-live="polite" aria-atomic="true">
          <div className="pr-fit-result-topline">
            <span>PRAVI / FINANCE CONTROL · {setup.number}</span>
            <span>ILLUSTRATIVE GUIDANCE</span>
          </div>
          <div className="pr-fit-result-grid">
            <article className="pr-fit-result-context">
              <p className="pr-fit-result-label">PRESSURE POINTS TO WATCH</p>
              <h3>{setup.resultTitle}</h3>
              <p className="pr-fit-result-intro">{setup.resultIntro}</p>
              <ul>{setup.watch.map(item=><li key={item}>{item}</li>)}</ul>
            </article>
            <article className="pr-fit-result-action">
              <p className="pr-fit-result-label">HOW PRAVI CAN HELP STRUCTURE THE WORK</p>
              <h3>Build a more dependable rhythm.</h3>
              <ul>{setup.support.map(item=><li key={item}>{item}</li>)}</ul>
              <Link to="/contact.html" className="pr-fit-result-link">Discuss your current setup <b aria-hidden="true">↗</b></Link>
            </article>
          </div>
          <p className="pr-fit-result-note">Illustrative starting points, not a diagnosis or a fixed service package. Applicability, deliverables and professional responsibilities are confirmed after reviewing the entity, records and agreed scope.</p>
        </div>
      </div>
    </section>
  );
}

export function FounderJourney(){
  const [active,setActive]=React.useState(0);
  const reduce=useReducedMotion();
  const stage=founderStages[active];
  const handleTabKey=(event,index)=>{let next=index;if(event.key==="ArrowRight")next=(index+1)%founderStages.length;else if(event.key==="ArrowLeft")next=(index-1+founderStages.length)%founderStages.length;else if(event.key==="Home")next=0;else if(event.key==="End")next=founderStages.length-1;else return;event.preventDefault();setActive(next);event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[next]?.focus();};
  return <section className="pr-founder-journey" aria-labelledby="pr-journey-title">
    <div className="pr-journey-inner">
      <div className="pr-journey-heading">
        <p className="pr-section-label">A MORE USEFUL WAY TO THINK ABOUT THE JOURNEY</p>
        <h2 id="pr-journey-title">Different stages.<br/><em>Different controls.</em></h2>
        <p>The priorities change as a business develops. Select a stage to see the work that may need attention — the actual scope depends on the entity, facts and agreed engagement.</p>
        <div className="pr-journey-stamp"><span>PRAVI / FIELD GUIDE</span><b>01—03</b></div>
      </div>
      <div className="pr-journey-console">
        <div className="pr-journey-console-head"><span>FOUNDER PATHWAY</span><span>SELECT A STAGE <i/></span></div>
        <div className="pr-journey-console-body">
          <div className="pr-journey-tabs" role="tablist" aria-label="Business development stages">
            {founderStages.map((item,i)=><button key={item.index} type="button" role="tab" id={`pr-stage-tab-${i}`} aria-selected={active===i} aria-controls="pr-stage-panel" tabIndex={active===i?0:-1} onKeyDown={event=>handleTabKey(event,i)} onClick={()=>setActive(i)}>
              <span>{item.index}</span><strong>{item.tab}</strong><small>{item.caption}</small><b aria-hidden="true">↗</b>
            </button>)}
          </div>
          <motion.div key={stage.index} id="pr-stage-panel" className="pr-journey-panel" role="tabpanel" aria-labelledby={`pr-stage-tab-${active}`} initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.34,ease:"easeOut"}}>
            <div className="pr-journey-panel-top"><span>{stage.index} / {stage.phase}</span><b>{stage.index}</b></div>
            <h3>{stage.title}</h3>
            <p className="pr-journey-panel-intro">{stage.description}</p>
            <div className="pr-journey-items">{stage.items.map((item,i)=><article key={item[0]}><span>0{i+1}</span><div><strong>{item[0]}</strong><p>{item[1]}</p></div></article>)}</div>
            <Link to={stage.href} className="pr-journey-link">{stage.link}<b>↗</b></Link>
          </motion.div>
        </div>
        <div className="pr-journey-console-foot"><span>CLARITY → CONTROL → GROWTH</span><span>PRAVI BUSINESS ADVISORS LLP</span></div>
      </div>
    </div>
  </section>;
}
