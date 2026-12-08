# PRAVI PDF Workspace — Feature Gap Audit

Date: 8 December 2026

## Current inventory after this change

The workspace contains 13 selectable tools:

- Organise: Merge, Split, Rotate, Remove Pages, Extract Pages.
- Optimise: Compress, Unlock.
- Convert: PDF to JPG, JPG/PNG to PDF, PDF to Word, PDF to Excel.
- Edit: Add Page Numbers, Watermark.

PDF-to-Word creates an editable DOCX containing selectable text with page boundaries and line flow. It does not recreate the PDF's original graphics, typography, precise layout, form fields or complex tables.

PDF-to-Excel creates an XLSX workbook with a Read Me sheet, a complete line-by-line extraction sheet and a separate layout worksheet for each selected page. Cell boundaries are estimated from the horizontal gaps between PDF text items. This is not equivalent to deterministic table recognition and every extracted figure must be checked against the original.

Both converters run in the user's browser. They need internet access to load the pinned PDF.js, docx and SheetJS libraries, but do not upload the PDF file to PRAVI servers. Image-only/scanned pages need OCR through the separate PRAVI OCR Workspace first.

## Additional capabilities worth considering

| Priority | Missing capability | Why it matters | Implementation caution |
|---|---|---|---|
| High | Protect PDF with password | Common confidentiality control for sharing client records | Use an audited PDF encryption engine; test AES-256 interoperability, permission flags and password handling |
| High | Reorder pages / visual page organiser | Users can rotate, extract and remove pages but cannot visually rearrange pages in one output | Add thumbnails, drag-and-drop ordering, keyboard alternatives and page-level preview |
| High | Crop PDF pages | Useful for statements, receipts and scanned annexures | Preserve original content where possible; support page boxes and per-page application |
| Medium | PDF to PNG | Lossless page-image export for charts, annexures and evidence | Add resolution controls and ZIP output; PDF-to-JPG already covers image export |
| Medium | Add image watermark | Current watermark supports text only | Support transparent PNG/JPEG, scaling, placement and opacity |
| Medium | Sign PDF | Common review and approval workflow | A visible signature image is not a cryptographic digital signature; avoid presenting the two as equivalent |
| Medium | Searchable OCR PDF | The separate OCR workspace extracts text and exports Excel/TXT, but does not produce a searchable PDF layer | Needs reliable text positioning, language support, and careful preservation of original page images |
| Conditional | True redaction | Needed for removing confidential information from PDFs | Do not add a black rectangle overlay; only claim redaction after removing underlying text, images, metadata and recoverable content and testing the output |
| Conditional | Edit existing text/images | Not a simple browser utility and may damage layout | Consider only with a robust PDF editing engine and explicit limitations |

## QA / acceptance controls

- Use synthetic PDFs only; never use confidential client records in third-party test services.
- Verify normal, multi-page, scanned, mixed scanned/digital, encrypted, malformed and unusual-font documents.
- For Word, compare extracted text and page sequence. Original layout, images and tables are not guaranteed.
- For Excel, reconcile row counts and sample figures with the source; column grouping is a heuristic.
- Test Chrome, Edge, Firefox and mobile Safari/Chrome, CDN failures, worker loading, large files, memory pressure and page-range validation.
- Keep production release blocked until the new conversions pass real browser tests and the PDF workspace's existing release gates are completed.

## Recommendation

The next most valuable additions are **Protect PDF**, **Reorder Pages**, and **Crop PDF**. True redaction and cryptographic signing should be separate, carefully scoped projects because an unsafe approximation could create a false sense of document security.
