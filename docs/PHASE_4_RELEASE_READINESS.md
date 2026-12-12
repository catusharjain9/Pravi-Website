# PRAVI Phase 4 — Release Readiness Audit

**Status:** In review on `website/phase-4-release-readiness`  
**Baseline:** `main` after the Phase 3 legacy-tools merge  
**Release policy:** No merge or deployment is included in this phase.

## Scope

Review the public website as a complete journey rather than as isolated page designs:

- Accessibility structure: main landmarks, page headings, image alternatives, named links and buttons, labelled form controls, safe external links and keyboard skip navigation.
- SEO hygiene: titles, descriptions, canonical URLs, robots directives and sitemap eligibility.
- Navigation: active-section state, keyboard access and routes between service information and enquiry pages.
- Conversion: verify that the enquiry form prepares the expected WhatsApp message and leaves the visitor in control of sending it.
- Shared visual consistency: align the public PDF library-notices page with the canonical standalone-tool theme.

## Changes made in this review branch

1. Unknown React routes now use a dedicated Page not found title and description and receive `noindex,follow`, rather than inheriting the homepage metadata.
2. The Office Print gateway remains `noindex,nofollow` and is excluded from the generated public sitemap.
3. The public PDF library-notices page remains indexable, receives the canonical warm-ivory browser theme, and uses the token-backed tool stylesheet.
4. Skip-navigation links and matching main-content targets have been added to the standalone finance tools, PDF notices, Office Print gateway, and private article dashboard/template.
5. The React primary navigation now marks the current top-level section with `aria-current="page"`.
6. A new Playwright release-readiness suite checks page semantics and accessible names across the public routes, skip-link keyboard focus, active navigation, not-found SEO behaviour, and the WhatsApp enquiry payload.

## Items that remain explicit release gates

- **Privacy notice approval:** the public Privacy page is deliberately marked as a draft and excluded from indexing. The registered/business address, nominated privacy-request contact, actual hosting log/retention settings and operational privacy workflow still need confirmation by PRAVI before the notice can be approved. This branch does not invent those facts or silently publish the draft as final.
- **Visual sign-off:** automated responsive tests do not replace manual screenshot review at desktop, tablet and mobile widths. The homepage, key service pages, contact journey, Tools hub, GST workpaper, PDF and OCR workspaces still require visual sign-off on representative devices.
- **Social preview verification:** confirm the actual LinkedIn, WhatsApp and other social preview rendering for the current social-card asset before release.
- **Live-host verification:** after an approved deployment, recheck the live sitemap, robots file, noindex responses and enquiry handoff at the public URL.

## Acceptance evidence

The GitHub Actions quality workflow is expected to run the production build, static quality checks, token and theme regressions, finance-engine checks, and all Playwright tests including the new release-readiness suite. A green CI run is necessary but does not by itself close the manual sign-off items above.
