use crate::error::{ApiError, ApiResult};
use crate::middleware::{require_role, AuthUser};
use crate::state::AppState;
use axum::extract::State;
use axum::routing::get;
use axum::{Json, Router};
use domain::AppRole;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/audit/logs", get(list_logs))
}

async fn list_logs(State(s): State<AppState>, AuthUser(claims): AuthUser)
    -> ApiResult<Json<Vec<domain::AuditLog>>>
{
    // Audit visibility = admin or above
    require_role(&claims, AppRole::Admin).map_err(|_: ApiError| ApiError(domain::errors::DomainError::Forbidden))?;
    Ok(Json(audit::list_recent(&s.pool, 200).await?))
}
