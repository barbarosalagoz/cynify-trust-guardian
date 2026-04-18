//! Authentication, password hashing, JWT, and role checks.

use argon2::password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;
use chrono::{Duration, Utc};
use domain::errors::{DomainError, DomainResult};
use domain::{AppRole, User};
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use uuid::Uuid;

#[derive(Clone)]
pub struct AuthConfig {
    pub jwt_secret: String,
    pub jwt_issuer: String,
    pub jwt_ttl_seconds: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,           // user_id
    pub email: String,
    pub roles: Vec<AppRole>,
    pub iss: String,
    pub iat: i64,
    pub exp: i64,
}

impl Claims {
    pub fn user_id(&self) -> Result<Uuid, DomainError> {
        Uuid::parse_str(&self.sub).map_err(|_| DomainError::Unauthorized)
    }

    pub fn has_role(&self, required: AppRole) -> bool {
        self.roles.iter().any(|r| r.includes(required))
    }
}

// ── Password hashing ─────────────────────────────────────────────────

pub fn hash_password(plain: &str) -> DomainResult<String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(plain.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| DomainError::Internal(format!("hash failed: {e}")))
}

pub fn verify_password(plain: &str, hash: &str) -> bool {
    PasswordHash::new(hash)
        .and_then(|parsed| Argon2::default().verify_password(plain.as_bytes(), &parsed))
        .is_ok()
}

// ── JWT ──────────────────────────────────────────────────────────────

pub fn issue_token(cfg: &AuthConfig, user: &User, roles: &[AppRole]) -> DomainResult<String> {
    let now = Utc::now();
    let claims = Claims {
        sub: user.id.to_string(),
        email: user.email.clone(),
        roles: roles.to_vec(),
        iss: cfg.jwt_issuer.clone(),
        iat: now.timestamp(),
        exp: (now + Duration::seconds(cfg.jwt_ttl_seconds)).timestamp(),
    };

    encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(cfg.jwt_secret.as_bytes()),
    )
    .map_err(|e| DomainError::Internal(format!("jwt encode: {e}")))
}

pub fn decode_token(cfg: &AuthConfig, token: &str) -> DomainResult<Claims> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.set_issuer(&[&cfg.jwt_issuer]);

    decode::<Claims>(
        token,
        &DecodingKey::from_secret(cfg.jwt_secret.as_bytes()),
        &validation,
    )
    .map(|d| d.claims)
    .map_err(|_| DomainError::Unauthorized)
}

// ── User repository helpers ──────────────────────────────────────────

pub async fn fetch_user_by_email(pool: &PgPool, email: &str) -> DomainResult<Option<(User, String)>> {
    let row = sqlx::query!(
        r#"
        SELECT id, email, password_hash, display_name, is_seeded, must_change_password,
               created_at, updated_at
          FROM users
         WHERE LOWER(email) = LOWER($1)
        "#,
        email,
    )
    .fetch_optional(pool)
    .await?;

    Ok(row.map(|r| {
        (
            User {
                id: r.id,
                email: r.email,
                display_name: r.display_name,
                is_seeded: r.is_seeded,
                must_change_password: r.must_change_password,
                created_at: r.created_at,
                updated_at: r.updated_at,
            },
            r.password_hash,
        )
    }))
}

pub async fn fetch_user_by_id(pool: &PgPool, id: Uuid) -> DomainResult<User> {
    sqlx::query_as!(
        User,
        r#"
        SELECT id, email, display_name, is_seeded, must_change_password, created_at, updated_at
          FROM users WHERE id = $1
        "#,
        id,
    )
    .fetch_optional(pool)
    .await?
    .ok_or(DomainError::NotFound)
}

pub async fn fetch_roles(pool: &PgPool, user_id: Uuid) -> DomainResult<Vec<AppRole>> {
    let roles = sqlx::query_scalar!(
        r#"SELECT role AS "role: AppRole" FROM user_roles WHERE user_id = $1"#,
        user_id,
    )
    .fetch_all(pool)
    .await?;
    Ok(roles)
}

// ── Seeding ──────────────────────────────────────────────────────────

pub struct SeedSpec<'a> {
    pub email: &'a str,
    pub password: &'a str,
    pub display_name: &'a str,
    pub role: AppRole,
}

/// Idempotent seeder for the initial superadmin (or any other system role).
/// - Creates the user if missing (with `is_seeded=true`, `must_change_password=true`).
/// - Ensures the requested role is granted.
/// - Never overwrites an existing password.
pub async fn ensure_seeded_user(pool: &PgPool, spec: SeedSpec<'_>) -> DomainResult<Uuid> {
    let mut tx = pool.begin().await?;

    let existing = sqlx::query_scalar!(
        r#"SELECT id FROM users WHERE LOWER(email) = LOWER($1)"#,
        spec.email,
    )
    .fetch_optional(&mut *tx)
    .await?;

    let user_id = match existing {
        Some(id) => id,
        None => {
            let hash = hash_password(spec.password)?;
            let id = sqlx::query_scalar!(
                r#"
                INSERT INTO users (email, password_hash, display_name, is_seeded, must_change_password)
                VALUES ($1, $2, $3, TRUE, TRUE)
                RETURNING id
                "#,
                spec.email,
                hash,
                spec.display_name,
            )
            .fetch_one(&mut *tx)
            .await?;
            tracing::info!(email = %spec.email, "seeded new user");
            id
        }
    };

    sqlx::query!(
        r#"
        INSERT INTO user_roles (user_id, role) VALUES ($1, $2)
        ON CONFLICT (user_id, role) DO NOTHING
        "#,
        user_id,
        spec.role as AppRole,
    )
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(user_id)
}
