//! Cynify domain types — single source of truth shared across crates.
//!
//! These mirror the PostgreSQL schema in `crates/db/migrations`.
//! Keep field names in `snake_case` so JSON is consistent with the frontend.

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::Type;
use uuid::Uuid;

pub mod errors;

// ── Roles & users ────────────────────────────────────────────────────

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "app_role", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum AppRole {
    Superadmin,
    Admin,
    Staff,
    User,
}

impl AppRole {
    pub fn includes(&self, other: AppRole) -> bool {
        // Superadmin > Admin > Staff > User
        let rank = |r: AppRole| match r {
            AppRole::Superadmin => 4,
            AppRole::Admin => 3,
            AppRole::Staff => 2,
            AppRole::User => 1,
        };
        rank(*self) >= rank(other)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub display_name: Option<String>,
    pub is_seeded: bool,
    pub must_change_password: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct UserRoleRow {
    pub user_id: Uuid,
    pub role: AppRole,
    pub created_at: DateTime<Utc>,
}

// ── Audit log ────────────────────────────────────────────────────────

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "audit_severity", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum AuditSeverity {
    Info,
    Warning,
    Critical,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct AuditLog {
    pub id: Uuid,
    pub actor_id: Option<Uuid>,
    pub actor_email: Option<String>,
    pub action: String,
    pub resource_type: String,
    pub resource_id: Option<String>,
    pub severity: AuditSeverity,
    pub details: Option<serde_json::Value>,
    pub ip_address: Option<String>,
    pub created_at: DateTime<Utc>,
}

// ── Automation engine ────────────────────────────────────────────────

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "workflow_status", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum WorkflowStatus {
    Draft,
    Active,
    Paused,
    Archived,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "workflow_run_status", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum WorkflowRunStatus {
    Pending,
    Running,
    Completed,
    Failed,
    Cancelled,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "job_status", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum JobStatus {
    Queued,
    Running,
    Completed,
    Failed,
    Retrying,
    Cancelled,
    DeadLetter,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[sqlx(type_name = "evidence_status", rename_all = "snake_case")]
#[serde(rename_all = "snake_case")]
pub enum EvidenceStatus {
    Collecting,
    Collected,
    Verified,
    Expired,
    Failed,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Workflow {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub trigger_type: String,
    pub status: WorkflowStatus,
    pub steps_count: i32,
    pub schedule: Option<String>,
    pub last_run_at: Option<DateTime<Utc>>,
    pub last_run_status: Option<WorkflowRunStatus>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct WorkflowRun {
    pub id: Uuid,
    pub workflow_id: Uuid,
    pub workflow_name: String,
    pub status: WorkflowRunStatus,
    pub triggered_by: String,
    pub started_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
    pub duration_ms: Option<i64>,
    pub steps_total: i32,
    pub steps_completed: i32,
    pub steps_failed: i32,
    pub error_message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Job {
    pub id: Uuid,
    pub name: String,
    pub job_type: String,
    pub status: JobStatus,
    pub workflow_run_id: Option<Uuid>,
    pub workflow_name: Option<String>,
    pub priority: String,
    pub attempts: i32,
    pub max_attempts: i32,
    pub scheduled_at: Option<DateTime<Utc>>,
    pub started_at: Option<DateTime<Utc>>,
    pub completed_at: Option<DateTime<Utc>>,
    pub next_retry_at: Option<DateTime<Utc>>,
    pub error_message: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct EvidenceRecord {
    pub id: Uuid,
    pub title: String,
    pub evidence_type: String,
    pub category: String,
    pub status: EvidenceStatus,
    pub source: String,
    pub collected_at: DateTime<Utc>,
    pub verified_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub hash: Option<String>,
    pub size_bytes: Option<i64>,
    pub workflow_id: Option<Uuid>,
    pub workflow_name: Option<String>,
    pub created_at: DateTime<Utc>,
}

// ── Health summary ───────────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SystemHealth {
    pub status: String,
    pub uptime_seconds: i64,
    pub database: String,
    pub job_queue: JobQueueHealth,
    pub workflows: WorkflowHealth,
    pub evidence: EvidenceHealth,
    pub last_check: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct JobQueueHealth {
    pub depth: i64,
    pub processing: i64,
    pub dead_letter: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorkflowHealth {
    pub active: i64,
    pub running: i64,
    pub failed_24h: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvidenceHealth {
    pub collected_30d: i64,
    pub expiring_soon: i64,
}
