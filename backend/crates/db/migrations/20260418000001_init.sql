-- ─── Cynify base schema: identity, RBAC, audit, automation engine ───
-- Idempotent. Safe to re-run on a fresh database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Enums ───────────────────────────────────────────────────────────
DO $$ BEGIN
    CREATE TYPE app_role AS ENUM ('superadmin', 'admin', 'staff', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE audit_severity AS ENUM ('info', 'warning', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE workflow_status AS ENUM ('draft', 'active', 'paused', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE workflow_run_status AS ENUM ('pending', 'running', 'completed', 'failed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('queued', 'running', 'completed', 'failed', 'retrying', 'cancelled', 'dead_letter');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE evidence_status AS ENUM ('collecting', 'collected', 'verified', 'expired', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── Identity ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    email                TEXT        NOT NULL UNIQUE,
    password_hash        TEXT        NOT NULL,
    display_name         TEXT,
    is_seeded            BOOLEAN     NOT NULL DEFAULT FALSE,
    must_change_password BOOLEAN     NOT NULL DEFAULT FALSE,
    last_login_at        TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_email_idx ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS user_roles (
    user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role       app_role    NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role)
);

-- ── Audit log (append-only) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id            UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id      UUID           REFERENCES users(id) ON DELETE SET NULL,
    actor_email   TEXT,
    action        TEXT           NOT NULL,
    resource_type TEXT           NOT NULL,
    resource_id   TEXT,
    severity      audit_severity NOT NULL DEFAULT 'info',
    details       JSONB,
    ip_address    TEXT,
    created_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_actor_idx      ON audit_logs (actor_id);
CREATE INDEX IF NOT EXISTS audit_logs_resource_idx   ON audit_logs (resource_type, resource_id);

-- Block updates/deletes on audit_logs to keep it immutable
CREATE OR REPLACE FUNCTION reject_audit_mutation() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs is append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_no_update ON audit_logs;
CREATE TRIGGER audit_logs_no_update BEFORE UPDATE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION reject_audit_mutation();

DROP TRIGGER IF EXISTS audit_logs_no_delete ON audit_logs;
CREATE TRIGGER audit_logs_no_delete BEFORE DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION reject_audit_mutation();

-- ── Automation engine ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflows (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT            NOT NULL,
    description     TEXT,
    category        TEXT            NOT NULL,
    trigger_type    TEXT            NOT NULL,
    status          workflow_status NOT NULL DEFAULT 'draft',
    steps_count     INTEGER         NOT NULL DEFAULT 0,
    schedule        TEXT,
    last_run_at     TIMESTAMPTZ,
    last_run_status workflow_run_status,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS workflows_status_idx ON workflows (status);

CREATE TABLE IF NOT EXISTS workflow_runs (
    id              UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id     UUID                NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    workflow_name   TEXT                NOT NULL,
    status          workflow_run_status NOT NULL DEFAULT 'pending',
    triggered_by    TEXT                NOT NULL,
    started_at      TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    completed_at    TIMESTAMPTZ,
    duration_ms     BIGINT,
    steps_total     INTEGER             NOT NULL DEFAULT 0,
    steps_completed INTEGER             NOT NULL DEFAULT 0,
    steps_failed    INTEGER             NOT NULL DEFAULT 0,
    error_message   TEXT
);

CREATE INDEX IF NOT EXISTS workflow_runs_workflow_idx ON workflow_runs (workflow_id, started_at DESC);
CREATE INDEX IF NOT EXISTS workflow_runs_status_idx   ON workflow_runs (status);

CREATE TABLE IF NOT EXISTS jobs (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name             TEXT        NOT NULL,
    job_type         TEXT        NOT NULL,
    status           job_status  NOT NULL DEFAULT 'queued',
    workflow_run_id  UUID        REFERENCES workflow_runs(id) ON DELETE SET NULL,
    workflow_name    TEXT,
    priority         TEXT        NOT NULL DEFAULT 'normal',
    attempts         INTEGER     NOT NULL DEFAULT 0,
    max_attempts     INTEGER     NOT NULL DEFAULT 3,
    scheduled_at     TIMESTAMPTZ,
    started_at       TIMESTAMPTZ,
    completed_at     TIMESTAMPTZ,
    next_retry_at    TIMESTAMPTZ,
    error_message    TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS jobs_status_idx       ON jobs (status);
CREATE INDEX IF NOT EXISTS jobs_scheduled_at_idx ON jobs (scheduled_at)
    WHERE status IN ('queued', 'retrying');

CREATE TABLE IF NOT EXISTS evidence_records (
    id            UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    title         TEXT            NOT NULL,
    evidence_type TEXT            NOT NULL,
    category      TEXT            NOT NULL,
    status        evidence_status NOT NULL DEFAULT 'collecting',
    source        TEXT            NOT NULL,
    collected_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    verified_at   TIMESTAMPTZ,
    expires_at    TIMESTAMPTZ,
    hash          TEXT,
    size_bytes    BIGINT,
    workflow_id   UUID            REFERENCES workflows(id) ON DELETE SET NULL,
    workflow_name TEXT,
    created_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS evidence_status_idx     ON evidence_records (status);
CREATE INDEX IF NOT EXISTS evidence_collected_idx  ON evidence_records (collected_at DESC);

-- ── updated_at touch trigger ────────────────────────────────────────
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_touch_updated_at ON users;
CREATE TRIGGER users_touch_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS workflows_touch_updated_at ON workflows;
CREATE TRIGGER workflows_touch_updated_at BEFORE UPDATE ON workflows
    FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
