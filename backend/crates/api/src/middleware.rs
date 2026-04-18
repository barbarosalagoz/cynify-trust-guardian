//! JWT extraction + role guards.

use crate::error::ApiError;
use crate::state::AppState;
use auth::Claims;
use axum::extract::FromRequestParts;
use axum::http::request::Parts;
use axum::http::header::AUTHORIZATION;
use domain::errors::DomainError;
use domain::AppRole;

pub struct AuthUser(pub Claims);

impl<S> FromRequestParts<S> for AuthUser
where
    S: Send + Sync,
    AppState: axum::extract::FromRef<S>,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let app_state = AppState::from_ref(state);

        let header = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or(ApiError(DomainError::Unauthorized))?;

        let token = header
            .strip_prefix("Bearer ")
            .ok_or(ApiError(DomainError::Unauthorized))?;

        let claims = auth::decode_token(&app_state.auth, token)?;
        Ok(AuthUser(claims))
    }
}

pub struct RequireRole<const ROLE: u8>(pub Claims);

pub fn require_role(claims: &Claims, role: AppRole) -> Result<(), ApiError> {
    if claims.has_role(role) {
        Ok(())
    } else {
        Err(ApiError(DomainError::Forbidden))
    }
}
