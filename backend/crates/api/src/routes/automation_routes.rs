use crate::error::ApiResult;
use crate::middleware::AuthUser;
use crate::state::AppState;
use axum::extract::{Path, Query, State};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::Deserialize;
use uuid::Uuid;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/workflows", get(list_workflows))
        .route("/workflows/runs", get(list_all_runs))
        .route("/workflows/:id/runs", get(list_workflow_runs))
        .route("/workflows/:id/trigger", post(trigger_workflow))
        .route("/jobs", get(list_jobs))
        .route("/evidence", get(list_evidence))
        .route("/dashboard/health", get(health))
}

async fn list_workflows(State(s): State<AppState>, _u: AuthUser) -> ApiResult<Json<Vec<domain::Workflow>>> {
    Ok(Json(automation::list_workflows(&s.pool).await?))
}

#[derive(Deserialize)]
struct RunQuery { workflow_id: Option<Uuid> }

async fn list_all_runs(State(s): State<AppState>, _u: AuthUser, Query(q): Query<RunQuery>)
    -> ApiResult<Json<Vec<domain::WorkflowRun>>>
{
    Ok(Json(automation::list_runs(&s.pool, q.workflow_id).await?))
}

async fn list_workflow_runs(State(s): State<AppState>, _u: AuthUser, Path(id): Path<Uuid>)
    -> ApiResult<Json<Vec<domain::WorkflowRun>>>
{
    Ok(Json(automation::list_runs(&s.pool, Some(id)).await?))
}

async fn trigger_workflow(State(s): State<AppState>, AuthUser(claims): AuthUser, Path(id): Path<Uuid>)
    -> ApiResult<Json<serde_json::Value>>
{
    let run_id = automation::trigger_run(&s.pool, id, &claims.email).await?;
    audit::record(&s.pool, audit::AuditEntry {
        actor_id: claims.user_id().ok(),
        actor_email: Some(&claims.email),
        action: "workflow.run.triggered",
        resource_type: "workflow",
        resource_id: Some(&id.to_string()),
        severity: domain::AuditSeverity::Info,
        details: Some(serde_json::json!({ "run_id": run_id })),
        ip_address: None,
    }).await.ok();
    Ok(Json(serde_json::json!({ "run_id": run_id })))
}

async fn list_jobs(State(s): State<AppState>, _u: AuthUser) -> ApiResult<Json<Vec<domain::Job>>> {
    Ok(Json(automation::list_jobs(&s.pool).await?))
}

async fn list_evidence(State(s): State<AppState>, _u: AuthUser) -> ApiResult<Json<Vec<domain::EvidenceRecord>>> {
    Ok(Json(automation::list_evidence(&s.pool).await?))
}

async fn health(State(s): State<AppState>, _u: AuthUser) -> ApiResult<Json<domain::SystemHealth>> {
    let uptime = s.started_at.elapsed().as_secs() as i64;
    let db_ok = db::ping(&s.pool).await;
    Ok(Json(automation::system_health(&s.pool, uptime, db_ok).await?))
}
