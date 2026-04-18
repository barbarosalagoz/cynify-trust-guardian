mod config;
mod error;
mod middleware;
mod routes;
mod state;

use axum::http::{HeaderName, HeaderValue, Method};
use axum::routing::get;
use axum::{Json, Router};
use config::AppConfig;
use state::AppState;
use std::sync::Arc;
use std::time::Instant;
use tower_http::cors::CorsLayer;
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    init_tracing();
    let cfg = AppConfig::from_env()?;
    tracing::info!(host = %cfg.host, port = cfg.port, "starting cynify-api");

    let pool = db::connect(&cfg.database_url, 16).await?;
    db::run_migrations(&pool, cfg.migrations_path.as_deref()).await?;

    // Seed superadmin (idempotent)
    auth::ensure_seeded_user(&pool, auth::SeedSpec {
        email: &cfg.seed_email,
        password: &cfg.seed_password,
        display_name: &cfg.seed_name,
        role: domain::AppRole::Superadmin,
    }).await?;

    let state = AppState {
        pool: pool.clone(),
        auth: Arc::new(auth::AuthConfig {
            jwt_secret: cfg.jwt_secret.clone(),
            jwt_issuer: cfg.jwt_issuer.clone(),
            jwt_ttl_seconds: cfg.jwt_ttl_seconds,
        }),
        started_at: Instant::now(),
    };

    let cors = build_cors(&cfg.cors_origins);

    let app = Router::new()
        .route("/api/health", get(health))
        .nest("/api", routes::auth_routes::router())
        .nest("/api", routes::automation_routes::router())
        .nest("/api", routes::audit_routes::router())
        .nest("/api", routes::admin_routes::router())
        .with_state(state)
        .layer(cors)
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind((cfg.host.clone(), cfg.port)).await?;
    tracing::info!("api listening on http://{}:{}", cfg.host, cfg.port);
    axum::serve(listener, app).await?;
    Ok(())
}

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({ "status": "ok" }))
}

fn init_tracing() {
    tracing_subscriber::registry()
        .with(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
        .with(tracing_subscriber::fmt::layer().with_target(false))
        .init();
}

fn build_cors(origins: &[String]) -> CorsLayer {
    let parsed: Vec<HeaderValue> = origins
        .iter()
        .filter_map(|o| HeaderValue::from_str(o).ok())
        .collect();

    CorsLayer::new()
        .allow_origin(parsed)
        .allow_methods([Method::GET, Method::POST, Method::PUT, Method::PATCH, Method::DELETE, Method::OPTIONS])
        .allow_headers([
            HeaderName::from_static("authorization"),
            HeaderName::from_static("content-type"),
        ])
        .allow_credentials(true)
}
