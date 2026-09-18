# Cynify — cynify.io

> AI governance readiness for companies in Türkiye and the EU: a cited,
> hash-verifiable TR/EN governance report, the Article 50 Quick Check, AI
> literacy training with an Article 4 record pack, and a free mini risk test.

This repository is the public website and its serverless back end. Cynify is
not a legal advisory product and does not certify compliance; the site's
disclaimers say so on every commercial page and must not be loosened.

## 1. What is here

| Part | Where | Runs on |
|---|---|---|
| Bilingual (TR/EN) marketing site, legal pages, checkout UI, `/app` admin area | `src/` | Cloudflare Pages (static SPA + prerendered meta) |
| Edge functions: lead capture, site assistant, notifications, PayTR checkout | `supabase/functions/` | Supabase Edge Functions (Deno) |
| Database schema, RLS, notification triggers, rate-limit RPC | `supabase/migrations/` | Supabase Postgres |
| Security headers, redirects, sitemap, robots | `public/` | Cloudflare Pages |
| Deploy verification | `scripts/parity-check.sh`, `scripts/csp-browser-check.mjs` | run locally against any origin |
| Compliance evidence (editorial log, Article 50 decision log, open actions) | `compliance/` | — |

A Rust backend that was never deployed lived under `backend/` until
6 September 2026. It is archived at the git tag `archive/rust-backend` and
removed from the tree; nothing in the deployed system depends on it.

## 2. Architecture

```
Browser ──► Cloudflare Pages (cynify.io)  static SPA, _headers CSP, _redirects
   │
   ├──► Supabase Edge Functions (verify_jwt=false, each with its own gate)
   │      demo-request    Turnstile + rate limit → lead_submissions → trigger → notify-lead (SMTP)
   │      site-chat       Turnstile + rate limit → Anthropic API (no transcript stored)
   │      paytr-token     origin allowlist + rate limit → pending purchases row → PayTR get-token
   │      paytr-callback  PayTR HMAC verified → purchases upsert → trigger → notify-purchase (SMTP)
   │
   └──► Supabase Auth + Postgres (RLS)   invite-only sign-in for the /app admin area
```

Rules that hold across the code:

- **Public endpoints fail closed.** Every public function validates a bounded
  body, checks the exact-origin allowlist and a durable rate limit, and returns
  generic error codes. See `supabase/functions/_shared/public-endpoint-security.ts`.
- **Prices are decided server-side.** The PayTR token function has the only
  price table; the client sends a SKU. Callbacks are HMAC-verified before any
  read or write and are idempotent per `merchant_oid`.
- **Notifications never block writes.** Database triggers call the notify
  functions over `pg_net` out of band; a mail failure cannot lose a lead or an
  order, and the outcome is recorded on the row (`notification_status`,
  `buyer_notification_status`).
- **Admin data is protected by RLS, not by the UI.** `/app/admin/*` is gated in
  the router for UX; `has_role('superadmin')` policies are the control.

## 3. Repository structure

```
├── src/
│   ├── pages/site/          public pages (home, services, pricing, blog, long-form articles, legal, checkout results)
│   ├── pages/legal/         markdown-backed legal pages (privacy, terms, cookies, legal information)
│   ├── pages/app/           authenticated admin area (Purchases, Leads)
│   ├── components/site/     layout, forms, PayTR checkout, chat assistant
│   ├── content/legal/       legal markdown, TR + EN
│   ├── data/articles.ts     blog posts (/blog/<slug>, one URL, in-page language toggle)
│   ├── data/longform.ts     long-form co-authored pieces: /en/articles/<slug> + /tr/makaleler/<slug>,
│   │                        authors, dates, block content; hreflang pair, Article JSON-LD and og:image derive from it
│   ├── i18n/site.ts         site copy, TR + EN (key parity is tested)
│   └── integrations/supabase/db.ts   the single Supabase client (publishable key)
├── supabase/
│   ├── functions/           demo-request, site-chat, notify-lead, notify-purchase, paytr-token, paytr-callback, _shared
│   ├── migrations/          schema, RLS, triggers, rate-limit RPC
│   └── config.toml          per-function verify_jwt settings
├── public/                  _headers, _redirects, robots.txt, brand assets, sample PDFs
├── scripts/                 parity-check.sh, csp-browser-check.mjs, seo-routes.mjs (indexable pages: head,
│                            body and dist/sitemap.xml via prerender.mjs), client-routes.mjs,
│                            og-image.mjs (per-article 1200x630 social image, rendered at build from
│                            the fonts under scripts/og/fonts)
├── compliance/              editorial review log, Article 50 decision log, OPEN_ACTIONS.md
└── docs/                    hosting migration record, backlog, audits, archived Paddle decision record
```

## 4. Local development

```bash
npm ci
npm run dev                 # Vite dev server
npm test                    # vitest
npx tsc --noEmit -p tsconfig.app.json
npm run typecheck:functions # deno check on the edge-function entry points (via npx deno)
npm run build               # dist/
```

To exercise the built site with Cloudflare's own `_headers`/`_redirects`
handling, serve `dist/` through the Pages emulator and run the parity script
against it:

```bash
npx wrangler pages dev dist --port 8788
bash scripts/parity-check.sh http://127.0.0.1:8788
```

Against a local origin exactly one assertion fails by design — the Supabase
`ALLOWED_ORIGINS` allowlist rejects `127.0.0.1` — everything else must pass.

## 5. Environment

Frontend (`.env`, see `.env.example`): the Supabase URL and **publishable**
key, the Turnstile **site** key (all public by design, with in-source
fallbacks), and the optional consent-gated analytics IDs (empty by default —
when empty the scripts never load).

Edge-function secrets live in the Supabase project, never in the repo:
`CYNIFY_EDGE_SUPABASE_KEY` (an `sb_secret_` key), `ALLOWED_ORIGINS`,
`RATE_LIMIT_SALT`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_ALLOWED_HOSTNAMES`,
`ANTHROPIC_API_KEY`, `LEAD_SMTP_USER`/`LEAD_SMTP_PASSWORD`/`LEAD_NOTIFY_TO`,
`LEAD_WEBHOOK_SECRET` (also stored in Vault for the triggers), and
`PAYTR_MERCHANT_ID`/`PAYTR_MERCHANT_KEY`/`PAYTR_MERCHANT_SALT`/`PAYTR_TEST_MODE`/
`PAYTR_VERIFY_KEY`. `PAYTR_TEST_MODE` defaults to test when unset;
`PAYTR_VERIFY_KEY` (≥ 16 characters) gates the hidden ₺10 live-verification
checkout at `/purchase/verify?key=…` and is unset once it has served its purpose.

## 6. Payments (PayTR)

Online card payments exist for two fixed-price products, the Article 50 Quick
Check and the Founder Diagnostic. Cynify is the seller; PayTR is the licensed
payment institution whose hosted iframe collects the card. The flow:

1. `PaytrCheckoutButton` (Turkish locale) collects e-mail and name and calls
   `paytr-token` with a SKU. The function looks up the VAT-inclusive amount,
   builds the PayTR token hash, inserts a `pending` row in `purchases` keyed on
   the generated `merchant_oid` (stored in the `paddle_transaction_id` column,
   which predates the integration), and returns the iframe token.
2. PayTR posts the result to `paytr-callback`, which verifies the HMAC, applies
   a ranked status update (duplicates and late failures cannot regress a
   completed order) and answers `OK`.
3. The `purchases` trigger calls `notify-purchase`, which e-mails the Founder
   and the buyer ("order received — report within 3 business days").

Secrets, test mode and the callback URL are configured in the Supabase project
and the PayTR merchant panel. `docs/paddle-integration.md` is the archived
decision record of the earlier, never-launched Paddle integration.

## 7. Authentication and the admin area

Supabase Auth, e-mail + password, **sign-ups disabled** — accounts are created
by invitation. Roles live in `user_roles`; `/app/admin/purchases` and
`/app/admin/leads` are readable and updatable only by superadmins through RLS.
Password reset keeps the recovery token in the URL fragment and holds the user
on `/reset-password` until a new password is set.

## 8. Deployment

### Frontend — Cloudflare Pages, deployed from `main`

**Deploy path: push to `main` → Cloudflare Pages auto-builds → live.** There is no
manual deploy step and no upload command.

| | |
|---|---|
| Pages project | `cynify-site` |
| Production branch | `main` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Build env vars | **none required** — both public keys have in-source fallbacks |
| Staging URL | **https://preview.cynify.io** |
| Production URL | https://cynify.io |

#### Verify every deploy

`*.pages.dev` is unreachable from the founder's network — the hostname is reset
upstream, while `cynify.io` on the same Cloudflare edge returns 200. This is a
standing constraint, so `preview.cynify.io` exists permanently as the reachable
hostname for checking a deploy. Do not delete it or its DNS record.

```bash
bash scripts/parity-check.sh https://cynify.io
bash scripts/parity-check.sh https://www.cynify.io
bash scripts/parity-check.sh https://preview.cynify.io
```

**Run all three, not just one.** `www` is a separate Pages custom domain and can
diverge silently — it returned 403 for its entire existence before the migration and
nobody noticed, because nothing checked it.

The script asserts every route returns 200 (proving SPA fallback), the
`_redirects` rules fire as real 301s, the `_headers` values are applied, both
sample PDFs are byte-identical to `main`, the served bundle carries content
markers from the expected commits, and the CSP raises no violations in headless
Chromium. It prints evidence per assertion and exits with the failure count.
**Expect `failures: 0`.**

> `preview.cynify.io` is a Pages custom domain on the **same project**, so it serves
> the **production** deployment. It answers *"did this deploy land correctly"*, not
> *"is this change safe to release"* — by the time a change shows up there it is
> already live on `cynify.io`. A true pre-production gate would need a second Pages
> project tracking a non-production branch. Branch previews build at
> `https://<branch>.cynify-site.pages.dev`, reachable only from networks that do
> not reset `pages.dev`.

#### Testing the contact form: mind the rate limits

`demo-request` rate-limits every submission. Testing burns real budget, and every
rejection reaches the browser as the same generic *"Gönderilemedi."*:

| Scope | Limit | Window | Keyed on |
|---|---|---|---|
| `demo-request:ip` | **5 submissions** | 10 minutes | salted hash of the client IP |
| `demo-request:email` | **3 submissions** | 60 minutes | salted hash of the email address |

**Use a different email address for each test submission.** The buckets are separate
salted hashes, so a fresh address is immediately available — no waiting. Note the IP
limit is consumed *before* validation and the email limit *after*, so retrying with
the same address still burns IP budget. `paytr-token` has its own limit
(10 per IP per hour).

#### After changing the sample PDFs

The sample reports are served as static files with a one-year immutable cache
(`public/_headers`). **After any deploy that changes them, verify the live hashes** —
a stale CDN copy or a partial upload is otherwise invisible:

```bash
sha256sum public/samples/*.pdf
curl -s https://cynify.io/samples/cynify-ornek-rapor-tr.pdf   | sha256sum
curl -s https://cynify.io/samples/cynify-sample-report-en.pdf | sha256sum
```

The two sides must match exactly. `scripts/parity-check.sh` section 4 does this
automatically against whichever origin you point it at.

### Supabase edge functions

**These do not ship with the site build.** `npm run build` produces `dist/` and
deploys the SPA; the edge functions under `supabase/functions/` deploy on their
own. A change to the assistant's knowledge, the PayTR handlers or the notify
path is live only after a deploy — which is how the assistant drifted out of
step with the site's pricing once already.

```bash
npx supabase functions deploy site-chat            # or: paytr-token paytr-callback notify-purchase ...
npx supabase db push                               # apply new migrations
```

The Supabase CLI resolves from devDependencies; authenticate once with
`npx supabase login` and link the project. Deploying **code** needs nothing
else: runtime secrets already live in the project and are not touched by a
deploy. Set them only when they change (`npx supabase secrets set NAME=value`).

**After deploying** the assistant, confirm the running function carries the
knowledge you expect: `KNOWLEDGE_VERSION` in
`supabase/functions/site-chat/knowledge.ts` is stamped into the system prompt
for exactly this reason. Deploy it *with or after* the site merge that changes
prices or routes, never before.

## 9. Status and roadmap

Deferred engineering work is tracked in `docs/BACKLOG.md`; compliance actions
in `compliance/OPEN_ACTIONS.md`.

## 10. Licence and contact

Proprietary. All rights reserved. Contact: [hello@cynify.io](mailto:hello@cynify.io) ·
https://cynify.io. The operating entity's registered details are on the site's
legal pages.
