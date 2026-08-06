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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+0-9 ()\-.]{6,32}$/;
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

const PHI_BLOCKLIST = [
  /\bdiagnos(is|ed)\b/i,
  /\bICD[- ]?10\b/i,
  /\bMRN\b/i,
  /\bpatient\s+(id|number|record|file)\b/i,
  /\bblood\s+(group|type|pressure)\b/i,
  /\bHIV\b/i,
  /\bbiopsy\b/i,
  /\bprescription\b/i,
];

type FormType = "demo" | "contact";

interface NormalizedPayload {
  formType: FormType;
  fullName: string;
  workEmail: string;
  company: string;
  phone: string | null;
  role: string | null;
  organizationType: string | null;
  userCount: string | null;
  mainInterest: string | null;
  serviceInterest: string | null;
  subject: string | null;
  message: string | null;
  consent: boolean;
  sourceLang: string | null;
  sourceUrl: string | null;
}

const trimOrNull = (value: unknown, max = 500): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length ? trimmed : null;
};

function validateAndNormalize(raw: Record<string, unknown>): {
  payload?: NormalizedPayload;
  error?: string;
  field?: string;
} {
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return { error: "Submission rejected.", field: "website" };
  }

  const dwell = Number(raw.dwellMs ?? 0);
  if (Number.isFinite(dwell) && dwell > 0 && dwell < 1500) {
    return { error: "Submission rejected.", field: "dwellMs" };
  }

  const formType: FormType =
    raw.formType === "contact" || raw.subject || raw.serviceInterest
      ? "contact"
      : "demo";

  const fullName = trimOrNull(raw.fullName, 120);
  if (!fullName || fullName.length < 2) {
    return { error: "Please enter your full name.", field: "fullName" };
  }

  const emailRaw = trimOrNull(raw.workEmail ?? raw.email, 254);
  if (!emailRaw || !EMAIL_RE.test(emailRaw)) {
    return { error: "Please enter a valid email address.", field: "workEmail" };
  }

  const company = trimOrNull(raw.company ?? raw.organization, 200);
  if (!company) {
    return {
      error: "Please enter your company or organization.",
      field: "company",
    };
  }

  const phone = trimOrNull(raw.phone, 32);
  if (phone && !PHONE_RE.test(phone)) {
    return { error: "Please enter a valid phone number.", field: "phone" };
  }

  const message = trimOrNull(raw.message, 4000);
  const subject = trimOrNull(raw.subject, 200);
  const combined = `${subject ?? ""}\n${message ?? ""}`;

  if (PHI_BLOCKLIST.some((pattern) => pattern.test(combined))) {
    return {
      error:
        "Please do not include patient or medical details in this public form. We'll set up a secure channel after first contact.",
      field: "message",
    };
  }

  let sourceUrl = trimOrNull(raw.sourceUrl, 500);
  if (sourceUrl) {
    try {
      const parsed = new URL(sourceUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        sourceUrl = null;
      }
    } catch {
      sourceUrl = null;
    }
  }

  return {
    payload: {
      formType,
      fullName,
      workEmail: emailRaw.toLowerCase(),
      company,
      phone,
      role: trimOrNull(raw.role, 120),
      organizationType: trimOrNull(raw.organizationType, 120),
      userCount: trimOrNull(raw.userCount, 60),
      mainInterest: trimOrNull(raw.mainInterest, 120),
      serviceInterest: trimOrNull(raw.serviceInterest, 120),
      subject,
      message,
      consent: raw.consent === true,
      sourceLang: trimOrNull(raw.sourceLang, 8),
      sourceUrl,
    },
  };
}

async function notifyViaResend(
  payload: NormalizedPayload,
  correlationId: string,
): Promise<{ status: "sent" | "failed" | "skipped"; error?: string }> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("LEAD_FROM_EMAIL");
  const to = Deno.env.get("LEAD_NOTIFY_TO") ?? "info@cynify.io";

  if (!apiKey || !from) {
    return { status: "skipped", error: "email_infra_not_configured" };
  }

  const cc = (Deno.env.get("LEAD_NOTIFY_CC") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const bcc = (Deno.env.get("LEAD_NOTIFY_BCC") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const text = [
    `Form: ${payload.formType}`,
    `Name: ${payload.fullName}`,
    `Email: ${payload.workEmail}`,
    `Company: ${payload.company}`,
    `Phone: ${payload.phone ?? "-"}`,
    `Role: ${payload.role ?? "-"}`,
    `Organization type: ${payload.organizationType ?? "-"}`,
    `User count: ${payload.userCount ?? "-"}`,
    `Main interest: ${payload.mainInterest ?? "-"}`,
    `Service interest: ${payload.serviceInterest ?? "-"}`,
    `Subject: ${payload.subject ?? "-"}`,
    `Message: ${payload.message ?? "-"}`,
    `Language: ${payload.sourceLang ?? "-"}`,
    `Source: ${payload.sourceUrl ?? "-"}`,
    `Correlation ID: ${correlationId}`,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `lead-${correlationId}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        cc: cc.length ? cc : undefined,
        bcc: bcc.length ? bcc : undefined,
        reply_to: payload.workEmail,
        subject:
          payload.formType === "demo"
            ? "New Cynify demo request"
            : "New Cynify contact request",
        text,
      }),
    });

    if (!response.ok) {
      return {
        status: "failed",
        error: `resend_http_${response.status}`,
      };
    }

    return { status: "sent" };
  } catch {
    return { status: "failed", error: "resend_network_error" };
  }
}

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

  const notification = await notifyViaResend(payload, correlationId);
  const { error: notificationUpdateError } = await supabase
    .from("lead_submissions")
    .update({
      notification_status: notification.status,
      notification_error: notification.error ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", inserted.id);

  if (notificationUpdateError) {
    console.error(
      `[${correlationId}] notification_status_update_failed`,
      notificationUpdateError.code,
    );
  }

  console.log(
    `[${correlationId}] lead form=${payload.formType} notify=${notification.status}`,
  );

  return json(req, 200, {
    ok: true,
    correlationId,
    notification: notification.status,
  });
});
