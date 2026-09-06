import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

const DEFAULT_MAX_BODY_BYTES = 64 * 1024;

type TurnstileResponse = {
  success?: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
};

function csvEnv(name: string): string[] {
  return (Deno.env.get(name) ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function isOriginAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients still face Turnstile + rate limits.
  return csvEnv("ALLOWED_ORIGINS").includes(origin);
}

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
  };

  if (origin && isOriginAllowed(req)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export function json(
  req: Request,
  status: number,
  body: Record<string, unknown>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(req),
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

export async function readJsonObject(
  req: Request,
  maxBytes = DEFAULT_MAX_BODY_BYTES,
): Promise<Record<string, unknown>> {
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new Error("payload_too_large");
  }

  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new Error("payload_too_large");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("invalid_json");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("invalid_json");
  }

  return parsed as Record<string, unknown>;
}

/**
 * Read a request body as text with a hard byte cap, before any parsing.
 * Used by the server-to-server endpoints (PayTR callback, webhook receivers)
 * whose bodies are not JSON objects from our own client.
 */
export async function readBoundedText(req: Request, maxBytes = DEFAULT_MAX_BODY_BYTES): Promise<string> {
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new Error("payload_too_large");
  }
  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new Error("payload_too_large");
  }
  return raw;
}

/**
 * Rate-limit subject only. cf-connecting-ip is honoured here because it is
 * what the platform sets when the function sits behind Cloudflare; when it
 * does not, a caller can set the header themselves and, at worst, spread
 * their own attempts across buckets. It must not be used for anything that
 * is sent to a third party as "the buyer's IP" -- see getUpstreamIp.
 */
export function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  ).slice(0, 128);
}

/**
 * The address the edge runtime recorded for the caller (x-forwarded-for as
 * the platform sets it, then x-real-ip). Never cf-connecting-ip, which a
 * client can supply. This is what goes to PayTR as user_ip.
 */
export function getUpstreamIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  ).slice(0, 128);
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function subjectHash(value: string): Promise<string> {
  const salt = Deno.env.get("RATE_LIMIT_SALT");
  if (!salt || salt.length < 32) {
    throw new Error("rate_limit_salt_missing");
  }
  return sha256Hex(`${salt}:${value}`);
}

export async function verifyTurnstile(
  token: unknown,
  remoteIp: string,
  expectedAction: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (typeof token !== "string" || token.length < 10 || token.length > 2048) {
    return { ok: false, reason: "missing_or_invalid_token" };
  }

  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!secret) {
    throw new Error("turnstile_secret_missing");
  }

  const idempotencyKey = crypto.randomUUID();
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        response: token,
        remoteip: remoteIp === "unknown" ? undefined : remoteIp,
        idempotency_key: idempotencyKey,
      }),
    },
  );

  if (!response.ok) {
    throw new Error("turnstile_unavailable");
  }

  const result = (await response.json()) as TurnstileResponse;
  if (!result.success) {
    return {
      ok: false,
      reason: result["error-codes"]?.join(",") || "verification_failed",
    };
  }

  const allowedHostnames = csvEnv("TURNSTILE_ALLOWED_HOSTNAMES");
  if (
    allowedHostnames.length > 0 &&
    (!result.hostname || !allowedHostnames.includes(result.hostname))
  ) {
    return { ok: false, reason: "hostname_mismatch" };
  }

  if (result.action !== expectedAction) {
    return { ok: false, reason: "action_mismatch" };
  }

  return { ok: true };
}

export async function consumeRateLimit(
  supabase: SupabaseClient,
  scope: string,
  subject: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const hash = await subjectHash(subject);
  const { data, error } = await supabase.rpc("consume_edge_rate_limit", {
    p_scope: scope,
    p_subject_hash: hash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("rate_limit_rpc_failed", error.code);
    throw new Error("rate_limit_unavailable");
  }

  return data === true;
}
