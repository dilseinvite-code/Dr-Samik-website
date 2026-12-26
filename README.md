# Dr. Samik Sharma — Luxury Editorial

The reviewed SS Aesthetics website, interactive procedure-led homepage, booking popup, admin workspace and persistent image manager.

## Run locally

Requires Node.js 22 or later. No third-party runtime dependencies are required.

```sh
npm run build
npm test
npm run dev
```

Open the local URL reported by the dev server, then use `/#admin` or `/#admin/media`. Development uses isolated, in-memory media storage for testing.

## Deployment

This branch is a Cloudflare Worker implementation, not a drop-in replacement for the existing Vercel/Firestore `main` branch. The build produces `dist/server/index.js`. The hosted Worker requires an R2 binding named `BUCKET` and a trusted authentication/access boundary that restricts all admin mutations to the practice owner. The Sites-specific project ID was omitted for portability; configure the target deployment identity separately. Never expose the current write APIs to a public deployment without proper server-side administrator authorization. The booking workflow uses demo data and does not yet submit real patient information. Text settings remain browser-local. Images and placements persist in R2 on the private hosted preview. No runtime uploaded images, patient records, or credentials are included in this repository export.

## Layout

- `site/`: responsive website, admin workspace, styles, fonts and images
- `worker/`: request handling and persistent media APIs
- `scripts/`: build, local preview and tests

## Vercel deployment and client handover

The `vercel-deployment` branch is the website intended for Vercel; the original `luxury-editorial` branch remains the Cloudflare design preview. Use Node 22+, framework preset Other, build command `npm run build:vercel`, output `vercel-public` and a private Vercel Blob store. The Vercel adapter uses short-lived request OIDC credentials (or a configured Blob read/write token). Never put credentials in GitHub.

### Review deployment

- Website: https://dr-samik-website.vercel.app/
- Admin: https://dr-samik-website.vercel.app/#admin
- Image manager: https://dr-samik-website.vercel.app/#admin/media
- Consultation inbox: https://dr-samik-website.vercel.app/#admin/appointments
- Site settings: https://dr-samik-website.vercel.app/#admin/settings
- Sitemap: https://dr-samik-website.vercel.app/sitemap.xml

Sign in using the existing 64-character randomly generated hexadecimal `ADMIN_ACCESS_KEY` configured as a sensitive Production environment variable. Keep it in a password manager and share with authorised administrators only via a secure channel. Session cookies expire after eight hours; sign out on shared devices. Rotate the key and redeploy if it is compromised. Do not pass credentials in URLs or commit them.

### Manage the website

- Overview: real consultation inbox counts, procedures and media library.
- Homepage & hero: edit headline, supporting copy, starting specialty and interval; publish carousel imagery.
- Procedures: edit 11 procedure titles, descriptions and card/detail images.
- Image manager: upload JPG, PNG or WebP up to 4 MB, choose a website slot, preview and publish. The original bundled photo can be restored. Use only images authorised for public display. Do not upload identifiable patient photos without appropriate permission.
- FAQs, doctor & contact and site settings: save changes to the actual shared site; no redeployment required. Use a full international clinic phone number (with +country code).
- The consultation prompt opens four seconds after the public page is ready, including refresh, by default. Refresh returns to the top; normal section links and direct admin/procedure routes are preserved. It appears once per page load, is suppressed on admin routes, and can be disabled or adjusted.
- The site waits for the initial published content and media together before its first render; the admin entry also verifies the session and loads its initial inbox data without showing the public homepage.

### Before commercial launch

1. Review all doctor information, clinical text, illustrative imagery, contact number and WhatsApp destination with the practice. Obtain approval for public display, privacy notice and how the reception team will handle requests. No clinical outcome is guaranteed.
2. Confirm a hosting plan that permits commercial use. Vercel Hobby is for personal/non-commercial projects; the current deployment is for review. No paid upgrade was performed.
3. Add the client's chosen domain in Vercel and verify HTTPS/DNS. If necessary set `SITE_ORIGIN` to the preferred HTTPS canonical origin at build time. When approved for public discovery, set `PUBLIC_INDEXING_ENABLED=true` and redeploy. The site ships with eleven real procedure URLs, unique metadata, robots.txt, sitemap.xml, and physician structured data; review deployment remains noindex. Submit the sitemap in Search Console only after launch.
4. **Book Appointment** saves an appointment request in the private admin inbox. The form collects patient name, phone, optional age and preferred date, a brief concern or procedure of interest (200 characters maximum), and consent. **Chat on WhatsApp** opens an independent chat without submitting the form or transferring its contents. Online requests are enabled by default; the practice can pause them from **Site settings → Accept website callback requests → Save inbox setting**. When paused, the online form does not redirect to WhatsApp. Treat all submissions as private; approve privacy notice, data handling and commercial hosting before promoting the site. Do not use the inbox as a medical record. Only authenticated admins can access requests, search, change status or delete them. Preferred dates are not confirmed appointments, and no automatic appointment confirmation, SMS, email or WhatsApp is sent by the site. Reception must check the inbox regularly.
5. Agree on a retention/deletion and backup procedure with the practice. Delete records once no longer needed. The inbox has a 1,000-request capacity and basic duplicate/rate control; plan a dedicated database and additional abuse controls if volume increases. Do not use GitHub to store requests, credentials, or uploaded patient material. Keep media rights and consent records independently.
6. After activation, confirm a test request with the practice, check it appears in the private inbox, then delete the test record. Verify an approved test image uploads, publishes and restores correctly. Check the client domain, phone, WhatsApp and the popup on iOS/Android and desktop.

### Build and verification

```sh
npm ci
npm run build:vercel
npm run test:vercel
```

The test suite uses synthetic contact information and in-memory storage. It checks server-side login, unauthorized write and read rejection, same-origin enforcement, private image delivery, publication and restoration, parallel content saves, callback activation, input/consent validation, rate limits, duplicate suppression, request status and deletion, and SEO build output. Tests do not contact patients or mutate the live website.

- Mobile layouts: dedicated stacked clinical hero on narrow phones, swipeable featured procedures, touch-size controls, responsive appointment intake, safe-area-aware navigation and private-inbox cards. Desktop assets and workflows remain shared.

### Razorpay consultation payments (configuration required)

The payment integration remains disabled unless explicitly configured. When enabled, online and clinic consultations cost ₹1,000 for Indian patients and ₹2,500 for NRI patients; a captured payment is a paid request, not a confirmed appointment. Clinic staff must confirm availability and manage cancellation/refund requests through Razorpay. No refund is automatic. The existing callback intake continues when payment is disabled.

1. Activate the clinic's Razorpay account. Set preview-only environment variables `RAZORPAY_MODE=test`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `RAZORPAY_ENABLED=true`. Do not put secrets into the repository or chat. A working private Blob store and `ADMIN_ACCESS_KEY` are required. Test keys are rejected in production; live keys are rejected in preview.
2. Set a Razorpay test webhook to the **unprotected** test deployment's `/api/payments?op=webhook`, select `payment.captured` and `order.paid`, and set the same webhook secret in the preview environment. A preview protected by Vercel SSO will block Razorpay webhooks; arrange an approved webhook-accessible test deployment and verify delivery before using it. Do not disable site-wide protection casually.
3. Test checkout on actual mobile devices: both patient categories and consultation types, payment failures, closed browser, delayed capture, duplicate webhook delivery, retry, inbox records and manual refund reconciliation. Ensure the preview uses isolated test storage; it must not use the live patient inbox. Confirm the displayed cancellation and refund policy with the practice before live activation. Never use real patient information for tests.
4. Only after completed test transactions and practice approval, set production secrets and `RAZORPAY_MODE=live` / `RAZORPAY_ENABLED=true`, configure the live webhook, and deploy. Test mode and live mode webhooks and keys are separate. Verify capture and webhook delivery, and reconcile the first transactions with Razorpay. The clinic must confirm times and send online meeting links manually.

An order is created only for the server-defined fee for the selected patient category and stored with the private consultation request before checkout. The server verifies Razorpay checkout signatures and fetches payment status; only captured payments become Paid. Signed webhooks reconcile captured payments after a browser closes. Any uncertain payment must be checked in the Razorpay Dashboard before retrying. Requests linked to payment orders cannot be deleted from the appointment inbox until a proper retention/reconciliation workflow is established. Refunds are handled separately in Razorpay and are not automatically reflected in this version; staff must check the Razorpay Dashboard.

### D1 consultation storage (production)

Set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_DATABASE_ID`, and `CLOUDFLARE_API_TOKEN` as server-only production variables with account-scoped D1 Read/Edit permissions. The first successful payment configuration or inbox request creates `consultation_state` and `payment_records`, imports the existing private Blob inbox once, and preserves the Blob as a migration backup. All subsequent inbox changes use an atomic revision-checked SQL update; missing D1 credentials or D1 errors fail closed rather than writing to two stores. `payment_records` is a SQL view for payment reporting, with rupee amounts stored in paise. Run `SELECT * FROM payment_records ORDER BY created_at DESC;` in the private D1 console. Website media and editorial content remain in Blob. Verify gateway captures and webhook delivery before accepting live patient payments. Do not roll back to a Blob-only deployment after D1 starts accepting writes without reconciling both stores.

Run `node scripts/test-d1.mjs` on Node 22+ to exercise the D1 SQL against local SQLite and test migration, concurrent orders, and payment capture without charging anyone.
