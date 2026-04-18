# ─── Builder ─────────────────────────────────────────────────────────
FROM rust:1.82-slim-bookworm AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    pkg-config libssl-dev ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /build
COPY . .

# Build in release mode. SQLx is set to runtime queries (no offline build).
ENV SQLX_OFFLINE=false
RUN cargo build --release --bin cynify-api

# ─── Runtime ─────────────────────────────────────────────────────────
FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates libssl3 \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --user-group --home /app cynify

WORKDIR /app
COPY --from=builder /build/target/release/cynify-api /usr/local/bin/cynify-api
COPY --from=builder /build/crates/db/migrations /app/migrations

USER cynify
EXPOSE 8080
ENV CYNIFY_MIGRATIONS_PATH=/app/migrations

ENTRYPOINT ["/usr/local/bin/cynify-api"]
