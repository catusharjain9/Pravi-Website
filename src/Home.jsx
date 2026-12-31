import React from "react";
import { useReducedMotion } from "motion/react";
import { FinanceFitSelector } from "./HomeModules.jsx";

const page = path => import.meta.env.BASE_URL + path;

/* Financial contours: the same lines run from scattered to ordered as financial control improves. */
const WIDTH = 1440, HEIGHT = 420, STEPS = 44, LINES = 12, LEAD = 7;
const wave = (seed, x) => Math.sin(x * (3.1 + (seed * 1.7) % 4) + seed * 2.3) * 0.55 + Math.sin(x * (7.3 + (seed * 2.9) % 6) + seed * 4.1) * 0.45;
function contour(line, order) {
  const points = [];
  for (let i = 0; i <= STEPS; i++) {
    const x = i / STEPS;
    const scattered = 210 + wave(line + 1, x) * 165;
    const rise = x * x * (3 - 2 * x);
    const ordered = 396 - line * (13 + 6 * x) - rise * (48 + line * 9) + Math.sin(x * 9 + line * 0.16) * 9;
    points.push([x * WIDTH, scattered + (ordered - scattered) * order]);
  }
  let d = `M${points[0][0].toFixed(0)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i], [nx, ny] = points[i + 1];
    d += `Q${x.toFixed(0)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(0)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const last = points[points.length - 1];
  return { d: d + `L${last[0]} ${last[1].toFixed(1)}`, end: last[1] };
}
const stages = [
  { until: 0.34, name: "Scattered", text: "Books run behind, filings are chased and cash is judged from the bank balance." },
  { until: 0.72, name: "Organised", text: "Books close every month, GST and bank are reconciled, and every filing has an owner and a date." },
  { until: 1.01, name: "In control", text: "Cash is forecast 13 weeks ahead, and a monthly MIS shows what changed and what to decide." },
];
const ease = value => value * value * (3 - 2 * value);

function ControlContours() {
  const reduce = useReducedMotion();
  const [level, setLevel] = React.useState(reduce ? 100 : 0);
  const frame = React.useRef(0);
  React.useEffect(() => {
    if (reduce) { setLevel(100); return undefined; }
    const start = performance.now() + 500;
    const tick = now => {
      const t = Math.min(1, Math.max(0, (now - start) / 2600));
      setLevel(ease(t) * 100);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [reduce]);
  const order = ease(level / 100);
  const stage = stages.find(item => level / 100 < item.until);
  const lead = contour(LEAD, order);
  return (
    <div className="ph-contours">
      <div className="ph-contours-art" aria-hidden="true">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
          {Array.from({ length: LINES }, (_, line) => line !== LEAD && <path key={line} d={contour(line, order).d} />)}
          <path className="is-lead" d={lead.d} />
        </svg>
        <i style={{ top: `${(lead.end / HEIGHT) * 100}%` }} />
      </div>
      <div className="ph-wrap ph-contours-control">
        <div className="ph-slider">
          <label htmlFor="ph-control-level">How well are your finances under control?</label>
          <input id="ph-control-level" type="range" min="0" max="100" step="1" value={Math.round(level)} aria-valuetext={stage.name}
            style={{ "--level": `${level}%` }}
            onPointerDown={() => cancelAnimationFrame(frame.current)}
            onChange={event => { cancelAnimationFrame(frame.current); setLevel(Number(event.target.value)); }} />
        </div>
        <p className="ph-stage"><strong>{stage.name}</strong>{stage.text}</p>
      </div>
    </div>
  );
}

const services = [
  { name: "Startup advisory", href: "startup-support.html", problem: "The idea is moving faster than the company behind it.", work: "Choice of LLP or private limited, incorporation, founder records, projections and runway." },
  { name: "ROC and corporate compliance", href: "startup-support.html", problem: "Annual filings are remembered only when a notice arrives.", work: "Compliance calendar, annual filings, board and AGM papers, statutory registers." },
  { name: "GST", href: "gst-compliance.html", problem: "Your input credit and GSTR-2B don’t agree, and nobody knows why.", work: "Registration, returns, 2B reconciliation, credit review and notices." },
  { name: "Income tax and TDS", href: "direct-tax.html", problem: "Tax is worked out at the deadline, when little can still be changed.", work: "Advance tax, returns, TDS compliance, planning and scrutiny support." },
  { name: "Accounting and reporting", href: "accounting-mis.html", problem: "The books are complete only at year end.", work: "Clean-up, monthly close, chart of accounts, migration and financial statements." },
  { name: "Business advisory", href: "business-advisory.html", problem: "A large decision is waiting on numbers you can trust.", work: "Business plans, feasibility, performance analysis, processes and due diligence preparation." },
];
const cfoWork = [
  ["Every week", "Cash position, collections due and payments to approve."],
  ["Every month", "Books closed, MIS issued, and budget compared with actual."],
  ["Every quarter", "Forecast revised, margins and working capital reviewed."],
  ["When it matters", "Numbers prepared for a lender, an investor or an expansion."],
];
const reasons = [
  ["Finance and compliance sit together", "The same reconciled books feed your GST return, your board papers and your MIS. Nothing is prepared twice from different data."],
  ["Advice you can act on", "Each review ends with what changed, what it means and who does what next."],
  ["Written scope and ownership", "You know what we prepare, what your team provides and who approves it, before work begins."],
  ["Built for founders", "Reports are written for the person running the business, not only for the person auditing it."],
];
const steps = [
  ["Consultation", "You explain the business and what is worrying you."],
  ["Understanding", "We learn how you earn, spend, record and report."],
  ["Assessment", "We review books, filings and controls, then list the gaps by priority."],
  ["Implementation", "We fix the agreed gaps and set up the monthly routine."],
  ["Monitoring", "We track cash, deadlines and results with you."],
];
const tools = [
  ["GSTR-2B reconciliation", "gst-reconciliation.html"], ["GST and TDS calculators", "tax-calculators.html"], ["13-week cash flow", "cashflow-planner.html"],
  ["Monthly MIS", "mis-generator.html"], ["Depreciation and deferred tax", "depreciation-calculator.html"], ["Compliance tracker", "compliance-tracker.html"],
  ["PDF workspace", "pdf-tools.html"], ["OCR to Excel", "ocr-tools.html"], ["Currency converter", "currency-converter.html"],
];

function Arrow() {
  return <svg className="ph-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

export default function HomePage() {
  return (
    <main className="ph">
      <section className="ph-hero" aria-labelledby="ph-title">
        <div className="ph-wrap ph-hero-copy">
          <h1 id="ph-title"><span>Build stronger businesses</span> <span>with better financial decisions.</span></h1>
          <div className="ph-hero-side">
            <p>PRAVI gives founders and growing companies financial management, startup advisory and regulatory compliance from one team.</p>
            <div className="ph-actions">
              <a className="ph-button" href={page("contact.html")}>Book a consultation</a>
              <a className="ph-link" href={page("services.html")}>Explore our services <Arrow /></a>
            </div>
          </div>
        </div>
        <ControlContours />
      </section>

      <section className="ph-cfo" aria-labelledby="ph-cfo-title">
        <div className="ph-wrap ph-cfo-grid">
          <div>
            <h2 id="ph-cfo-title">A finance head for companies that don’t need one full time.</h2>
            <p>Our Virtual CFO service is an ongoing role in your business. We oversee the accounts, forecast cash and sit with you to decide what the numbers mean.</p>
            <a className="ph-link" href={page("virtual-cfo.html")}>Explore Virtual CFO <Arrow /></a>
          </div>
          <dl>{cfoWork.map(([when, what]) => <div key={when}><dt>{when}</dt><dd>{what}</dd></div>)}</dl>
        </div>
      </section>

      <section className="ph-services" aria-labelledby="ph-services-title">
        <div className="ph-wrap">
          <h2 id="ph-services-title">Start with the problem in front of you.</h2>
          <ul>{services.map(item => (
            <li key={item.name}><a href={page(item.href)}>
              <span className="ph-service-problem">{item.problem}</span>
              <span className="ph-service-detail"><strong>{item.name}</strong><span>{item.work}</span></span>
              <Arrow />
            </a></li>
          ))}</ul>
        </div>
      </section>

      <section className="ph-why" aria-labelledby="ph-why-title">
        <div className="ph-wrap ph-why-grid">
          <h2 id="ph-why-title">One set of numbers. Every filing and every decision.</h2>
          <div>{reasons.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <FinanceFitSelector />

      <section className="ph-process" aria-labelledby="ph-process-title">
        <div className="ph-wrap">
          <h2 id="ph-process-title">How an engagement works</h2>
          <ol>{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>

      <section className="ph-tools" aria-labelledby="ph-tools-title">
        <div className="ph-wrap ph-tools-grid">
          <div>
            <h2 id="ph-tools-title">Nine working tools, free to use.</h2>
            <p>Reconcile GSTR-2B, plan 13 weeks of cash or prepare a monthly MIS. The files you open are processed in your browser and are not uploaded to PRAVI.</p>
            <a className="ph-link" href={page("tools.html")}>See all tools <Arrow /></a>
          </div>
          <ul>{tools.map(([name, href]) => <li key={href}><a href={page(href)}>{name}<Arrow /></a></li>)}</ul>
        </div>
      </section>

      <section className="ph-close" aria-labelledby="ph-close-title">
        <div className="ph-wrap ph-close-inner">
          <h2 id="ph-close-title">Tell us what the business needs to decide next.</h2>
          <div>
            <p>Share where things stand today. We’ll suggest a practical first step.</p>
            <a className="ph-button is-dark" href={page("contact.html")}>Book a consultation</a>
          </div>
        </div>
      </section>
    </main>
  );
}
