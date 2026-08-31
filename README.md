# Cynify

> **Compliance-driven cyber resilience and secure patient data automation for regulated organizations.**

Cynify is a B2B platform built for healthcare providers, clinics, hospitals, and health-tourism agencies that operate under NIS2-aligned obligations. It provides a hardened operational layer for **authenticated workflows, immutable audit trails, evidence collection, and RBAC-protected administration** — designed so that compliance is the by-product of how the system runs day to day, not a quarterly scramble.

Cynify is **not** a legal advisory product and does not certify compliance. It is the operational substrate that makes evidence, traceability, and control demonstrable.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Core Features](#2-core-features)
3. [Architecture](#3-architecture)
4. [Repository Structure](#4-repository-structure)
5. [Local Development Setup](#5-local-development-setup)
6. [Environment Variables](#6-environment-variables)
7. [Authentication & Seeded Superadmin](#7-authentication--seeded-superadmin)
8. [API & Frontend Integration](#8-api--frontend-integration)
9. [Security & Compliance](#9-security--compliance)
10. [Status & Roadmap](#10-status--roadmap)
11. [Deployment](#11-deployment)
12. [License & Contact](#12-license--contact)

---

## 1. Project Overview

Regulated organizations — particularly in healthcare and health tourism — are increasingly required to demonstrate **operational cyber resilience**, not just policy. NIS2, KVKK, GDPR, and sector-specific obligations all converge on the same demand: prove, with evidence, that critical workflows are controlled, logged, and recoverable.

Cynify addresses this by providing:

- A **command-center UI** for clinical and back-office operations (patients, appointments, treatments, payments).
- A **Rust-based automation engine** that owns workflow state machines, job execution, and evidence registration.
- An **append-only audit log** with database-enforced immutability.
- **Role-based access** with a strict superadmin / admin / staff hierarchy.
- **Tenant-aware design** so clinics and partner hospitals operate in isolated workspaces.

The product is positioned for serious customer conversations: payment-safe (Paddle merchant-of-record), audit-aware, and architecturally separated so business-critical logic is **never** the frontend's responsibility.

---

## 2. Core Features

### Authentication & RBAC
- Email + password sign-in, Argon2id password hashing.
- HS256 JWT issuance (12 h TTL, issuer pinned to `cynify.io`).
- Role hierarchy: **`superadmin > admin > staff > user`**, enforced server-side via typed guards.
- Idempotent superadmin seeding on backend boot.
- `must_change_password` flag for first-login enforcement.

### Automation Engine
- Workflow definitions with explicit state machines.
- Workflow runs with status transitions (`queued → running → succeeded / failed`).
- Job queue with retry-aware status (`pending`, `running`, `succeeded`, `failed`, `dead_letter`).
- Manual triggers gated by RBAC and audit-logged.
- Evidence registry (`pending`, `verified`, `expired`) tied to workflow runs.

### Compliance-Oriented Records
- **Append-only `audit_logs`** with `BEFORE UPDATE/DELETE` triggers that raise — immutable from inside the database itself.
- Severity classification (`info`, `warning`, `critical`).
- Timestamped, actor-attributed entries for every security-relevant action.
- Long-term retention friendly (no in-place mutation).

### Operational Modules (UI)
- Dashboard, Patients, Appointments, Treatments, Payments.
- Audit Logs and Security Incidents with deep-inspection modals.
- Workflows, Jobs, and Evidence pages backed by the Rust API.
- Superadmin console for user/role visibility.

### Multi-Tenant Awareness
- Schema and role design assume clinic/agency-scoped workspaces.
- Superadmins can cross tenant boundaries; staff cannot.

### Admin & System Visibility
- `/api/admin/users` and `/api/admin/users/:id/roles` for user and role management.
- System health summary endpoint (`/api/dashboard/health`).
- Audit log access restricted to `admin` and above.

---

## 3. Architecture

Cynify is split into **three independent layers**, each with a clear owner and responsibility boundary.

```
┌──────────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                     │
│   UI, routing, bilingual EN/TR copy, JWT-bearing API client      │
└───────────────────────────┬──────────────────────────────────────┘
                            │  HTTPS  /api/*
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                Rust Backend (Axum + SQLx + Tokio)                │
│  Auth · RBAC · Workflow & Job state machines · Audit · Admin     │
└───────────────────────────┬──────────────────────────────────────┘
                            │  TCP 5432
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                  PostgreSQL 16 (Docker / managed)                │
│  Canonical persistence · Enums · Append-only audit triggers      │
└──────────────────────────────────────────────────────────────────┘
```

| Layer            | Responsibility                                                                 |
|------------------|--------------------------------------------------------------------------------|
| **UI**           | Render state returned by the API. No business logic, no role decisions.        |
| **API**          | Routing, JWT extraction, request validation, error mapping.                    |
| **Business**     | Workflow + job state machines, audit writes, RBAC checks (Rust crates).        |
| **Persistence**  | PostgreSQL — single source of truth, enum-typed columns, immutable audit log.  |

**Critical principle:** No state transition is allowed from the frontend without going through a typed Rust handler. The frontend cannot mutate audit logs, cannot self-elevate roles, and cannot bypass workflow state machines.

For a full architectural narrative, see [`BACKEND.md`](./BACKEND.md).

---

## 4. Repository Structure

```
cynify/
├── backend/                          # Rust workspace — production backend
│   ├── Cargo.toml                    # Workspace manifest
│   ├── docker-compose.yml            # Postgres + API for local dev
│   ├── Dockerfile                    # Multi-stage release image
│   ├── .env.example                  # Backend environment template
│   ├── README.md                     # Backend-specific documentation
│   └── crates/
│       ├── api/                      # Axum HTTP layer (binary: cynify-api)
│       │   └── src/routes/           # auth, automation, audit, admin
│       ├── domain/                   # Shared types + DomainError
│       ├── db/                       # SQLx pool + migrations
│       │   └── migrations/           # Versioned SQL migrations
│       ├── auth/                     # Argon2 + JWT + role hierarchy + seeding
│       ├── audit/                    # Append-only audit writer
│       └── automation/               # Workflow / job / evidence engine
│
├── src/                              # React + Vite frontend
│   ├── pages/                        # Public + /app authenticated routes
│   │   └── app/                      # Dashboard, Patients, Workflows, etc.
│   ├── components/                   # UI components (shadcn/ui based)
│   ├── hooks/                        # React Query hooks (API integration)
│   ├── contexts/                     # Auth + Language contexts
│   ├── lib/api.ts                    # Bearer-JWT API client
│   └── integrations/supabase/        # Preview-only auth scaffolding
│
├── supabase/                         # Preview-only scaffolding
│   ├── functions/                    # demo-request, seed-superadmin (preview)
│   ├── migrations/                   # Preview database (NOT production)
│   └── config.toml
│
├── public/                           # Static assets (favicons, logos)
├── BACKEND.md                        # Architectural overview
├── README.md                         # This file
├── package.json                      # Frontend dependencies
├── vite.config.ts                    # Frontend build config
└── tailwind.config.ts                # Design system tokens
```

> **Note on `supabase/`**: this directory exists only to power the in-browser Lovable preview (marketing site, demo-request lead capture, preview auth). **All production-grade authentication, RBAC, audit, and automation logic lives in `backend/`.**

---

## 5. Local Development Setup

### Prerequisites
- **Docker** and **Docker Compose** (for Postgres + backend image).
- **Rust 1.82+** (only if running the backend outside Docker — `rustup default stable`).
- **Node 20+** and **bun** (or npm / pnpm) for the frontend.

### Step 1 — Clone the repository
```bash
git clone https://github.com/<your-org>/cynify.git
cd cynify
```

### Step 2 — Configure backend environment
```bash
cd backend
cp .env.example .env
# Generate a strong JWT secret and replace CYNIFY_JWT_SECRET:
#   openssl rand -base64 64
```

### Step 3 — Start PostgreSQL + the Rust API via Docker
```bash
docker compose up -d --build
```

This will:
1. Start PostgreSQL 16 with a healthcheck.
2. Build the `cynify-api` release binary.
3. Wait for Postgres to be healthy.
4. Run all SQL migrations in `crates/db/migrations`.
5. Seed the superadmin (idempotent — see [Section 7](#7-authentication--seeded-superadmin)).
6. Listen on `http://localhost:8080`.

Verify:
```bash
curl http://localhost:8080/api/health
# → {"status":"ok"}
```

### Step 4 — Configure and run the frontend
From the project root:
```bash
echo 'VITE_API_BASE_URL=http://localhost:8080/api' >> .env.local
bun install            # or: npm install
bun run dev            # or: npm run dev
```

The frontend is now live at `http://localhost:5173` and points at the Rust API. With `VITE_API_BASE_URL` set, the frontend runs in **STRICT mode**: it will surface backend errors instead of silently falling back to demo data.

### Step 5 — Sign in
```
Email:    oguz.musapasaoglu@cynify.io
Password: oguzmusa1234
```
You will be required to change this password on first login (when the forced-change UI is wired).

### Optional — Run the backend natively (without Docker)
```bash
cd backend
# Adjust DATABASE_URL in .env to use localhost:
#   DATABASE_URL=postgres://cynify:cynify_dev_password@localhost:5432/cynify
docker compose up -d postgres
cargo run --bin cynify-api
```

### Migrations
Migrations are applied **automatically** on backend startup (`db::run_migrations`). To add a new migration:
```bash
# Create a timestamped SQL file in:
backend/crates/db/migrations/<YYYYMMDDHHMMSS>_<name>.sql
# It will be applied on next backend boot.
```

---

## 6. Environment Variables

### Backend (`backend/.env`)

| Variable                              | Required | Purpose                                                  |
|---------------------------------------|----------|----------------------------------------------------------|
| `CYNIFY_HOST`                         |          | Bind address (default `0.0.0.0`)                         |
| `CYNIFY_PORT`                         |          | HTTP port (default `8080`)                               |
| `DATABASE_URL`                        | ✅       | Postgres connection string                               |
| `CYNIFY_JWT_SECRET`                   | ✅       | HS256 signing secret (use 64+ bytes of entropy)          |
| `CYNIFY_JWT_ISSUER`                   |          | JWT issuer claim (default `cynify.io`)                   |
| `CYNIFY_JWT_TTL_SECONDS`              |          | Token lifetime (default `43200` = 12 h)                  |
| `CYNIFY_CORS_ORIGINS`                 |          | Comma-separated allowed origins                          |
| `CYNIFY_SEED_SUPERADMIN_EMAIL`        |          | Initial superadmin email                                 |
| `CYNIFY_SEED_SUPERADMIN_PASSWORD`     |          | Initial superadmin password (forced-change on first use) |
| `CYNIFY_SEED_SUPERADMIN_NAME`         |          | Display name                                             |
| `CYNIFY_MIGRATIONS_PATH`              |          | Override migrations directory (set in Docker image)      |
| `RUST_LOG`                            |          | Tracing filter (default `info`)                          |

See [`backend/.env.example`](./backend/.env.example) for the canonical template.

### Frontend (`.env.local`)

| Variable                       | Required | Purpose                                                          |
|--------------------------------|----------|------------------------------------------------------------------|
| `VITE_API_BASE_URL`            | ✅ (prod) | Base URL for the Rust API (e.g. `https://api.cynify.io/api`)     |
| `VITE_SUPABASE_URL`            |          | Lovable preview only — auto-managed                              |
| `VITE_SUPABASE_PUBLISHABLE_KEY`|          | Lovable preview only — auto-managed                              |

> When `VITE_API_BASE_URL` is **unset**, the frontend uses preview-only demo data. **Never deploy production with this variable unset.**

---

## 7. Authentication & Seeded Superadmin

On every backend boot, `auth::ensure_seeded_user` runs an **idempotent** upsert:

- If the user does not exist → it is created with the specified email, Argon2-hashed password, and `superadmin` role.
- If the user already exists → the role assignment is reconciled to `superadmin` and the `is_seeded` flag is preserved.
- The `must_change_password` flag is set to `true` so the user is forced to choose a new credential on first login (UI enforcement is part of the active roadmap).

**Default seed (override via env):**
- Email: `oguz.musapasaoglu@cynify.io`
- Password: `oguzmusa1234`
- Role: `superadmin`

**Login flow:**
1. `POST /api/auth/login` with `{ email, password }`.
2. Backend verifies the Argon2 hash and returns a signed JWT plus the user's roles.
3. Frontend stores the JWT in `localStorage` under `cynify_token`.
4. `src/lib/api.ts` attaches `Authorization: Bearer <jwt>` to every subsequent `/api` request.
5. `GET /api/auth/me` returns the current user + roles for client-side gating.

> Client-side role gating is **a UX convenience**, not a security boundary. Every protected endpoint re-checks the JWT and the role hierarchy server-side.

---

## 8. API & Frontend Integration

The frontend talks to the Rust backend exclusively through `src/lib/api.ts`, which:

- Reads `VITE_API_BASE_URL` at build time.
- Attaches the bearer token from `localStorage`.
- Surfaces typed errors to React Query hooks.

### Endpoint surface (v1)

| Method | Path                          | Auth            | Purpose                          |
|--------|-------------------------------|-----------------|----------------------------------|
| GET    | `/api/health`                 | public          | Liveness                         |
| POST   | `/api/auth/login`             | public          | Email + password → JWT           |
| GET    | `/api/auth/me`                | bearer          | Current user + roles             |
| POST   | `/api/auth/logout`            | bearer          | Audit-logged sign out            |
| GET    | `/api/workflows`              | bearer          | List workflows                   |
| GET    | `/api/workflows/runs`         | bearer          | Recent runs                      |
| GET    | `/api/workflows/:id/runs`     | bearer          | Runs for a workflow              |
| POST   | `/api/workflows/:id/trigger`  | bearer          | Manual trigger (state machine)   |
| GET    | `/api/jobs`                   | bearer          | Recent jobs                      |
| GET    | `/api/evidence`               | bearer          | Recent evidence                  |
| GET    | `/api/dashboard/health`       | bearer          | System health summary            |
| GET    | `/api/audit/logs`             | bearer + admin  | Recent audit entries             |
| GET    | `/api/admin/users`            | bearer + admin  | List users                       |
| POST   | `/api/admin/users`            | bearer + super  | Create user + assign role        |
| POST   | `/api/admin/users/:id/roles`  | bearer + super  | Grant additional role            |

### STRICT vs. preview mode

`src/hooks/useAutomationHooks.ts` exposes two modes:

```ts
const STRICT_BACKEND = !!import.meta.env.VITE_API_BASE_URL;
```

- **STRICT (production)** — backend failures throw and are surfaced to the user. No silent fallback.
- **Preview (Lovable dashboard)** — falls back to `automationDemoData` so the UI is browsable without the backend running.

> Production deployments **must** set `VITE_API_BASE_URL`. Demo fallbacks are explicitly forbidden for compliance-sensitive workflows.

---

## 9. Security & Compliance

Cynify is built with the assumption that the database and the backend are in scope for audit. Security is therefore a property of the architecture, not a checklist item.

### Password handling
- **Argon2id** with default parameters (memory- and CPU-hard).
- Plaintext passwords never leave the request handler.
- `users.password_hash` is the only persisted credential artifact.

### Authentication
- **JWT HS256**, 12 h TTL, issuer pinned to `cynify.io`.
- Tokens are signed with `CYNIFY_JWT_SECRET` (operator-supplied, never committed).

### Authorization (RBAC)
- Role hierarchy: `superadmin > admin > staff > user`.
- Role checks use `domain::AppRole::includes` so an `admin`-required route accepts `superadmin` automatically.
- All mutating endpoints require a bearer token; admin endpoints additionally require role membership.

### Audit trail
- `audit_logs` is **append-only at the database layer**: `BEFORE UPDATE/DELETE` triggers raise.
- Every security-relevant action — login, logout, manual trigger, role grant, user creation — writes an entry through `audit::write`.
- Severity-classified (`info`, `warning`, `critical`) for downstream SIEM ingestion.

### Server-side enforcement
- The frontend cannot self-elevate — role decisions live exclusively in the API layer.
- The frontend cannot mutate audit history — Postgres physically refuses.
- The frontend cannot bypass workflow state machines — every transition is a typed Rust function.

### Data classification
- PII (patient records, contact data) lives in tenant-scoped tables.
- Payment data is **out of scope**: **Paddle** is the merchant of record, so card collection, invoicing and tax remittance sit with Paddle under its own responsibility. Cynify never stores PAN or CVV.

### Compliance posture
Cynify is an **operational** compliance tool. It does not provide legal advice and does not guarantee certification. It does provide the evidentiary backbone (immutable logs, role-attributed actions, workflow runs, evidence registry) that customers can present to auditors.

---

## 10. Status & Roadmap

### ✅ Completed
- Rust workspace with `api`, `domain`, `db`, `auth`, `audit`, `automation` crates.
- PostgreSQL 16 via Docker Compose, multi-stage Dockerfile for the API.
- Argon2id password hashing + JWT issuance + role hierarchy.
- Append-only `audit_logs` with database-enforced immutability.
- Workflow / job / evidence state machines.
- Superadmin seeding (idempotent).
- Frontend STRICT-mode integration via `VITE_API_BASE_URL`.
- Bilingual EN/TR landing site, pricing page, legal pages.
- Paddle merchant-of-record payment surface (no PAN handling on Cynify).

### 🔄 In Progress
- Forced password-change UI on first login (`must_change_password`).
- Wiring `LoginPage` / `SignUpPage` to `POST /api/auth/login` end-to-end.
- Superadmin user-management actions (invite, promote, disable, reset).
- Background worker crate that polls the `jobs` table with retry/backoff.

### 🧭 Planned
- Tenant-scoped row-level isolation in Postgres.
- Webhook dispatch with HMAC signatures and replay protection.
- SIEM-friendly audit log export (CEF / JSON over syslog).
- Evidence object storage (S3-compatible) with signed retrieval URLs.
- SAML / OIDC SSO for enterprise tenants.
- Integration tests via `sqlx::test` against an ephemeral Postgres.
- GitHub Actions CI: `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`.
- Observability: OpenTelemetry traces + Prometheus metrics from the API.

---

## 11. Deployment

### Recommended topology

```
                ┌─────────────────────────┐
                │  Cloudflare / Caddy     │  TLS termination
                │  cynify.io              │
                └──────────┬──────────────┘
                           │
            ┌──────────────┴──────────────┐
            │                             │
   ┌────────▼────────┐          ┌─────────▼─────────┐
   │  Static SPA     │          │  Rust API         │
   │  (Vite build)   │          │  cynify-api:8080  │
   │  CDN / S3       │          │  (Docker)         │
   └─────────────────┘          └─────────┬─────────┘
                                          │
                                ┌─────────▼─────────┐
                                │  PostgreSQL 16    │
                                │  (managed)        │
                                └───────────────────┘
```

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

#### Verify every deploy on `preview.cynify.io`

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

The script asserts every route returns 200 (proving SPA fallback), the four
`_redirects` rules fire as real 301s, seven `_headers` values are applied, both
sample PDFs are byte-identical to `main`, and the served bundle carries content
markers from the expected commits. It prints evidence per assertion and exits with
the failure count. **Expect `failures: 0`.**

> `preview.cynify.io` is a Pages custom domain on the **same project**, so it serves
> the **production** deployment. It answers *"did this deploy land correctly"*, not
> *"is this change safe to release"* — by the time a change shows up there it is
> already live on `cynify.io`. A true pre-production gate would need a second Pages
> project tracking a non-production branch.

#### Testing the contact form: mind the rate limits

`demo-request` rate-limits every submission. Testing burns real budget, and every
rejection reaches the browser as the same generic *"Gönderilemedi."*:

| Scope | Limit | Window | Keyed on |
|---|---|---|---|
| `demo-request:ip` | **5 submissions** | 10 minutes | salted hash of the client IP |
| `demo-request:email` | **3 submissions** | 60 minutes | salted hash of the email address |

The email limit is the one that bites: three submissions with the same address in an
hour and the fourth is rejected, on **every** hostname, because the counter is keyed
on an email hash rather than a host. This has already cost one debugging session that
looked like a `www`-specific defect and was not.

**Use a different email address for each test submission.** The buckets are separate
salted hashes, so a fresh address is immediately available — no waiting. Note the IP
limit is consumed *before* validation and the email limit *after*, so retrying with
the same address still burns IP budget.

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

- Set `VITE_API_BASE_URL` at build time if the Rust API is in use (optional; unset in
  the current static deployment).

### Rust API
- Build the image: `docker build -t cynify-api ./backend`.
- Deploy to your container platform of choice (Fly.io, Railway, AWS ECS, GKE, Hetzner).
- Front it with a reverse proxy terminating TLS and forwarding `/api/*` to `:8080`.
- Provide all required env vars (especially `CYNIFY_JWT_SECRET` and `DATABASE_URL`).

### PostgreSQL
- Use a **managed** Postgres in production (RDS, Cloud SQL, Supabase Postgres, Neon, Crunchy Bridge).
- Take encrypted, point-in-time-recoverable backups.
- Restrict network access to the API's egress IPs only.

### Supabase edge functions (site assistant)

**These do not ship with the site build.** `npm run build` produces `dist/` and
deploys the SPA; the edge functions under `supabase/functions/` deploy on their
own. A change to the assistant's knowledge is live only after the command below
is run — which is how the assistant drifted out of step with the site's pricing
once already.

```bash
npx supabase functions deploy site-chat --project-ref iapbtqceoubkigcurkdk
```

**Credentials.** The Supabase CLI is not installed globally; `npx supabase`
resolves it from devDependencies. Authenticate once with `npx supabase login`
(opens a browser) or export a `SUPABASE_ACCESS_TOKEN` from a Supabase personal
access token. Deploying **code** needs nothing else: the function's runtime
secrets (`ANTHROPIC_API_KEY`, `CYNIFY_EDGE_SUPABASE_KEY`, Turnstile keys, CORS
origins) already live in the project's function settings and are not touched by
a deploy. Set them only when they change:

```bash
npx supabase secrets set --env-file supabase/.env.functions --project-ref iapbtqceoubkigcurkdk
```

**After deploying**, confirm the running function carries the knowledge you
expect: `KNOWLEDGE_VERSION` in `supabase/functions/site-chat/knowledge.ts` is
stamped into the system prompt for exactly this reason.

**Order matters.** The assistant states the site's prices, routes and offers.
Deploy it *with or after* the site merge that changes them, never before —
otherwise it describes a site that is not live yet.

### Environment separation
| Environment | Domain                    | Database              | JWT secret             |
|-------------|---------------------------|-----------------------|------------------------|
| **dev**     | `localhost`               | Docker Postgres       | `.env` (low entropy OK)|
| **staging** | `staging.cynify.io`       | Managed (small tier)  | secret manager         |
| **prod**    | `cynify.io`               | Managed (HA tier)     | secret manager + rotation |

Secrets must always come from a secret manager (AWS Secrets Manager, GCP Secret Manager, Doppler, 1Password Secrets Automation) — never from the repo.

---

## 12. License & Contact

**Operating entity:** BlockForge Akademi Eğitim Ltd. Şti.
**Contact:** [info@cynify.io](mailto:info@cynify.io)
**Web:** [https://cynify.io](https://cynify.io)

This repository is proprietary. All rights reserved. Contact us before any redistribution, sublicensing, or production use beyond the licensed scope.

---

*Cynify — operational cyber resilience for organizations that cannot afford to improvise.*
