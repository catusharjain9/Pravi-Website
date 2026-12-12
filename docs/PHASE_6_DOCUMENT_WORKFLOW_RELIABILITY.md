# PRAVI Phase 6 — Document Workflow Reliability

**Status:** Draft validation branch  
**Baseline:** Current `main` after Phase 5 merge  
**Release policy:** No merge or production deployment is included.

## Objective

Increase confidence in the document-processing workspaces using synthetic files and actual browser-generated outputs. Keep accounting and GST logic unchanged.

## Changes in this phase

1. Update OCR Excel export from the older jsDelivr `xlsx@0.18.5` reference to the official SheetJS `0.20.3` CDN build already used by the PDF and GST workspaces.
2. Add a static dependency regression guard so the OCR exporter cannot silently return to `xlsx@0.18.5`.
3. Extend genuine PDF browser tests to cover split, rotate, remove pages, extract pages, page numbering, watermark, image-based compression, PDF-to-JPG ZIP output, image-to-PDF creation, and the unlock password/authorisation checks.
4. Add a searchable-PDF OCR test that verifies the digital-text extraction path and validates the generated three-sheet Excel workpaper.
5. Add a GST reconciliation test that uploads real XLSX workbooks generated in the browser, checks the reconciliation classification, and validates the exported CSV report.
6. Add static coverage checks for all 13 PDF workspace operation cards and processing branches.

## Synthetic test data and privacy

The added tests generate small in-memory PDFs, one-pixel PNG fixtures and workbook rows with fictional GSTINs and invoice references. No client files, bank statements, tax identifiers or production exports are used.


### Dependency advisory context

The previous OCR URL referenced SheetJS CE `0.18.5`. The upstream advisories identify versions through `0.19.2` as affected by CVE-2023-30533 (prototype pollution) and versions before `0.20.2` as affected by CVE-2024-22363 (regular-expression denial of service). The adopted `0.20.3` official CDN build is above both remediation thresholds:
- [SheetJS advisory — CVE-2023-30533](https://cdn.sheetjs.com/advisories/CVE-2023-30533)
- [SheetJS advisory — CVE-2024-22363](https://cdn.sheetjs.com/advisories/CVE-2024-22363)

This is a targeted correction for the OCR export library reference, not a complete third-party dependency or supply-chain audit.

## Explicitly not changed

- No GST matching, tolerance, tax calculation or accounting logic.
- No PDF transformation engine behaviour.
- No OCR recognition thresholds, recognition languages or scanned-image processing logic.
- No React page, brand token, CSS or navigation.
- No Office Print functionality.
- No npm dependency or lockfile changes.
- No merge or Pages deployment.

## Acceptance criteria

1. Static tool-coverage checks pass, including the OCR SheetJS dependency guard.
2. The extended PDF tests pass in supported browser projects.
3. Searchable digital PDF extraction and OCR Excel workpaper export pass.
4. Real XLSX import, GST reconciliation and CSV export tests pass.
5. The full quality workflow remains green, including existing finance, security, SEO, design and route checks.

## Remaining manual limits

- This phase's OCR test covers selectable digital PDF text and Excel export. It does not run the full Tesseract scanned-image recognition workflow or download multiple language models in CI; those remain to be tested manually with synthetic scans in English, Hindi and Gujarati.
- PDF unlock tests cover the password and authorisation safeguards. They do not test successful decryption against a password-protected fixture.
- Compression, PDF-to-JPG and image-to-PDF depend on browser canvas/PDF libraries. The CI tests use small synthetic files and do not establish performance on large, complex client PDFs.
- A successful workbook import test does not guarantee compatibility with every vendor's GST or purchase-register layout. Column mappings and source reconciliations still require operator review.
- No confidential production document should be uploaded to the public browser tools as part of testing.
