//! Append-only audit logging.
//!
//! All security-relevant actions (login, role change, workflow trigger, evidence
//! mutation, etc.) MUST be recorded here. The Postgres table has triggers that
//! reject UPDATE/DELETE so the log is immutable from inside the database.

use domain::errors::DomainResult;
use domain::{AuditLog, AuditSeverity};
use serde_json::Value;
use sqlx::PgPool;
use uuid::Uuid;

pub struct AuditEntry<'a> {
    pub actor_id: Option<Uuid>,
    pub actor_email: Option<&'a str>,
    pub action: &'a str,
    pub resource_type: &'a str,
    pub resource_id: Option<&'a str>,
    pub severity: AuditSeverity,
    pub details: Option<Value>,
    pub ip_address: Option<&'a str>,
}

pub async fn record(pool: &PgPool, entry: AuditEntry<'_>) -> DomainResult<Uuid> {
    let id = sqlx::query_scalar!(
        r#"
        INSERT INTO audit_logs
            (actor_id, actor_email, action, resource_type, resource_id,
             severity, details, ip_address)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
        "#,
        entry.actor_id,
        entry.actor_email,
        entry.action,
        entry.resource_type,
        entry.resource_id,
        entry.severity as AuditSeverity,
        entry.details,
        entry.ip_address,
    )
    .fetch_one(pool)
    .await?;
    Ok(id)
}

pub async fn list_recent(pool: &PgPool, limit: i64) -> DomainResult<Vec<AuditLog>> {
    let rows = sqlx::query_as!(
        AuditLog,
        r#"
        SELECT id, actor_id, actor_email, action, resource_type, resource_id,
               severity AS "severity: AuditSeverity", details, ip_address, created_at
          FROM audit_logs
         ORDER BY created_at DESC
         LIMIT $1
        "#,
        limit,
    )
    .fetch_all(pool)
    .await?;
    Ok(rows)
}
