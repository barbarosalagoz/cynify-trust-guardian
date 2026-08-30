# Cynify Backend (Rust + PostgreSQL)

The Rust workspace that owns Cynify's **automation engine, authentication, RBAC,
and compliance audit log**. The Lovable-generated React frontend talks to this
service over `/api`.

## Why Rust?

* **Safety & concurrency** — workflow orchestration, job retries, and evidence
  pipelines benefit from zero-cost async + a strict type system.
* **Auditability** — business-critical state transitions live in one place
  (the `automation` crate) and cannot be bypassed by the frontend.
* **Long-term maintainability** — Cargo workspace + crate boundaries make it
  easy to extend with new compliance modules.

## Architecture

```
backend/
├── Cargo.toml                     # workspace
├── docker-compose.yml             # postgres + api
├── Dockerfile                     # multi-stage release build
├── .env.example                   # configuration template
└── crates/
    ├── api/                       # axum HTTP layer (binary: cynify-api)
    │   └── src/routes/            # auth_routes, automation_routes,
    │                              # audit_routes, admin_routes
    ├── domain/                    # shared types + DomainError
    ├── db/                        # sqlx pool + migrations
    │   └── migrations/            # 20260418000001_init.sql
    ├── auth/                      # argon2 password hashing + JWT issuance,
    │                              # role checks, idempotent seeding
    ├── audit/                     # append-only audit log writer
    └── automation/                # workflows, runs, jobs, evidence, health
```

### Layer separation

| Layer        | Responsibility                                                    |
|--------------|-------------------------------------------------------------------|
| **api**      | Routing, JWT extraction, request validation, error mapping        |
| **auth**     | Password hashing, JWT, role hierarchy, user/role queries          |
| **automation** | Workflow + job state machines (single source of truth for transitions) |
| **audit**    | Immutable, append-only log of all security-relevant actions       |
| **db**       | Pool, migrations, liveness probe                                  |
| **domain**   | Shared types and error enum used by every other crate             |

### Database

PostgreSQL is the **canonical source of truth**. All tables live in
`crates/db/migrations`. Key design choices:

* `audit_logs` has `BEFORE UPDATE/DELETE` triggers that raise — the table is
  effectively immutable from inside the database.
* Enums (`app_role`, `workflow_status`, `job_status`, `evidence_status`, …)
  are defined in Postgres so invalid states are unrepresentable.
* `users.password_hash` is **always Argon2** — see `auth::hash_password`.

## Running locally

```bash
cd backend
cp .env.example .env             # then edit CYNIFY_JWT_SECRET
docker compose up -d --build
curl http://localhost:8080/api/health
```

The API will:

1. wait for Postgres healthcheck
2. run migrations
3. seed the superadmin (`oguz.musapasaoglu@cynify.io` / `oguzmusa1234`,
   forced to change password on first login)
4. start serving on `:8080`

## Frontend integration

The React app calls `/api/*`. In dev, point Vite at `http://localhost:8080`:

```ts
// .env (frontend)
VITE_API_BASE_URL=http://localhost:8080/api
```

`src/lib/api.ts` already reads `VITE_API_BASE_URL` and stores the JWT in
`localStorage` under `cynify_token`. The hook layer
(`src/hooks/useAutomationHooks.ts`) calls the Rust endpoints directly — no
demo-data fallback in production builds.

## Endpoints (v1)

| Method | Path                          | Auth          | Purpose                          |
|--------|-------------------------------|---------------|----------------------------------|
| GET    | `/api/health`                 | public        | liveness                         |
| POST   | `/api/auth/login`             | public        | email + password → JWT           |
| GET    | `/api/auth/me`                | bearer        | current user + roles             |
| POST   | `/api/auth/logout`            | bearer        | audit-logged sign out            |
| GET    | `/api/workflows`              | bearer        | list workflows                   |
| GET    | `/api/workflows/runs`         | bearer        | recent runs (200)                |
| GET    | `/api/workflows/:id/runs`     | bearer        | runs for one workflow            |
| POST   | `/api/workflows/:id/trigger`  | bearer        | manual trigger (state machine)   |
| GET    | `/api/jobs`                   | bearer        | recent jobs (200)                |
| GET    | `/api/evidence`               | bearer        | recent evidence (500)            |
| GET    | `/api/dashboard/health`       | bearer        | system health summary            |
| GET    | `/api/audit/logs`             | bearer + admin| recent audit entries             |
| GET    | `/api/admin/users`            | bearer + admin| list users                       |
| POST   | `/api/admin/users`            | bearer + super| create user + assign role        |
| POST   | `/api/admin/users/:id/roles`  | bearer + super| grant additional role            |

## Security notes

* JWT HS256, 12 h TTL, issuer pinned to `cynify.io`.
* Passwords hashed with Argon2id (default parameters).
* Role hierarchy: `superadmin > admin > staff > user`.
* All mutating actions write to `audit_logs` — never silently.
* Never store raw card data here; Paddle is the merchant of record and carries the PCI scope.

## Deployment

The `Dockerfile` produces a stripped Debian-slim runtime image. Deploy behind
a reverse proxy (nginx/Caddy) terminating TLS and forwarding `/api` to
`cynify-api:8080`. Postgres should be a managed instance in production.
