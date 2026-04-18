use crate::error::{ApiError, ApiResult};
use crate::middleware::{require_role, AuthUser};
use crate::state::AppState;
use axum::extract::{Path, State};
use axum::routing::{get, post};
use axum::{Json, Router};
use domain::errors::DomainError;
use domain::AppRole;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/admin/users", get(list_users).post(create_user))
        .route("/admin/users/:id/roles", post(add_role))
}

#[derive(Serialize, sqlx::FromRow)]
struct AdminUserRow {
    id: Uuid,
    email: String,
    display_name: Option<String>,
    is_seeded: bool,
    must_change_password: bool,
    last_login_at: Option<chrono::DateTime<chrono::Utc>>,
    created_at: chrono::DateTime<chrono::Utc>,
}

async fn list_users(State(s): State<AppState>, AuthUser(claims): AuthUser)
    -> ApiResult<Json<Vec<AdminUserRow>>>
{
    require_role(&claims, AppRole::Admin)?;
    let rows = sqlx::query_as!(
        AdminUserRow,
        r#"SELECT id, email, display_name, is_seeded, must_change_password,
                  last_login_at, created_at
             FROM users ORDER BY created_at DESC"#,
    )
    .fetch_all(&s.pool)
    .await
    .map_err(|e| ApiError(DomainError::Database(e)))?;
    Ok(Json(rows))
}

#[derive(Deserialize)]
struct CreateUser {
    email: String,
    password: String,
    display_name: Option<String>,
    role: AppRole,
}

async fn create_user(State(s): State<AppState>, AuthUser(claims): AuthUser, Json(body): Json<CreateUser>)
    -> ApiResult<Json<serde_json::Value>>
{
    require_role(&claims, AppRole::Superadmin)?;
    let id = auth::ensure_seeded_user(&s.pool, auth::SeedSpec {
        email: &body.email,
        password: &body.password,
        display_name: body.display_name.as_deref().unwrap_or(&body.email),
        role: body.role,
    }).await?;

    audit::record(&s.pool, audit::AuditEntry {
        actor_id: claims.user_id().ok(),
        actor_email: Some(&claims.email),
        action: "admin.user.created",
        resource_type: "user",
        resource_id: Some(&id.to_string()),
        severity: domain::AuditSeverity::Warning,
        details: Some(serde_json::json!({ "email": body.email, "role": body.role })),
        ip_address: None,
    }).await.ok();

    Ok(Json(serde_json::json!({ "id": id })))
}

#[derive(Deserialize)]
struct AddRole { role: AppRole }

async fn add_role(State(s): State<AppState>, AuthUser(claims): AuthUser,
                  Path(user_id): Path<Uuid>, Json(body): Json<AddRole>)
    -> ApiResult<Json<serde_json::Value>>
{
    require_role(&claims, AppRole::Superadmin)?;
    sqlx::query!(
        r#"INSERT INTO user_roles (user_id, role) VALUES ($1, $2)
           ON CONFLICT (user_id, role) DO NOTHING"#,
        user_id, body.role as AppRole,
    )
    .execute(&s.pool)
    .await
    .map_err(|e| ApiError(DomainError::Database(e)))?;

    audit::record(&s.pool, audit::AuditEntry {
        actor_id: claims.user_id().ok(),
        actor_email: Some(&claims.email),
        action: "admin.role.granted",
        resource_type: "user",
        resource_id: Some(&user_id.to_string()),
        severity: domain::AuditSeverity::Critical,
        details: Some(serde_json::json!({ "role": body.role })),
        ip_address: None,
    }).await.ok();

    Ok(Json(serde_json::json!({ "ok": true })))
}
