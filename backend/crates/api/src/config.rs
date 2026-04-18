use std::env;

#[derive(Clone)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub jwt_secret: String,
    pub jwt_issuer: String,
    pub jwt_ttl_seconds: i64,
    pub cors_origins: Vec<String>,
    pub seed_email: String,
    pub seed_password: String,
    pub seed_name: String,
    pub migrations_path: Option<String>,
}

impl AppConfig {
    pub fn from_env() -> anyhow::Result<Self> {
        let _ = dotenvy::dotenv();

        Ok(Self {
            host: env::var("CYNIFY_HOST").unwrap_or_else(|_| "0.0.0.0".into()),
            port: env::var("CYNIFY_PORT").ok().and_then(|v| v.parse().ok()).unwrap_or(8080),
            database_url: required("DATABASE_URL")?,
            jwt_secret: required("CYNIFY_JWT_SECRET")?,
            jwt_issuer: env::var("CYNIFY_JWT_ISSUER").unwrap_or_else(|_| "cynify.io".into()),
            jwt_ttl_seconds: env::var("CYNIFY_JWT_TTL_SECONDS")
                .ok()
                .and_then(|v| v.parse().ok())
                .unwrap_or(43_200),
            cors_origins: env::var("CYNIFY_CORS_ORIGINS")
                .unwrap_or_else(|_| "http://localhost:5173".into())
                .split(',')
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty())
                .collect(),
            seed_email: env::var("CYNIFY_SEED_SUPERADMIN_EMAIL")
                .unwrap_or_else(|_| "oguz.musapasaoglu@cynify.io".into()),
            seed_password: env::var("CYNIFY_SEED_SUPERADMIN_PASSWORD")
                .unwrap_or_else(|_| "oguzmusa1234".into()),
            seed_name: env::var("CYNIFY_SEED_SUPERADMIN_NAME")
                .unwrap_or_else(|_| "Cynify Superadmin".into()),
            migrations_path: env::var("CYNIFY_MIGRATIONS_PATH").ok(),
        })
    }
}

fn required(key: &str) -> anyhow::Result<String> {
    env::var(key).map_err(|_| anyhow::anyhow!("missing required env: {key}"))
}
