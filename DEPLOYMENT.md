# GroundCore Deployment Plan

## Mustang v1 target
Deploy GroundCore as a single HTTPS app:
- Node backend serves API + static frontend
- Supabase provides hosted Postgres
- PWA installability works from the same origin

## What is already in place
- Supabase schema + seed users
- backend API for orders/messages/alerts/thread reads/login
- static serving for `/` and `/kiosk`
- PWA manifest + service worker shell

## Recommended hosting
Use a simple Node-friendly host first:
- Render
- Railway
- Fly.io
- or any basic VPS/PaaS that can run `npm run dev:server`

## Required environment variables
- `DATABASE_URL`
- `SESSION_SECRET`
- `CHECKIN_SECRET` (recommended distinct value for kiosk session issuance)
- optional: `ALLOWED_ORIGINS` (comma-separated exact origins when frontend/API cross origins)
- optional: `SECURE_COOKIES=true` for hosted TLS-terminated environments if secure cookie inference is insufficient
- optional: `DATABASE_SSL_MODE=verify-full|require|no-verify|disable` (default `verify-full`; for Supabase/shared hosting, set `require` if your runtime does not trust the presented certificate chain)
- optional: `DATABASE_SSL_CA` (PEM CA contents, literal or `\n`-escaped, when you want verified TLS with a provider-specific CA chain)
- optional: `PORT`
- optional: `HOST` (set deliberately for the deployment target)

## Recommended target
Use the included `render.yaml` for the fastest first hosted deployment.
There is also a Render walkthrough in `docs/DEPLOY_RENDER.md`.

## Runtime command
```bash
npm run dev:server
```

On startup in shared/Postgres mode, the server now applies `schemaSql` before listening so a fresh deploy can initialize required tables automatically.

GroundCore enables TLS automatically for non-local Postgres connections. By default it verifies the server certificate (`DATABASE_SSL_MODE=verify-full`). If your Supabase/runtime combination currently fails with `self-signed certificate in certificate chain`, either provide the correct CA via `DATABASE_SSL_CA` or set `DATABASE_SSL_MODE=require` to keep TLS on without certificate verification until the trust chain is fixed upstream.

## Routes
- `/` → GroundCore ops app
- `/kiosk` → customer check-in kiosk
- `/manifest.webmanifest`
- `/sw.js`
- `/assets/*`
- `/src/*`
- `/health`
- `/bootstrap`

## Immediate pilot credentials
Create or seed the pilot users, but do **not** reuse repo-default passwords in any hosted environment.

Use unique temporary passwords, distribute them out-of-band, and force first-login rotation for every human account before broader rollout.

## Recommended next tightening
1. complete first-run operator credential rotation for every seeded account and retire any shared temporary passwords
2. stable deploy target + custom subdomain
3. HTTPS/PWA install testing on iPhone and desktop
4. run `npm run smoke:hosted` against the deployed shared-mode server (or wire it into CI) to verify auth, password-gate, throttle, pilot-path, and concurrency behavior as one pass

### Restricted GroundCore staging branch

The staging branch requires two distinct, randomly generated passwords in hosted
environments: `STAGING_STEVE_PASSWORD` and `STAGING_LINDSEY_PASSWORD`
(24–128 printable ASCII characters). Use Render secrets, never the repository.
Over HTTPS, the browser's staging prompt uses usernames `steve` and `lindsey`.
These credentials are separate from the in-app staff accounts. Distribute them
privately. The kiosk URL and QR code are both covered by the same staging gate.

Set the Render health check to `/healthz`: only a minimal readiness result is
public. Supply `DATABASE_URL` with no query parameters, `DATABASE_SSL_MODE=verify-full`,
`DATABASE_SSL_CA`, and a unique `SESSION_SECRET`. Hosted staging fails to start
with missing access passwords or database TLS configuration. Keep staging data
synthetic and verify access from a fresh browser before sharing the URL.
