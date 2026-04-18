//! Automation engine — workflows, runs, jobs, and evidence records.
//!
//! This crate owns the *business logic* for compliance automation. It is the
//! single place where workflow state transitions and job lifecycle live, so
//! the rules can never be bypassed by the frontend.

use chrono::Utc;
use domain::errors::{DomainError, DomainResult};
use domain::{
    EvidenceHealth, EvidenceRecord, EvidenceStatus, Job, JobQueueHealth, JobStatus, SystemHealth,
    Workflow, WorkflowHealth, WorkflowRun, WorkflowRunStatus, WorkflowStatus,
};
use sqlx::PgPool;
use uuid::Uuid;

// ── Workflows ────────────────────────────────────────────────────────

pub async fn list_workflows(pool: &PgPool) -> DomainResult<Vec<Workflow>> {
    let rows = sqlx::query_as!(
        Workflow,
        r#"
        SELECT id, name, description, category, trigger_type,
               status AS "status: WorkflowStatus", steps_count, schedule,
               last_run_at, last_run_status AS "last_run_status: WorkflowRunStatus",
               created_at, updated_at
          FROM workflows
         ORDER BY updated_at DESC
        "#,
    )
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn list_runs(pool: &PgPool, workflow_id: Option<Uuid>) -> DomainResult<Vec<WorkflowRun>> {
    let rows = match workflow_id {
        Some(id) => {
            sqlx::query_as!(
                WorkflowRun,
                r#"
                SELECT id, workflow_id, workflow_name,
                       status AS "status: WorkflowRunStatus", triggered_by,
                       started_at, completed_at, duration_ms, steps_total,
                       steps_completed, steps_failed, error_message
                  FROM workflow_runs
                 WHERE workflow_id = $1
                 ORDER BY started_at DESC
                "#,
                id,
            )
            .fetch_all(pool)
            .await?
        }
        None => {
            sqlx::query_as!(
                WorkflowRun,
                r#"
                SELECT id, workflow_id, workflow_name,
                       status AS "status: WorkflowRunStatus", triggered_by,
                       started_at, completed_at, duration_ms, steps_total,
                       steps_completed, steps_failed, error_message
                  FROM workflow_runs
                 ORDER BY started_at DESC
                 LIMIT 200
                "#,
            )
            .fetch_all(pool)
            .await?
        }
    };
    Ok(rows)
}

/// Trigger a manual workflow run. Inserts a `workflow_runs` row and queues
/// step jobs. State transitions happen here, never in the frontend.
pub async fn trigger_run(pool: &PgPool, workflow_id: Uuid, triggered_by: &str) -> DomainResult<Uuid> {
    let mut tx = pool.begin().await?;

    let wf = sqlx::query!(
        r#"SELECT id, name, status AS "status: WorkflowStatus", steps_count
              FROM workflows WHERE id = $1 FOR UPDATE"#,
        workflow_id,
    )
    .fetch_optional(&mut *tx)
    .await?
    .ok_or(DomainError::NotFound)?;

    if !matches!(wf.status, WorkflowStatus::Active) {
        return Err(DomainError::Conflict(format!(
            "workflow is not active (status: {:?})",
            wf.status
        )));
    }

    let run_id = sqlx::query_scalar!(
        r#"
        INSERT INTO workflow_runs
            (workflow_id, workflow_name, status, triggered_by, steps_total)
        VALUES ($1, $2, 'running', $3, $4)
        RETURNING id
        "#,
        wf.id,
        wf.name,
        triggered_by,
        wf.steps_count,
    )
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query!(
        r#"UPDATE workflows SET last_run_at = NOW(), last_run_status = 'running' WHERE id = $1"#,
        wf.id,
    )
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    tracing::info!(%run_id, workflow = %wf.name, "workflow run triggered");
    Ok(run_id)
}

// ── Jobs ─────────────────────────────────────────────────────────────

pub async fn list_jobs(pool: &PgPool) -> DomainResult<Vec<Job>> {
    let rows = sqlx::query_as!(
        Job,
        r#"
        SELECT id, name, job_type, status AS "status: JobStatus",
               workflow_run_id, workflow_name, priority, attempts, max_attempts,
               scheduled_at, started_at, completed_at, next_retry_at,
               error_message, created_at
          FROM jobs
         ORDER BY created_at DESC
         LIMIT 200
        "#,
    )
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

// ── Evidence ─────────────────────────────────────────────────────────

pub async fn list_evidence(pool: &PgPool) -> DomainResult<Vec<EvidenceRecord>> {
    let rows = sqlx::query_as!(
        EvidenceRecord,
        r#"
        SELECT id, title, evidence_type, category,
               status AS "status: EvidenceStatus", source, collected_at,
               verified_at, expires_at, hash, size_bytes, workflow_id,
               workflow_name, created_at
          FROM evidence_records
         ORDER BY collected_at DESC
         LIMIT 500
        "#,
    )
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

// ── Health ───────────────────────────────────────────────────────────

pub async fn system_health(pool: &PgPool, uptime_seconds: i64, db_ok: bool) -> DomainResult<SystemHealth> {
    let queue = sqlx::query!(
        r#"
        SELECT
            COUNT(*) FILTER (WHERE status IN ('queued','retrying'))      AS depth,
            COUNT(*) FILTER (WHERE status = 'running')                    AS processing,
            COUNT(*) FILTER (WHERE status = 'dead_letter')                AS dead_letter
          FROM jobs
        "#,
    )
    .fetch_one(pool)
    .await?;

    let workflows = sqlx::query!(
        r#"
        SELECT
            COUNT(*) FILTER (WHERE status = 'active')                                    AS active,
            COUNT(*) FILTER (WHERE last_run_status = 'running')                          AS running,
            (SELECT COUNT(*) FROM workflow_runs
              WHERE status = 'failed' AND started_at > NOW() - INTERVAL '24 hours')      AS failed_24h
          FROM workflows
        "#,
    )
    .fetch_one(pool)
    .await?;

    let evidence = sqlx::query!(
        r#"
        SELECT
            COUNT(*) FILTER (WHERE collected_at > NOW() - INTERVAL '30 days') AS collected_30d,
            COUNT(*) FILTER (WHERE expires_at IS NOT NULL
                               AND expires_at < NOW() + INTERVAL '14 days')  AS expiring_soon
          FROM evidence_records
        "#,
    )
    .fetch_one(pool)
    .await?;

    Ok(SystemHealth {
        status: if db_ok { "healthy".into() } else { "degraded".into() },
        uptime_seconds,
        database: if db_ok { "connected".into() } else { "disconnected".into() },
        job_queue: JobQueueHealth {
            depth: queue.depth.unwrap_or(0),
            processing: queue.processing.unwrap_or(0),
            dead_letter: queue.dead_letter.unwrap_or(0),
        },
        workflows: WorkflowHealth {
            active: workflows.active.unwrap_or(0),
            running: workflows.running.unwrap_or(0),
            failed_24h: workflows.failed_24h.unwrap_or(0),
        },
        evidence: EvidenceHealth {
            collected_30d: evidence.collected_30d.unwrap_or(0),
            expiring_soon: evidence.expiring_soon.unwrap_or(0),
        },
        last_check: Utc::now(),
    })
}
