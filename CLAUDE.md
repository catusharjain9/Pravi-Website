# PRAVI website

Website of PRAVI Business Advisors LLP. Live at https://catusharjain9.github.io/Pravi-Website/. Read this before any work.

## Rules

- Never change a tool's formula, import, export or saved-data format without the owner's explicit approval.
- Keep all nine tools, the depreciation register and every page address.
- Use only the approved logo, `assets/img/pravi-approved-lockup.webp`. Never redraw, recolour, stretch or crop it.
- Never invent clients, testimonials, numbers, qualifications, experience or contact details. Do not name partners or publish the registered office unless the owner asks.
- Stay on React, Vite and GitHub Pages. Give a reason for any new dependency.
- Merging to `main` publishes the site. Work on a branch, open a pull request, show previews, and merge only when the owner says so.

## Design

- Ivory #FCF9F1 (canvas), charcoal #1F2A2E (text, dark sections), yellow #F6D365 (accents), beige #FFF7E1 (cards), stone #D9D2C6 (borders). White is allowed.
- Yellow is a fill behind charcoal text. It is too pale for text or thin lines on ivory.
- Poppins throughout. Body text 16px, nothing below 12px on React pages.
- Change colours in `tokens/pravi.tokens.json`, then run `npm run build:brand-tokens`. Keep the 49-token structure.
- Editorial layouts and purposeful motion, with reduced-motion support. No stock photos or video, stickers, tickers, or repeated card grids. Reuse the financial contour idea from the homepage.

## Copy

- Write for founders and business owners, in the voice of an experienced CA and financial controller. Plain and specific.
- Each service page states the client's problem, when the service is useful, what PRAVI delivers, how the work runs and the next step.
- No promises of tax savings or litigation outcomes. Main action: Book a consultation.
- Say "valuation support" unless the owner confirms otherwise.

## Where things are

- `src/Home.jsx`, `src/pravi-home.css`: homepage, class prefix `ph-`.
- `src/HomeModules.jsx`: finance setup selector (homepage) and founder stages (Startup support).
- `src/pages.jsx`: all other React pages. `ServiceDetail` renders the service pages.
- `src/pravi-foundation.css`: text-size floor and contrast repairs.
- `assets/css/pravi-chrome.css`: shared header and footer styles, class prefix `px-`. The markup is in `src/App.jsx` and repeated in each tool page's HTML, so change both.
- Tools: HTML files at the root, scripts in `assets/js/`, styles ending with `assets/css/pravi-tool-shell.css`.
- Older stylesheets use many `!important` rules. Prefer new class prefixes over fighting them.

## Checks

Run `npm run build`, the `test:*` scripts in `package.json`, then the Playwright tests. Look at changed pages at 1366px and 390px. After a merge, wait for the deploy and check the live site.

If the "Install Chromium, Firefox and WebKit" step hangs on GitHub, cancel the run and rerun it.

## Status on 31 December 2026

Done and live: PDF tool repairs (#81), design foundation (#82), statutory TDS interest (#83), new homepage (#84).

Next:

1. Phase 4, service pages: rewrite the six pages with distinct layouts and add a separate ROC and corporate compliance page. The homepage ROC link goes to `startup-support.html` until then.
2. Tax calculators: add the 40% GST rate, keeping older rates for earlier periods (confirm current rates first). Make the selected tab look different from the others.
3. Phase 5, tools and resources: restyle the tools hub and tool pages without touching calculations, and link the depreciation register from the hub.
4. Phase 6, remaining pages: About, Contact, Privacy (still a draft), articles, page not found.
5. Restore structured data in the published pages, and use a PNG or JPG social preview instead of SVG.
6. Phases 7 and 8: full testing, then the final launch check.

Waiting on the owner: the vector logo, which brief services are not offered yet, the current registered office, whether praviba.com is owned, final privacy wording, and any booking tool.
