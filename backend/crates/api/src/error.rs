use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;
use domain::errors::DomainError;
use serde_json::json;

pub struct ApiError(pub DomainError);

impl From<DomainError> for ApiError {
    fn from(e: DomainError) -> Self { Self(e) }
}

impl From<sqlx::Error> for ApiError {
    fn from(e: sqlx::Error) -> Self { Self(DomainError::Database(e)) }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (status, message) = match &self.0 {
            DomainError::NotFound          => (StatusCode::NOT_FOUND,            "not found".to_string()),
            DomainError::Unauthorized      => (StatusCode::UNAUTHORIZED,         "unauthorized".to_string()),
            DomainError::Forbidden         => (StatusCode::FORBIDDEN,            "forbidden".to_string()),
            DomainError::Validation(m)     => (StatusCode::BAD_REQUEST,          m.clone()),
            DomainError::Conflict(m)       => (StatusCode::CONFLICT,             m.clone()),
            DomainError::Database(e)       => {
                tracing::error!(error = %e, "database error");
                (StatusCode::INTERNAL_SERVER_ERROR, "database error".to_string())
            }
            DomainError::Internal(m)       => {
                tracing::error!(message = %m, "internal error");
                (StatusCode::INTERNAL_SERVER_ERROR, "internal error".to_string())
            }
        };
        (status, Json(json!({ "error": message }))).into_response()
    }
}

pub type ApiResult<T> = Result<T, ApiError>;
