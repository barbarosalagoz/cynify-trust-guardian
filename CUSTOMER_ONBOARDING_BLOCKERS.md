# Cynify — Customer Onboarding Blockers (Executive Summary)

_Audience: sales, founders, operations. Last reviewed: 2026-06-10._

## Can we onboard a real customer today?

**No — partially.** We can run **demos and lead capture** safely. We
**cannot** store real company data, real users, or any patient/health
data until the items in `SECURITY_READINESS.md` are completed.

## What can be safely shown as a demo today

- Public marketing site (landing, pricing, blog, legal pages, contact).
- **Demo / Contact lead capture is production-ready** for marketing use:
  every submission is server-validated, anti-bot screened, rate-limited,
  and persisted to the `lead_submissions` table. No lead is lost even
  if email delivery is offline.
- **Superadmin Leads console** (`/app/admin/leads`) is available to
  authorized platform superadmins. It enforces access via Row Level
  Security in the database — non-superadmins cannot read or update
  leads even if they reach the route. Operators can search, filter,
  mark reviewed, add internal notes, change pipeline status, and
  export CSV.
- Product UI walkthrough using built-in demo data only.
- Pricing and feature conversations.

> Operator note: until the Lovable Emails sender domain is set up, no
> notification email is sent. The lead is still persisted and visible
> in `/app/admin/leads`. Once the sender domain is configured and the
> `lead-demo-notification` / `lead-contact-notification` templates are
> registered, notifications resume automatically.

## Must be completed before storing real customer (non-clinical) data

1. Hosted Rust backend with HTTPS, secret management, and backups.
2. Real authentication (no demo bypass; tokens in httpOnly cookies or
   accepted XSS risk).
3. Server-enforced RBAC and multi-tenant isolation.
4. Customer-facing Terms, Privacy, DPA, KVKK clarification text reviewed
   by counsel.
5. Signed data-processing agreement with the customer.
6. Rate limiting + bot protection on all public forms.

## Must be completed before storing patient / health data

All of the above, plus:

1. DPIA (Data Protection Impact Assessment) signed off.
2. Encryption at rest for the database; field-level encryption for the
   most sensitive columns.
3. Append-only audit log wired end-to-end and tested.
4. Document vault with private storage, signed URLs, malware scanning,
   and per-tenant access logs.
5. Consent versioning, revocation, and tamper-evident evidence export.
6. Backup, restore drill, retention policy, and breach-notification
   runbook.
7. External penetration test report with no open critical/high findings.
8. Cyber insurance in force.

## Requires legal review (do NOT ship without)

- Privacy Policy, Cookie Policy, Terms of Use, KVKK clarification text,
  explicit consent text, DPA template, sub-processor list.
- The current legal pages on the site are scaffolding / placeholders.

## Requires infrastructure / backend work

- Deploy Rust backend, Postgres, secret store, observability, backups.
- CDN / WAF in front of the SPA and API.
- CI/CD with dependency scanning and SAST.
- Centralized log management with PII redaction.

## Requires external review

- Independent penetration test (web + API).
- Legal review of all customer-facing legal text.
- Optional: ISO 27001 / SOC 2 readiness assessment.

## TL;DR for sales

- **Sell, demo, collect leads:** ✅ today.
- **Onboard a paying customer's _operational_ data:** ⚠️ only after the
  "non-clinical" list above is done.
- **Touch a single real patient record:** 🚫 until the "patient / health
  data" list above is done **and** signed off by security + legal.