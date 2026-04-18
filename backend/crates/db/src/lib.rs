//! Postgres connection pool + migration runner.

use sqlx::postgres::PgPoolOptions;
use sqlx::PgPool;
use std::path::Path;
use std::time::Duration;

pub use sqlx;

/// Build a connection pool with sensible production defaults.
pub async fn connect(url: &str, max_connections: u32) -> Result<PgPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(max_connections)
        .min_connections(2)
        .acquire_timeout(Duration::from_secs(5))
        .idle_timeout(Some(Duration::from_secs(60 * 10)))
        .test_before_acquire(true)
        .connect(url)
        .await
}

/// Run all SQL migrations in `migrations/` (or a custom path via env).
pub async fn run_migrations(pool: &PgPool, override_path: Option<&str>) -> Result<(), sqlx::Error> {
    let path = override_path
        .map(Path::new)
        .map(|p| p.to_path_buf())
        .unwrap_or_else(|| Path::new(env!("CARGO_MANIFEST_DIR")).join("migrations"));

    tracing::info!(path = %path.display(), "running database migrations");

    sqlx::migrate::Migrator::new(path)
        .await?
        .run(pool)
        .await
        .map_err(|e| sqlx::Error::Migrate(Box::new(e)))?;

    Ok(())
}

/// Liveness probe — returns true if Postgres responds to `SELECT 1`.
pub async fn ping(pool: &PgPool) -> bool {
    sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(pool)
        .await
        .is_ok()
}
