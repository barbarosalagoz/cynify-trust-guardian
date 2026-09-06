// Public demo/contact endpoint.
// Public by design: verify_jwt=false is compensated by exact CORS,
// Turnstile validation, bounded request bodies, durable rate limiting,
// strict validation and a server-only Supabase secret-key client.

import { createClient } from "npm:@supabase/supabase-js@2";
import {
  consumeRateLimit,
  corsHeaders,
  getClientIp,
  isOriginAllowed,
  json,
  readJsonObject,
  subjectHash,
  verifyTurnstile,
} from "../_shared/public-endpoint-security.ts";
import { validateAndNormalize } from "./validate.ts";

function getSupabaseAdminConfig(): { url: string; key: string } | null {
  const url = Deno.env.get("SUPABASE_URL")?.trim();
  const key = Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY")?.trim();

  if (!url || !key || !key.startsWith("sb_secret_")) {
    return null;
  }

  return { url, key };
}

// New sb_secret_ keys must be sent through the apikey header, not as a
// Bearer token. This admin-only transport removes the Bearer header while
// preserving the apikey header and all other request headers.
function createApiKeyOnlyFetch(apiKey: string) {
  return async (
    input: Request | URL | string,
    init?: RequestInit,
  ): Promise<Response> => {
    const headers = new Headers(input instanceof Request ? input.headers : undefined);

    new Headers(init?.headers).forEach((value, name) => {
      headers.set(name, value);
    });

    const authorization = headers.get("authorization");
    if (authorization === `Bearer ${apiKey}`) {
      headers.delete("authorization");
    }

    return await fetch(input, {
      ...init,
      headers,
    });
  };
}

// Validation lives in ./validate.ts (pure, unit-tested); this file is the
// transport: CORS, Turnstile, rate limits, insert.

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: isOriginAllowed(req) ? 204 : 403,
      headers: corsHeaders(req),
    });
  }
  if (!isOriginAllowed(req)) return json(req, 403, { error: "origin_not_allowed" });
  if (req.method !== "POST") return json(req, 405, { error: "method_not_allowed" });

  const correlationId = crypto.randomUUID();
  const ip = getClientIp(req);

  const supabaseConfig = getSupabaseAdminConfig();
  if (!supabaseConfig) {
    console.error(`[${correlationId}] supabase_admin_config_unavailable`);
    return json(req, 503, {
      error: "lead_capture_unavailable",
      correlationId,
    });
  }

  const supabase = createClient(supabaseConfig.url, supabaseConfig.key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: createApiKeyOnlyFetch(supabaseConfig.key),
    },
  });

  let raw: Record<string, unknown>;
  try {
    raw = await readJsonObject(req, 64 * 1024);
  } catch (error) {
    const code = error instanceof Error ? error.message : "invalid_json";
    return json(req, code === "payload_too_large" ? 413 : 400, {
      error: code,
      correlationId,
    });
  }

  try {
    const turnstile = await verifyTurnstile(
      raw.turnstileToken,
      ip,
      "demo_request",
    );
    if (!turnstile.ok) {
      return json(req, 400, {
        error: "bot_verification_failed",
        correlationId,
      });
    }

    const allowedByIp = await consumeRateLimit(
      supabase,
      "demo-request:ip",
      ip,
      5,
      10 * 60,
    );
    if (!allowedByIp) {
      return json(req, 429, {
        error: "too_many_submissions",
        correlationId,
      });
    }
  } catch (error) {
    console.error(
      `[${correlationId}] initial_abuse_protection_failed`,
      error instanceof Error ? error.message : "unknown_error",
    );
    return json(req, 503, {
      error: "abuse_protection_unavailable",
      correlationId,
    });
  }

  const result = validateAndNormalize(raw);
  if (!result.payload) {
    return json(req, 400, {
      error: result.error,
      field: result.field,
      correlationId,
    });
  }
  const payload = result.payload;

  try {
    const allowedByEmail = await consumeRateLimit(
      supabase,
      "demo-request:email",
      payload.workEmail,
      3,
      60 * 60,
    );
    if (!allowedByEmail) {
      return json(req, 429, {
        error: "too_many_submissions",
        correlationId,
      });
    }
  } catch (error) {
    console.error(
      `[${correlationId}] email_abuse_protection_failed`,
      error instanceof Error ? error.message : "unknown_error",
    );
    return json(req, 503, {
      error: "abuse_protection_unavailable",
      correlationId,
    });
  }

  const ipHash = await subjectHash(ip);
  const userAgent = req.headers.get("user-agent")?.slice(0, 500) ?? null;

  const { data: inserted, error: insertError } = await supabase
    .from("lead_submissions")
    .insert({
      form_type: payload.formType,
      full_name: payload.fullName,
      work_email: payload.workEmail,
      company: payload.company,
      phone: payload.phone,
      role: payload.role,
      organization_type: payload.organizationType,
      user_count: payload.userCount,
      main_interest: payload.mainInterest,
      service_interest: payload.serviceInterest,
      subject: payload.subject,
      message: payload.message,
      consent: payload.consent,
      source_lang: payload.sourceLang,
      source_url: payload.sourceUrl,
      ip_hash: ipHash,
      ip_address: null,
      user_agent: userAgent,
      notification_status: "pending",
      correlation_id: correlationId,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    console.error(`[${correlationId}] lead_insert_failed`, insertError?.code);
    return json(req, 500, {
      error: "submission_not_recorded",
      correlationId,
    });
  }

  // Notification is deliberately not attempted here. The row is inserted with
  // notification_status 'pending'; a database webhook on INSERT drives the
  // notify-lead function out of band. Nothing downstream of this point can
  // delay a visitor's submission or turn a recorded lead into an error
  // response, because there is no longer anything downstream of this point.
  console.log(`[${correlationId}] lead form=${payload.formType} recorded`);

  return json(req, 200, {
    ok: true,
    correlationId,
  });
});
