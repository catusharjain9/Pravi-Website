# PRAVI Brand System — Phase 1 Foundation

**Status:** Implemented on a review branch; not yet merged into `main`.  
**Source of truth:** `tokens/pravi.tokens.json`  
**CSS output:** `src/brand-tokens.css`

## 1. Approved identity values

The token source follows the November 2026 approved identity:

| Role | Value |
|---|---|
| Brand yellow | `#F6D365` |
| Pale yellow | `#FFF0C8` |
| Ivory canvas | `#FCF9F1` |
| Warm beige | `#FFF7E1` |
| White surface | `#FFFFFF` |
| Primary charcoal | `#1F2A2E` |
| Muted text | `#66716C` |
| Stone border | `#D9D2C6` |

Poppins remains the display and body family. Inter is a supporting numeric/table family. Noto Sans Devanagari and Noto Sans Gujarati are declared as language-specific fallbacks; they are not asserted to be self-hosted yet.

## 2. Architecture decision

- The token source follows the stable DTCG Format Module 2025.10, using typed color, dimension, duration, fontFamily, fontWeight and shadow values.
- `scripts/build-brand-tokens.mjs` generates CSS variables using Node.js built-ins.
- The token CSS is imported before the React application styles.
- Legacy React theme variables are aliases to the canonical token variables where the main shared theme is declared.
- No new runtime library or npm dependency is added in this phase. This avoids changing the locked dependency graph before a controlled Style Dictionary integration has been tested.

The DTCG token file is designed for future Style Dictionary interoperability. The current build adapter is deliberately small and dependency-free; it is not represented as Style Dictionary itself.

## 3. Existing site findings

The React entry point loads three main stylesheets: `src/styles.css`, `src/pravi-redesign.css` and `src/pravi-pages.css`. Before this change, the shared root palette used several competing values, including `#FFE000`, `#F2C653`, `#FFFBF3`, `#1A2325` and `#E8E1D5`.

This phase replaces the shared root variables with canonical aliases. It does not blindly replace every colour literal in every page or specialist tool. There are legacy static pages and embedded tools with their own visual requirements; these need a separate visual audit and controlled migration.

## 4. Brand implementation rules

1. Use charcoal for ordinary text on ivory, beige, white and yellow surfaces.
2. Use yellow as an accent and for deliberate emphasis, not as a large continuous page background.
3. Use ivory as the primary page canvas, beige as a secondary section surface, white for content panels and stone for quiet dividers.
4. Avoid adding new green, blue, purple or copper brand colours without a formal identity revision.
5. Do not recolour, redraw or distort the approved logo in routine layouts.
6. Keep Devanagari/Gujarati typography separate from the Latin wordmark.
7. Preserve reduced-motion support and visible keyboard focus.

## 5. Validation

- `npm run build:brand-tokens` regenerates the CSS.
- `npm run test:brand-tokens` verifies the generated CSS matches the DTCG source and the app imports/uses the canonical aliases.
- Existing build, brand, theme, route and Playwright workflows remain in place.

## 6. Deferred work

- Full hard-coded colour-literal migration across the active React stylesheets.
- Visual regression snapshots for the public routes and legacy tool pages.
- Self-hosted licensed font files and font-subsetting.
- Penpot component library and export conventions.
- Style Dictionary package integration after a lockfile-safe test.
- Logo source/vector master verification with the original designer or a properly approved recreation.

These remain separate tasks because each can affect visible pages or the deployable dependency graph.
