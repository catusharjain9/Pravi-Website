# PRAVI Phase 5 — Cross-Browser Resilience

**Status:** Draft validation branch  
**Baseline:** Current `main` after Phase 4  
**Release policy:** No merge, deployment or production configuration change is included.

## Scope

- Run the existing Playwright end-to-end suite in Chromium, Firefox and WebKit.
- Install the three supported browser engines in the quality workflow.
- Use one retry in CI, prohibit focused tests, and limit CI workers to two for predictable resource use.
- Capture screenshots, video and traces only when a test fails.
- Smoke-test critical public routes for HTTP success, document title, viewport metadata and uncaught browser exceptions.
- Check horizontal overflow at desktop (1365px) and mobile (375px) widths.
- Retain Playwright test diagnostics as a GitHub Actions artifact when the workflow fails.

## Routes covered by the additional resilience suite

Homepage, Services, Contact, Tools, GST Reconciliation, PDF Tools, OCR Tools, Cash-flow Planner, MIS Generator and Compliance Tracker.

## Explicitly not changed

- No React page, CSS, brand token, navigation, contact form or application feature code.
- No accounting, tax, GST, depreciation, currency, PDF, OCR or CSV calculation engine.
- No npm dependency or lockfile changes.
- No Office Print workflow or endpoint.
- No production deployment or GitHub Pages publishing configuration.

## Acceptance criteria

1. The existing Playwright suite passes in all three browser projects.
2. The additional route smoke tests pass at both viewport widths.
3. The full quality workflow remains green, including static, security, finance-engine, SEO and build checks.
4. Failure diagnostics are available as a workflow artifact when browser checks fail.

A green CI run is required but does not replace manual visual review or the privacy notice approval identified in Phase 4.
