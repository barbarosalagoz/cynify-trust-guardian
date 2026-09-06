# Cynify — Customer Onboarding Notes

_Audience: founder, operations. Last reviewed: 2026-09-06 (rewritten; the
2026-06-10 version described a healthcare/NIS2 product and a Rust backend that
never shipped — see git history and the `archive/rust-backend` tag)._

## What runs for real customers today

- **Public site** (TR/EN): services, pricing, blog, legal pages, contact.
- **Lead capture** (`/contact` and every service page): server-validated,
  Turnstile-screened, rate-limited, persisted to `lead_submissions`; the
  Founder is notified by e-mail via the `notify-lead` path. A lead is never
  lost if e-mail is down — the row stays `pending` and is visible at
  `/app/admin/leads`.
- **Online purchase** of the Article 50 Quick Check and the Founder
  Diagnostic through PayTR's hosted checkout (Cynify is the seller; card data
  never reaches Cynify). Orders land in `purchases`; the Founder and the buyer
  are e-mailed; fulfilment is manual — the report is produced by the audit
  engine, reviewed, and sent by e-mail within 3 business days.
- **Invoice-led services** (training, Compliance Programme, Expert Report):
  proposal and invoice, no online checkout.
- **Admin area** (`/app/admin/purchases`, `/app/admin/leads`): superadmin
  only, enforced by RLS.

## What is not a product

There is no customer workspace, AI inventory tool, monitoring or discovery
software. The `/app` area is an internal admin console. Do not describe or
demo such features.

## Before a customer's own documents are handled

1. Signed engagement letter / order form and a data-processing agreement.
2. Documents are received by e-mail or a shared folder the customer controls,
   used for the engagement only, and deleted at the end (as the FAQ states).
3. No personal data is requested for an assessment; process information only.

## Standing legal items

See `compliance/OPEN_ACTIONS.md` — in particular the reopened OA-2 (payment
wording realigned to PayTR, pending counsel review) and the September
distance-sales revision.
