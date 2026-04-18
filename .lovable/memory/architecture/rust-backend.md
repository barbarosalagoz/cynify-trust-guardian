---
name: Rust backend layout
description: Cynify's automation/auth/audit core lives in backend/ as a Cargo workspace with Postgres in Docker
type: feature
---

The production backend for Cynify is a Rust Cargo workspace under `backend/`:

- `crates/api`     — Axum HTTP layer, binary `cynify-api`, listens on `:8080`, mounts everything under `/api`
- `crates/domain`  — shared types + `DomainError`
- `crates/db`      — SQLx pool + migrations in `crates/db/migrations`
- `crates/auth`    — Argon2 password hashing + HS256 JWT (issuer `cynify.io`, 12h TTL) + idempotent seeding
- `crates/audit`   — append-only log writer (Postgres triggers reject UPDATE/DELETE on `audit_logs`)
- `crates/automation` — workflow/job/evidence state machines and health summary

Postgres 16 runs via `backend/docker-compose.yml`. Schema enums (`app_role`, `workflow_status`, `job_status`, `evidence_status`, `audit_severity`) make invalid states unrepresentable.

Role hierarchy: `superadmin > admin > staff > user` (in `domain::AppRole::includes`).

Frontend integration: set `VITE_API_BASE_URL` to point at the Rust API. When set, `useAutomationHooks` runs in STRICT mode and throws on backend failure instead of falling back to `automationDemoData`. The Lovable Cloud (Supabase) auth + edge functions remain only as preview scaffolding for the marketing site.

Architecture doc: `BACKEND.md` at the project root. Per-backend doc: `backend/README.md`.
