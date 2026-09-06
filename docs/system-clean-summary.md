# `system-clean` — Phase 2 summary for merge review

Branch: `system-clean` (from `main` at `c187a85`). 6 September 2026.
Fourteen commits, one per step, each behind `npm run gate` (tests, tsc, deno
check, build, Pages emulator, headless-Chromium CSP sweep, parity). Suite:
159 → 224 tests. Nothing on this branch reaches production before merge.

## What changed, by step

| Step | Commit | Change |
|---|---|---|
| A1 | `bb71264` | Undeployed Rust backend removed (tag `archive/rust-backend`), seed credential scrubbed, README/SECURITY_READINESS/CUSTOMER_ONBOARDING_BLOCKERS rewritten to what runs. |
| A2 | `3cb8dee` | Paddle chain deleted (function, package, client, tests, scratch scripts, CSP sources); `paddle_transaction_id` column kept; `scripts/gate.mjs` added. |
| A1b | `cb67b4e` | Former-partner identity sweep: zero references left; live DB holds the Founder's account only; history not rewritten. |
| A3 | `8e44f60` | Lovable scaffolding removed; standard Playwright config that runs (`npm run test:e2e`, 4 smoke tests); hero image moved. |
| A4 | `0c2757d` | `/app` demo data and five backend-less pages removed; honest Dashboard/Settings; truthful auth copy; contract sentences listed for counsel (OA-8). |
| A5 | `f53d68e` | 29 unused ui primitives and 29 unreferenced packages dropped; `npm audit` 23 → 4 (remaining need majors); supabase-js 2.115, react-query 5.102. |
| A6 | `b0e3ab8` | 18 dead i18n keys pruned; `ai.workspace*` → `ai.entry*`; French 404 remnant; three Turkish legacy URLs as edge 301s. |
| B1 | `9079d93` | Measured CSP: no `'unsafe-inline'` in `script-src`, no GTM/GA, `img-src 'self' data:`, `payment=(self "https://www.paytr.com")`; parity asserts each. |
| B2 | `6409d51` | PayTR: Turnstile + per-e-mail limit; row after token; amount check; test-mode gate; atomic callback RPC; bounded bodies; constant-time secret; hidden `live-check` SKU. |
| B3 | `5ce9896` | `lead_submissions` column-scoped grants + superadmin policies in one migration. |
| C | `65e3940` | Legal-page lockup root-caused (CRLF) and fixed; legal pages own their SEO and are prerendered/sitemapped; lazy Turnstile on forms; lead-form e-mail echo; demo-request mojibake repair + extracted validation. |
| D | `4e4cd53` | Checkout input parser with unit tests; TR/EN key parity + dead-key guard; sitemap/route consistency test (in C). |

## Final full sweep

`node scripts/gate.mjs --full` after step D (6 September 2026, 17:40 UTC+3):
224 tests, tsc, deno check, build, emulator; **74/74 pages measured, 0
skipped, 0 CSP violations** (37 sitemap routes × TR/EN, checkout step with
the `www.paytr.com` frame injected); parity 85 PASS with the single expected
failure (the emulator origin is not in `ALLOWED_ORIGINS`). Wall clock 4 min
34 s. The 14 legal pages that timed out in every earlier sweep now measure
(the lockup was a CRLF-only defect of Windows checkouts, fixed in C).

## Merge-time list (in this order)

```bash
# 1. merge system-clean into main, push, let Pages deploy; then:
bash scripts/parity-check.sh https://cynify.io           # expect failures: 0
bash scripts/parity-check.sh https://www.cynify.io
bash scripts/parity-check.sh https://preview.cynify.io

# 2. database: the two new migrations (atomic callback + test_mismatch status;
#    lead_submissions grants)
npx supabase db push --project-ref iapbtqceoubkigcurkdk

# 3. edge functions changed on the branch
npx supabase functions deploy paytr-token    --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy paytr-callback --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy notify-purchase --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy notify-lead     --project-ref iapbtqceoubkigcurkdk
npx supabase functions deploy demo-request    --project-ref iapbtqceoubkigcurkdk

# 4. retired function
npx supabase functions delete paddle-webhook --project-ref iapbtqceoubkigcurkdk

# 5. secrets (Founder; values never in the repo)
#    PAYTR_VERIFY_KEY=<random, >= 16 chars>   -- enables /purchase/verify
#    PAYTR_TEST_MODE=0                        -- only when going live
npx supabase secrets set PAYTR_VERIFY_KEY=... --project-ref iapbtqceoubkigcurkdk
```

Then the live checks: the admin Leads page loads and a note saves
(B3 grants); a `/purchase/verify?key=…` payment with a real card completes,
both e-mails arrive with the `[Canlı doğrulama]` prefix, the `purchases` row
is `completed` with both notification columns `sent`; a PayTR callback retry
changes nothing (duplicate → OK). After the first real customer payment,
remove the `live-check` SKU (`docs/BACKLOG.md`) and unset `PAYTR_VERIFY_KEY`.

## Decisions still needed

- OA-8 contract wording (counsel).
- Major upgrades for the four remaining `npm audit` findings (vite 8,
  react-router-dom 7) — separate decision, not on this branch.
- Rotation of the historical seed credential (Founder side).
