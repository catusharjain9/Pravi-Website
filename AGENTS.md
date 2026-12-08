# Repository development instructions

## Project scope
- This repository contains the PRAVI Business Advisors website and browser-based professional tools.
- Do not modify, remove, rename, expose, or add dependencies to any Office Print functionality unless the task explicitly requests it. Office Print is out of scope for routine website maintenance.
- Preserve existing public tools, routes, SEO output, Firebase security rules, CSP protections, and approved PRAVI branding unless a task explicitly authorizes a change.

## Required workflow
1. Inspect the relevant implementation, tests, build scripts, and current GitHub Actions workflow before editing.
2. Make the smallest coherent change; avoid unrelated refactors.
3. Add or update automated tests for every behaviour change.
4. Run `npm ci`, `npm run build`, and the relevant test scripts locally when an execution environment is available.
5. Run `npm run test:e2e` for browser-facing changes.
6. Never report a test as passed unless its command actually completed successfully. If local execution is unavailable, state that GitHub Actions validation is pending.
7. Do not merge or deploy without explicit authorization.

## Browser testing
- Playwright is the end-to-end test runner.
- Keep tests deterministic; avoid relying on live third-party APIs or real client data.
- Capture traces, screenshots and videos for CI failures.
- Test Chromium, Firefox and WebKit as configured in `playwright.config.js`.
- Cover the common mobile and desktop viewport sizes for layout-sensitive changes.

## Security and client data
- Never commit API keys, service-account credentials, tokens, client documents, bank data, or production exports.
- Keep Firebase and other access-control tests intact.
- Prefer read-only test fixtures and mocked external services.
- Do not weaken CSP, authentication, Firestore rules, or dependency audit thresholds to make tests pass.

## Reporting
- Summarise changed files, tests actually run, CI status, known limitations, and any manual verification still required.
