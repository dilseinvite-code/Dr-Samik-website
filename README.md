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

## Vercel deployment

This `vercel-deployment` branch preserves the public design and ports the media backend to Vercel Functions + a **private Vercel Blob store**. The `luxury-editorial` branch remains the original Cloudflare version. On Vercel, select this branch as the production branch; the framework preset is Other, build command is `npm run build:vercel`, and output directory is `vercel-public` (configured in vercel.json).

1. Import this GitHub repository as a new project. Select `vercel-deployment` (not the older main branch).
2. Connect a private Vercel Blob store to the project; it provisions the storage token or OIDC environment.
3. Generate a strong 64-hex-character administrator access key with `openssl rand -hex 32` and set it as the sensitive environment variable `ADMIN_ACCESS_KEY` (never commit it). Keep the key in your password manager. After redeploying, visit `/#admin` to sign in; the media manager is at `/#admin/media`. The key is validated server-side and a short-lived HTTP-only session cookie is used. No write operation is permitted without that session. Upload limit is 4 MB per JPEG, PNG or WebP because of Vercel's default function request limits.
4. Verify a test upload, publish to a placement, and reload the public site. Unpublished images and their names are only available to authenticated administrators.
5. Do not advertise the appointment form as a live booking system: it is still the reviewed demo and does not transmit or store personal data. The existing clinic telephone and WhatsApp links remain available. Review all public medical text/images and configure a real approved booking workflow separately before marketing the site.

The original R2 state is not migrated; only bundled assets and code are copied. New published placements are saved in the connected private Blob store. Without the store, public pages use their bundled images and the admin upload/publish controls show a configuration error. Test locally with `npm run build:vercel && npm run test:vercel`.
