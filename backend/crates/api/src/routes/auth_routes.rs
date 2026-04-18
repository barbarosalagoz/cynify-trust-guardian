use crate::error::ApiResult;
use crate::middleware::{require_role, AuthUser};
use crate::state::AppState;
use audit::{record, AuditEntry};
use axum::extract::State;
use axum::routing::{get, post};
use axum::{Json, Router};
use domain::errors::DomainError;
use domain::{AppRole, AuditSeverity};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Serialize)]
pub struct LoginResponse {
    pub token: String,
    pub user: UserPayload,
    pub roles: Vec<AppRole>,
}

#[derive(Debug, Serialize)]
pub struct UserPayload {
    pub id: String,
    pub email: String,
    pub display_name: Option<String>,
    pub must_change_password: bool,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/auth/login", post(login))
        .route("/auth/me", get(me))
        .route("/auth/logout", post(logout))
}

async fn login(
    State(state): State<AppState>,
    Json(body): Json<LoginRequest>,
) -> ApiResult<Json<LoginResponse>> {
    if body.email.trim().is_empty() || body.password.is_empty() {
        return Err(DomainError::Validation("email and password are required".into()).into());
    }

    let Some((user, hash)) = auth::fetch_user_by_email(&state.pool, &body.email).await? else {
        return Err(DomainError::Unauthorized.into());
    };

    if !auth::verify_password(&body.password, &hash) {
        record(&state.pool, AuditEntry {
            actor_id: Some(user.id),
            actor_email: Some(&user.email),
            action: "auth.login.failed",
            resource_type: "user",
            resource_id: Some(&user.id.to_string()),
            severity: AuditSeverity::Warning,
            details: None,
            ip_address: None,
        }).await.ok();
        return Err(DomainError::Unauthorized.into());
    }

    let roles = auth::fetch_roles(&state.pool, user.id).await?;
    let token = auth::issue_token(&state.auth, &user, &roles)?;

    sqlx::query!("UPDATE users SET last_login_at = NOW() WHERE id = $1", user.id)
        .execute(&state.pool)
        .await?;

    record(&state.pool, AuditEntry {
        actor_id: Some(user.id),
        actor_email: Some(&user.email),
        action: "auth.login.success",
        resource_type: "user",
        resource_id: Some(&user.id.to_string()),
        severity: AuditSeverity::Info,
        details: None,
        ip_address: None,
    }).await.ok();

    Ok(Json(LoginResponse {
        token,
        user: UserPayload {
            id: user.id.to_string(),
            email: user.email,
            display_name: user.display_name,
            must_change_password: user.must_change_password,
        },
        roles,
    }))
}

async fn me(State(state): State<AppState>, AuthUser(claims): AuthUser) -> ApiResult<Json<LoginResponse>> {
    let user = auth::fetch_user_by_id(&state.pool, claims.user_id()?).await?;
    Ok(Json(LoginResponse {
        token: String::new(),
        user: UserPayload {
            id: user.id.to_string(),
            email: user.email,
            display_name: user.display_name,
            must_change_password: user.must_change_password,
        },
        roles: claims.roles,
    }))
}

async fn logout(State(state): State<AppState>, AuthUser(claims): AuthUser) -> ApiResult<Json<serde_json::Value>> {
    record(&state.pool, AuditEntry {
        actor_id: claims.user_id().ok(),
        actor_email: Some(&claims.email),
        action: "auth.logout",
        resource_type: "user",
        resource_id: Some(&claims.sub),
        severity: AuditSeverity::Info,
        details: None,
        ip_address: None,
    }).await.ok();
    Ok(Json(serde_json::json!({ "ok": true })))
}

// Re-export for routes that need superadmin guard
pub fn require_superadmin(claims: &auth::Claims) -> Result<(), crate::error::ApiError> {
    require_role(claims, AppRole::Superadmin)
}
