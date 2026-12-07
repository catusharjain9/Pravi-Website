# PRAVI Instagram review and publishing workflow

The weekly workflow runs each Monday at **09:00 Asia/Kolkata** and generates a review pack only. It does not publish or commit anything to the website's `main` branch.

## Required repository Actions secrets

Add these in **GitHub → catusharjain9/Pravi-Website → Settings → Secrets and variables → Actions**:

- `OPENAI_API_KEY`: used only by the scheduled draft-generation workflow.
- `INSTAGRAM_ACCESS_TOKEN`: a Meta Graph API access token for the connected Instagram Business account, with content-publishing permission. Used only by the manual publishing workflow.
- `INSTAGRAM_USER_ID`: the numeric Instagram Business Account ID, not the username or a Composio connection ID.

Do not put credentials in source files, workflow YAML, commit messages or generated review artifacts. Rotate any token that is exposed.

## Weekly review process

1. The scheduled `.github/workflows/instagram-weekly.yml` workflow generates a square image and caption using the PRAVI palette: warm ivory, bright yellow, charcoal and muted green.
2. The approved PRAVI logo lockup is composited onto the image after generation; the image is saved with a SHA-256 digest in `post.json`.
3. The workflow uploads an artifact named `pravi-instagram-review` for 14 days. It does not publish to Instagram and does not commit to `main`.
4. Open the successful workflow run, review `REVIEW.md` and inspect the image and caption. Verify every compliance statement and remove anything that is not approved.
5. If approved, run **Publish Approved PRAVI Instagram Post** manually. Enter the source review workflow run ID and set approval confirmation to **yes**. If not approved, do not run the publishing workflow.

## Publishing safeguards

- The manual workflow downloads the exact artifact identified by the supplied run ID and validates the image dimensions, file type, SHA-256 digest and caption length.
- Publishing uses Meta Graph API `v26.0`.
- Approved media files and the publication ledger are stored on a separate `instagram-media` branch. The website `main` branch is not modified by Instagram publishing.
- The publisher records a pending container before publishing and changes it to published only after Meta returns a media ID. A pending record blocks automatic retries to avoid duplicate posts; inspect the Instagram account and Meta container before manually resolving a pending record.
- The public repository is required so Meta can fetch the image from the `instagram-media` branch.
- GitHub Actions cron schedules can be delayed during high load. Use the weekly workflow's manual dispatch to create an additional review pack.
- The script never prints secret values. Meta API errors are reported without exposing the access token.

## Scope and editorial safeguards

The content mix prioritises startup and company/LLP compliance, ROC and governance records, founder due diligence, Virtual CFO, cash-flow visibility and finance controls. GST is included as one part of the wider finance function, not the dominant topic.

The image-generation prompt avoids invented credentials, testimonials, statutory due dates, legal conclusions, contact details and guaranteed outcomes. Human review remains mandatory before publication.
