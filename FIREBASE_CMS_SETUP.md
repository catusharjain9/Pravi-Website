# PRAVI Insights CMS — setup, publishing and security

The CMS is a lightweight article manager. Google sign-in protects the dashboard, Firestore rules control document access, and only records marked `status == "published"` are public.

## Current verified state

- The Firebase Web App client configuration is populated in `assets/js/firebase-config.js`. This is public browser configuration, not a private credential.
- The checked-in Firestore rules have passed local Firebase Emulator tests for anonymous visitors, ordinary users, verified administrators, unverified administrators, published reads, private drafts and write restrictions.
- **Production Firebase configuration has not been independently verified.** The current CI build's unauthenticated Firestore REST query returned HTTP 403 (Missing or insufficient permissions). This means production rules/API access still needs to be checked; do not assume the live CMS is operational.
- The React Insights page can display static CMS article cards generated during the website build. When generation is unavailable, it retains a client-side Firestore fallback.
- The dynamic fallback route `article.html?slug=...` remains available and stays noindex until a published document loads successfully.
- Office Print is outside this CMS and is not part of these changes.

## Production Firebase setup

1. Open the existing project in Firebase Console and confirm its project ID matches `pravi-website-9bc54` in `assets/js/firebase-config.js`.
2. Enable Google sign-in in Authentication and add the actual website host (currently `catusharjain9.github.io`) to the authorised domains. Configure the support email.
3. Confirm Cloud Firestore is created in the expected project.
4. Review `firestore.rules` and deploy only the Firestore rules and indexes from a trusted local machine:
   `firebase deploy --only firestore:rules,firestore:indexes --project pravi-website-9bc54`
   Do not weaken the rules to make the dashboard work. The rules should permit public reads only for published articles and restrict all writes to the verified authorised administrator.
5. Test production access explicitly: anonymous visitors can query published articles but cannot read drafts or write; an ordinary Google account cannot list/edit/publish; the verified administrator can create, edit, publish and unpublish.
6. Test the dashboard at `/admin.html`, publish a non-confidential test article, and verify it appears on `/insights.html`.

## Optional static SEO generation with a read-only service account

For reliable static article pages in GitHub Pages builds, the build can use a Firebase Admin service account. This is optional but recommended while the public REST query returns 403.

1. In Google Cloud IAM for the same Firebase project, create a dedicated service account for website build-time article reads.
2. Grant the minimum read-only Firestore role needed to list/read the `articles` collection (prefer `Cloud Datastore Viewer`; do not grant Editor/Owner).
3. Create a JSON key for that service account and store the complete JSON document as a GitHub Actions secret named `FIREBASE_SERVICE_ACCOUNT_JSON` in the PRAVI repository.
4. Never commit the service-account JSON, paste it into source files, or place it in a public issue or chat.
5. The quality workflow passes this secret only on a trusted `push` to `main`; pull-request builds receive an empty value. The generator verifies that the service-account project ID matches the configured Firebase project and queries only documents with `status == "published"`.
6. The generator emits one `insight-<slug>.html` page per published article, adds Article JSON-LD/canonical metadata, creates `assets/published-articles-index.json`, and includes the generated pages in `sitemap.xml`. It uses an allowlist of article fields and escapes article content before writing HTML.
7. If the secret is not configured, the build tries the public Firestore query. If that is denied, it writes an empty static index and keeps the client-side fallback; the website build does not fail.

The Admin SDK bypasses Firestore Security Rules. Keep the service account read-only and the generator's published-only filter in place. Do not use an Owner or Editor service account for this workflow.

## Article content and privacy

- Article body content is plain text. Blank lines separate paragraphs; lines beginning with `## ` or `### ` become headings; bullet lines beginning with `- ` or `* ` become lists.
- Arbitrary HTML is not accepted. The static generator HTML-escapes content before rendering.
- Publish only educational, non-confidential content. Never upload client accounting records, PAN/Aadhaar, bank statements, tax notices or other confidential documents to this CMS.
- Confirm author, reviewer, dates, legal references and factual claims before publishing.
- Complete the website privacy notice and Firebase data-flow disclosure before inviting external contributors.

## Hosting boundary

The public website is deployed on GitHub Pages, not Firebase Hosting. Do not deploy Firebase Hosting as part of the CMS setup. Firebase is used only for Authentication and Firestore unless hosting is deliberately migrated later.
