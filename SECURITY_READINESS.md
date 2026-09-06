# Cynify — Security posture and readiness

Last reviewed: 2026-09-06 (rewritten after the Phase 1 security review; the
2026-06-10 version described a healthcare/clinical product with a Rust
backend that was never deployed — see git history and the tag
`archive/rust-backend`).

## 1. What actually runs

| Layer | Status | Notes |
|---|---|---|
| Marketing site (React/Vite SPA) | Production | Cloudflare Pages; `_headers` CSP/HSTS/COOP/CORP applied at the edge and asserted by `scripts/parity-check.sh`. |
| Lead capture (`demo-request`) | Production | Turnstile, honeypot, dwell time, bounded body, strict validation, PHI keyword block, durable per-IP and per-e-mail rate limits (fail closed), rows in `lead_submissions`; Founder notified over SMTP via a `pg_net` trigger. |
| Site assistant (`site-chat`) | Production | Turnstile, per-IP limits (12/10 min, 100/day), bounded transcript, no transcript persistence; answers from a versioned knowledge base. |
| Online payments (`paytr-token`, `paytr-callback`) | Production (test mode until PayTR live-mode approval) | Server-side price table; PayTR HMAC verified before any write; ranked idempotent status; secrets from env only, never logged. |
| Order/lead notifications (`notify-lead`, `notify-purchase`) | Production | Shared-secret header (Vault-backed), called by database triggers, outcomes recorded on the row. |
| Authentication | Production, invite-only | Supabase Auth; sign-ups disabled; 12-character password policy; recovery token kept in the URL fragment. |
| Admin area (`/app/admin/purchases`, `/app/admin/leads`) | Production | Router gate for UX; RLS `has_role('superadmin')` is the control; money columns writable by the service role only. |
| Card data | Never touches Cynify | Entered on PayTR's hosted page inside an iframe; Cynify receives order status, reference and amount. |
| Customer documents, health or clinical data | Not processed by this system | Engagement documents are exchanged outside the site and deleted at the end of an engagement. |

## 2. Controls in place

- **Public endpoints fail closed** (`supabase/functions/_shared/public-endpoint-security.ts`): exact-origin CORS with `Vary: Origin`, bounded JSON bodies, salted subject hashing for rate-limit keys (salt ≥ 32 chars required), Turnstile action + hostname checks, rate-limit RPC failure → 503.
- **Secrets**: none in the repository at HEAD (verified by pattern sweep and by tests that grep the handlers); the only public values are the Supabase publishable key and the Turnstile site key. `.env*` is ignored. The one historical `.env` commit (March 2026) carried the anon key of a retired project.
- **Database**: RLS enabled on every application table; `private.edge_rate_limits` reachable only through a `SECURITY DEFINER` RPC granted to the service role; notification trigger functions are `SECURITY DEFINER` with empty `search_path`, read their secret from Vault, and swallow their own errors so a mail failure can never roll back a write.
- **Edge-function type safety**: `npm run typecheck:functions` runs `deno check` on the entry points (a wrong-arity call to the rate limiter shipped once and crashed `paytr-token`; the check catches that class).
- **Payments**: amount never taken from the client; `merchant_oid` alphanumeric and random; callback hash verified with a timing-safe compare before any read; duplicate or late deliveries cannot regress a completed order; buyer address echoed before payment (an autofilled address once sent a confirmation to the wrong inbox).

## 3. Open items (from the 6 September 2026 review, tracked on `system-clean`)

- Turnstile and a per-e-mail limit on `paytr-token`; insert the pending row only after PayTR returns a token.
- Callback: compare `total_amount` with the stored amount and `test_mode` with `PAYTR_TEST_MODE`; mismatches must not complete an order or fire notifications.
- Constant-time secret compare in `notify-purchase`; bounded bodies on every server-to-server endpoint; `cf-connecting-ip` only for rate-limit subjects; atomic status upsert; pruning job for `edge_rate_limits`.
- Column-scoped grant for `lead_submissions` so the admin Leads page and the migrations agree.
- CSP: drop `'unsafe-inline'` from `script-src`, remove the unused Paddle/profitwell/GTM/GA sources, name PayTR in `payment=`, narrow `img-src` to measured hosts — each change re-measured in a real browser and asserted in `parity-check.sh`.
- Rotate the seed credential that the archived Rust backend carried in `backend/.env.example` (it is in git history permanently).

## 4. Needs the Supabase / Cloudflare / PayTR dashboards (not verifiable from the repo)

Password policy and leaked-password protection; auth redirect allow-list includes `https://cynify.io/reset-password`; exposed API schemas exclude `private` and `vault`; live grants on `lead_submissions`; no dashboard-created webhooks duplicating the triggers; `PAYTR_TEST_MODE` value; PayTR notification URL and account-level test mode; Turnstile hostname allow-lists; Cloudflare Pages build variables (analytics IDs must stay empty unless consent flows are reviewed).

## 5. Security headers (as served)

`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`,
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
(camera/microphone/geolocation denied; `payment` delegated only to the checkout
origin), `Cross-Origin-Opener-Policy: same-origin`,
`Cross-Origin-Resource-Policy: same-site`, and a `Content-Security-Policy`
with `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`,
`form-action 'self' mailto:`. The exact policy lives in `public/_headers`;
every source in it must be justified by a browser measurement, not inferred.

## 6. Former team member: identity sweep (6 September 2026)

The repository tree carries no reference to the former partner (name, Turkish
spelling, or e-mail address) as of Phase 2 step A1b. Swept case-insensitively
across tracked, untracked, ignored and hidden files: code, docs, migrations,
seed SQL, tests, i18n, `compliance/`, `.lovable/`, comments and environment
examples. The only place the identity ever lived in code was the seed
configuration of the undeployed Rust backend (`backend/.env.example`,
`backend/crates/api/src/config.rs`, `backend/README.md`) plus two lines of the
old root README; all of it was removed in step A1 and survives only under the
tag `archive/rust-backend` and in git history, which is deliberately **not**
rewritten.

No migration or seed file inserts a user or role under that identity;
`handle_new_user` only mirrors whoever Supabase Auth creates, and sign-ups are
disabled. The live database was read before deciding whether a removal
migration was needed: `auth.users`, `profiles` and `user_roles` hold exactly
one account (the Founder, roles `user` + `superadmin`), so none was written.
There is no seed-superadmin mechanism left in this system: superadmin is
granted by inserting a `user_roles` row for an existing Auth user, and nothing
reads a default e-mail or password from configuration.

## 7. Manual QA checklist

- [ ] `bash scripts/parity-check.sh https://cynify.io` → `failures: 0` after every deploy (also `www.` and `preview.`).
- [ ] A signed-out visit to `/app/admin/purchases` redirects to `/login`; a non-superadmin session sees no rows.
- [ ] A PayTR test payment: success page shows the `merchant_oid`, both e-mails arrive, the `purchases` row is `completed` with `notification_status` and `buyer_notification_status` = `sent`; a callback retry changes nothing.
- [ ] Failed login copy is identical for unknown and wrong-password addresses.
- [ ] No `console.*` line in any edge function prints a secret (covered by `src/test/paytr.test.ts`; re-check when adding functions).
