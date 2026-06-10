# Cynify — Security & Production Readiness

> **Do not process real patient, medical, or other sensitive personal data
> in this application until every item in the "Critical blockers" section
> below has been completed, independently reviewed, and signed off.**

Last reviewed: 2026-06-10

---

## 1. Current architecture (what actually exists today)

| Layer | Status | Notes |
|---|---|---|
| Marketing site (React/Vite SPA) | Production-ready for marketing use | Landing, pricing, blog, demo/contact forms, legal pages (EN/TR). |
| Frontend routing / RBAC guards | Demo only | All `/app/*` routes are gated by a frontend `isAuthenticated` boolean; trivially bypassable if a backend is not enforcing the same checks. |
| Backend (`backend/`, Rust Axum) | **Code exists, not deployed from this repo.** | Designed for Postgres, JWT auth, append-only audit logs. Must be hosted, configured, and reachable for real use. |
| Database | None attached to this frontend in production | Lovable Cloud (Supabase) is wired only for the marketing demo-request edge function. The Rust backend expects its own Postgres. |
| Authentication | Disabled-by-default until backend is reachable | Demo credential bypass has been removed. Logins will fail closed if no backend is reachable. |
| Patient/clinical data | **Demo data only**, hardcoded in `src/data/*` | No real medical data is or should be entered into the app today. |
| File uploads | Not implemented | Document/evidence vault is UI scaffolding only. |
| Audit logging | Backend schema exists; frontend has no enforcement | Append-only triggers exist in `backend/crates/db/migrations/`. Not wired without the Rust API. |
| Forms (demo, contact) | Submit to a Supabase Edge Function with a `mailto:` fallback | No rate limiting, no captcha, no spam protection. |

### Frontend-only? Yes, for production purposes.

The deployed Lovable app is, today, a **frontend-only React/Vite SPA**. The
Rust backend in `backend/` is not connected to the deployed site. Until
`VITE_API_BASE_URL` is set to a hardened, hosted backend, the app must be
treated as a marketing site with a demo/login UI — **not** as a clinical
system.

---

## 2. What IS safe today

- Public marketing website (landing, blog, pricing, legal pages).
- **Lead collection via the demo / contact forms** — submissions are
  server-side validated, anti-bot screened (honeypot + dwell time),
  rate-limited per IP, and durably persisted to `public.lead_submissions`.
  Notification email is best-effort: if the email transport is not
  configured, the lead is still saved and visible to platform
  superadmins. The forms reject obvious PHI / medical data.
- **Superadmin Leads console** at `/app/admin/leads`. Access is enforced
  by Row Level Security on `public.lead_submissions` — only authenticated
  users with the `superadmin` role can `SELECT` or `UPDATE` leads.
  Operators can review, change pipeline status (`new`, `contacted`,
  `qualified`, `unqualified`, `converted`), add internal notes, and
  export CSV. `reviewed_at` / `reviewed_by` are recorded for traceability.
- Static demo of the product UI for sales conversations.

## 3. What is NOT safe today

- Real user accounts and sessions.
- Storing any company-owned operational data.
- Storing, viewing, exporting, or processing any patient or health data.
- Document/evidence upload of any real document.
- Consent capture intended to be legally relied upon.

---

## 4. Critical blockers before real customer onboarding

1. **Deploy and harden the Rust backend** (`backend/`) on managed
   infrastructure with HTTPS, secret management, automated backups,
   restricted DB network access, and rotated JWT secret.
2. **Set `VITE_API_BASE_URL`** to the hardened backend and remove any
   build that points the SPA at a missing API.
3. **Replace `localStorage` JWT storage** with httpOnly, Secure, SameSite
   cookies issued by the backend, OR accept the XSS risk explicitly in a
   threat model signed by security. (Today the token is in
   `localStorage` — any successful XSS exfiltrates the session.)
4. **Server-enforced RBAC**: every `/api/*` endpoint must check the
   caller's role(s) and tenant. Frontend route guards are UX only.
5. **Multi-tenant isolation**: every query and mutation must be scoped by
   `organization_id` from the authenticated principal — never from the
   URL or request body. Add Postgres RLS or equivalent.
6. **Real audit logging** wired end-to-end (login, logout, failed login,
   role change, patient view/create/update/delete, document up/download,
   consent create/revoke, export, admin settings change).
7. **Privacy / KVKK / GDPR legal review** of all retained pages and copy
   by qualified counsel. The current legal pages are placeholders.
8. **DPIA (Data Protection Impact Assessment)** before any health data
   is processed.
9. **External penetration test** of the backend + frontend before the
   first paying healthcare customer.
10. **Incident response, backup, and breach notification procedures**
    documented and rehearsed.

## 5. High-priority security tasks

- Tighten the CSP in `public/_headers` to remove `'unsafe-inline'`
  (requires removing inline GTM bootstrap or moving to a nonce strategy).
- **Done (2026-06-10):** server-side validation, honeypot, dwell-time
  check, per-IP in-memory rate limit (5 / 10 min), PHI keyword block,
  and durable storage in `public.lead_submissions`.
- **Done (2026-06-10):** Superadmin Leads review console with RLS-enforced
  access, lead pipeline status, internal notes, mark-as-reviewed, and CSV
  export. Email notification templates (`lead-demo-notification`,
  `lead-contact-notification`) are pre-authored as React Email components
  in `supabase/functions/_shared/transactional-email-templates/`, ready to
  be registered when the sender domain is provisioned.
- **Pending (operator action):** configure the Lovable Emails sender
  domain so notifications send automatically. Until then the
  `demo-request` edge function records `notification_status='skipped'`
  with reason `email_infra_not_configured` — leads are still saved.
  Optional `LEAD_NOTIFY_CC` / `LEAD_NOTIFY_BCC` environment variables
  may be added once email is live.
- **Still needed:** edge-level rate limiting (Cloudflare WAF / Turnstile)
  — the in-memory limiter is per Deno instance and can be bypassed
  under scale.
- **Still needed:** configure Lovable Emails (sender domain + DKIM/SPF)
  so `lead-demo-notification` and `lead-contact-notification` templates
  can be scaffolded and the operator inbox receives real notifications.
  Until then, leads must be pulled from the `lead_submissions` table.
- Add automated dependency scanning (`bun audit` / Dependabot) to CI.
- Add `noopener noreferrer` to every new `target="_blank"` link as the
  blog gains real outbound links.
- Remove or sandbox Google Tag Manager on any authenticated route once
  the app handles real data — analytics must not see PHI.

## 6. Medium-priority security tasks

- Move the GTM container ID to an env var so staging/preview is not
  reporting into production analytics.
- Add a `/robots.txt` directive to disallow `/app/*` once the app is live
  and authenticated.
- Add Subresource Integrity for any third-party script we self-host.
- Add a `well-known/security.txt` with `info@cynify.io`.
- Add structured logging on the backend with PII redaction.

---

## 7. Required production environment variables

### Frontend (`.env`)

| Variable | Sensitive? | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Public | Lovable Cloud project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public (anon) | Lovable Cloud anon key |
| `VITE_SUPABASE_PROJECT_ID` | Public | Lovable Cloud project ID |
| `VITE_API_BASE_URL` | Public | URL of the hardened Rust backend |

No other `VITE_*` variable may carry a secret — every value with the
`VITE_` prefix is shipped to the browser.

### Backend (`backend/.env`)

| Variable | Sensitive? | Purpose |
|---|---|---|
| `DATABASE_URL` | **Secret** | Postgres connection string |
| `CYNIFY_JWT_SECRET` | **Secret** | 64+ byte random for HS256 |
| `CYNIFY_JWT_ISSUER` | Public | Token issuer (`cynify.io`) |
| `CYNIFY_JWT_TTL_SECONDS` | Public | Token lifetime |
| `CYNIFY_CORS_ORIGINS` | Public | Exact allowed origins — no `*` |
| `CYNIFY_SEED_SUPERADMIN_*` | **Secret on first boot** | Rotate immediately after first login |

---

## 8. Recommended security headers

Configured in `public/_headers` (Netlify/Lovable syntax). Replicate
at the CDN / nginx layer when deploying elsewhere.

- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self)`
- A conservative `Content-Security-Policy` — tighten before clinical use.
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-site`

---

## 9. Recommended RBAC role matrix

| Role | Scope | Can do |
|---|---|---|
| Platform Superadmin | Cross-tenant | Tenant lifecycle, billing, platform settings. No clinical data access by default. |
| Organization Admin | Single tenant | Manage users, roles, org settings, view audit logs. |
| Clinic / Hospital Admin | Single tenant | Manage clinical staff, treatments, locations. |
| Agency User | Single tenant + assigned cases only | Manage referrals, see shared journey only. |
| Doctor / Medical User | Single tenant + assigned patients | Read/write clinical records for own patients. |
| Auditor / Compliance User | Single tenant | Read-only on audit logs, consents, evidence. |
| Read-only User | Single tenant | Dashboards and reports only. |

Every role check must run server-side. Frontend role checks are for UX
only.

---

## 10. Required audit log events

Login, logout, failed login, user invited, user removed, role changed,
patient record viewed, patient record created/updated/deleted, document
uploaded/downloaded/deleted, consent created/revoked, data exported,
data deleted, admin settings changed, key rotated, backup/restore.

Logs must be append-only (Postgres triggers reject UPDATE/DELETE on
`audit_logs` in the Rust backend already) and exportable.

---

## 11. Manual QA checklist (security)

- [ ] `/app/*` returns 401/redirect when no token is set.
- [ ] A token issued for Tenant A cannot read Tenant B records via URL
      tampering (e.g. `/app/patients/<other-tenant-uuid>`).
- [ ] Logout removes the token AND prevents reuse server-side.
- [ ] Failed login responses do not reveal whether the email exists.
- [ ] `bun run build` produces no source maps containing secrets.
- [ ] All forms reject payloads >1 MB and oversized fields.
- [ ] `Content-Security-Policy` blocks an injected `<script>` in a blog
      preview (test with a malicious slug).
- [ ] No `console.log` of PII in production build.
- [ ] `robots.txt` disallows `/app/*` once the app is live.
- [ ] Security headers verified with `curl -I` against production.

---

## 12. Final statement

**Do not process real patient or sensitive health data until all
critical items above are completed and reviewed by qualified
security and legal personnel.** The current deployed app is suitable
for marketing, lead capture, and product demos only.