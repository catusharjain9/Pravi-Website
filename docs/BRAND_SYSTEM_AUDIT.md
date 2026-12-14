# PRAVI Brand System — Phase 1 Foundation and Phase 1B Palette Consolidation

**Status:** Phase 1, Phase 1B and Phase 2A homepage/shared shell merged into `main`; Phase 1C shared Penpot library created; Phase 2B inner-page refinement and Phase 3 legacy tools theme merged into main; Phase 4 release-readiness review in progress.  
**Source of truth:** `tokens/pravi.tokens.json`  
**CSS outputs:** `src/brand-tokens.css` (React) and `assets/css/pravi-brand-tokens.css` (standalone HTML pages), both generated from the same DTCG source.

## 1. Updated working palette (yellow retained)

Following the user's direction, yellow remains the signature color while the supporting green-charcoal and olive-gray tones shift to navy and slate:

| Role | Value |
|---|---|
| Brand yellow | `#F6D365` |
| Pale yellow | `#FFF0C8` |
| Ivory canvas | `#FCF9F1` |
| Warm beige | `#FFF7E1` |
| White surface | `#FFFFFF` |
| Primary navy | `#1C2740` |
| Muted text | `#596579` |
| Stone border | `#D9D2C6` |

Poppins remains the display and body family. Inter is a supporting numeric/table family. Noto Sans Devanagari and Noto Sans Gujarati are declared as language-specific fallbacks; they are not asserted to be self-hosted yet.

## 2. Architecture decision

- The token source follows the stable DTCG Format Module 2025.10, using typed color, dimension, duration, fontFamily, fontWeight and shadow values.
- `scripts/build-brand-tokens.mjs` generates CSS variables using Node.js built-ins and keeps both React and standalone-page outputs byte-identical.
- The React token CSS is imported before application styles. Standalone tool pages import the generated token mirror through `assets/css/pravi-tool-shell.css`.
- Legacy React theme variables and the standalone tool theme both resolve to the canonical token variables.
- No new runtime library or npm dependency is added in this phase. This avoids changing the locked dependency graph before a controlled Style Dictionary integration has been tested.

The DTCG token file is designed for future Style Dictionary interoperability. The current build adapter is deliberately small and dependency-free; it is not represented as Style Dictionary itself.

## 3. Existing site findings

The React entry point loads three main stylesheets: `src/styles.css`, `src/pravi-redesign.css` and `src/pravi-pages.css`. Before this change, the shared root palette used several competing values, including `#FFE000`, `#F2C653`, `#FFFBF3`, `#1A2325` and `#E8E1D5`.

Phase 1 established canonical aliases. Phase 1B now migrates the first controlled batch of legacy palette literals across the three active React stylesheets: legacy yellow (`#FFE000`, `#F2C653`), warm paper (`#FFFBF3`), green-charcoal (`#1A2325`) and stone border (`#E8E1D5`) are mapped to their approved token values. A regression check prevents these deprecated shared values from reappearing in the active React stylesheets.

This is not a blanket replacement of every colour literal. Semantic chart series, status indicators, illustration details, and specialist data visualisations may carry meaning and are intentionally retained pending visual review. Phase 3 applies the canonical palette to 11 standalone finance and document tools: the Tools hub, GST reconciliation, tax calculators, depreciation calculator/register, currency converter, cash-flow planner, MIS generator, compliance tracker, PDF tools and OCR workspace. These pages load `assets/css/pravi-tool-shell.css` after the legacy theme layer. The shared finance-tool calculations, CSV handling, file processing, data models and user workflows are not rewritten. The PDF library notices page now uses the same token-backed utility theme.

## 4. Brand implementation rules

1. Use navy for ordinary text on ivory, beige, white and yellow surfaces.
2. Use yellow as an accent and for deliberate emphasis, not as a large continuous page background.
3. Use ivory as the primary page canvas, beige as a secondary section surface, white for content panels and stone for quiet dividers.
4. Use navy and slate as the only supporting cool tones; reserve other hues for semantic status and data visualisation.
5. Do not recolour, redraw or distort the approved logo in routine layouts.
6. Keep Devanagari/Gujarati typography separate from the Latin wordmark.
7. Preserve reduced-motion support and visible keyboard focus.

## 5. Validation

- `npm run build:brand-tokens` regenerates the CSS.
- `npm run test:brand-tokens` verifies both generated CSS outputs match the DTCG source and the app imports/uses canonical aliases.
- `npm run test:legacy-tools` verifies the standalone tool pages load the generated token mirror and final design layer.
- Playwright checks canonical colours, mobile overflow, preserved tool routes and existing tool functionality.

## 6. Deferred work

- Remaining one-off colour literals in the React stylesheets, including semantic chart series, status indicators, and specialist visualisations; migrate only after route-by-route visual review.
- Visual regression snapshots for the public routes and legacy tool pages.
- Responsive visual review of the inner-page and standalone tool systems, including screenshots at desktop, tablet and mobile widths.
- Self-hosted licensed font files and font-subsetting.
- Penpot component library and export conventions (the shared PRAVI core library is now created; deeper component composition remains ongoing).
- Style Dictionary package integration after a lockfile-safe test.
- Logo source/vector master verification with the original designer or a properly approved recreation.

These remain separate tasks because each can affect visible pages or the deployable dependency graph.
