# Cynify — Architecture Overview

Cynify is split into three independent layers, each with a clear owner.

## 1. Frontend (this repository, Lovable-generated)

* **Stack**: React 18, Vite, TypeScript, Tailwind, shadcn/ui, React Query.
* **Owns**: Public website (landing, pricing, legal pages), authenticated
  dashboard UI, bilingual EN/TR copy, visual identity.
* **Does NOT own**: workflow state, role decisions, audit truth, password
  hashing, billing logic, evidence storage. The UI only *renders* what the
  backend returns.
* **Auth**: stores the Rust-issued JWT in `localStorage` under `cynify_token`;
  `src/lib/api.ts` attaches it as `Authorization: Bearer …` to every `/api`
  request.

## 2. Rust backend (`backend/`)

* **Stack**: Rust 1.82, Axum, SQLx, Argon2, jsonwebtoken, Tokio.
* **Owns**: authentication, RBAC, audit log, workflow + job state machines,
  evidence registry, admin/superadmin operations.
* **Single source of truth for business rules.** No state transition is allowed
  from the frontend without going through a typed Rust handler.
* See `backend/README.md` for crate layout, endpoints, and run instructions.

## 3. PostgreSQL (Docker, owned by the Rust backend)

* **Stack**: Postgres 16, run via `backend/docker-compose.yml`.
* **Owns**: canonical persistence — users, roles, workflows, runs, jobs,
  evidence, audit logs.
* **Hardening**:
  * `audit_logs` has triggers that reject `UPDATE`/`DELETE` (append-only).
  * All multi-state fields use Postgres `ENUM`s so invalid values are
    impossible at the storage layer.
  * Migrations are versioned in `backend/crates/db/migrations` and applied
    automatically on API startup.

## What was moved out of the frontend

Earlier iterations included demo/mock automation data and front-end-only role
gating. Those layers are explicitly **not authoritative**:

* `src/data/automationDemoData.ts` and `src/data/demoData.ts` remain only as
  scaffolding for offline preview rendering. Production builds should set
  `VITE_API_BASE_URL` so React Query hooks call the Rust API.
* `useUserRole` reads from Lovable Cloud (Supabase) for the legacy seed flow,
  but the Rust backend is the long-term home for role enforcement (claims in
  the JWT payload).

## What stays in Lovable Cloud (Supabase)

The current `supabase/` directory still contains:

* the `demo-request` edge function (landing-page lead capture — non-critical,
  routes to `info@cynify.io`),
* the `seed-superadmin` edge function and `profiles`/`user_roles` tables used
  during the Lovable preview,
* auth for the preview environment so the dashboard is testable without
  running the Rust stack locally.

These are convenience scaffolding for the marketing site and the in-browser
preview. **All production-grade compliance and automation logic must live in
the Rust backend.** When migrating a clinic to production, point
`VITE_API_BASE_URL` at the Rust API and disable the Supabase auth fallback in
`AuthContext`.

## Recommended deployment topology

```
                ┌─────────────────────────┐
                │  Cloudflare / Caddy     │  TLS
                │  cynify.io              │
                └──────────┬──────────────┘
                           │
            ┌──────────────┴──────────────┐
            │                             │
   ┌────────▼────────┐          ┌─────────▼─────────┐
   │  static SPA     │          │  Rust API         │
   │  (Vite build)   │          │  cynify-api:8080  │
   └─────────────────┘          └─────────┬─────────┘
                                          │
                                ┌─────────▼─────────┐
                                │  PostgreSQL 16    │
                                │  (managed)        │
                                └───────────────────┘
```

Run `docker compose up -d` from `backend/` for local development. For
production, deploy the Rust binary (or the multi-stage Docker image) and
point it at a managed Postgres instance.
