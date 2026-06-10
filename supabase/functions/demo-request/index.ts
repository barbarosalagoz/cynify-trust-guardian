// Public Demo & Contact form endpoint.
//
// Responsibilities:
//   1. Server-side validate every field — never trust the client.
//   2. Persist every valid submission to `public.lead_submissions`
//      so leads are NEVER lost, even when email delivery fails.
//   3. Best-effort spam protection (honeypot + minimum dwell time).
//   4. Best-effort per-IP rate limiting (in-memory, per instance).
//   5. Send notification email via Lovable Emails when an email
//      domain is configured; otherwise mark notification as `pending`
//      so an operator can pull leads from the database directly.
//
// Hard rules:
//   - No secrets in the response body or logs.
//   - No PII in console logs (only correlation id + form type).
//   - No patient / medical data is accepted (rejected if detected).

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Content-Type-Options": "nosniff",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// ─── Rate limiter (in-memory, best-effort) ──────────────────────────
// 5 requests / 10 minutes per IP per instance. Edge runtime may spawn
// multiple instances, so this is a soft cap — real protection requires
// a CDN/WAF layer (Cloudflare Turnstile / rate-limit rules).
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const ipHits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    ipHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return false;
}

// ─── Validation ─────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+0-9 ()\-.]{6,32}$/;

// Words that strongly suggest patient / medical data has been pasted
// into a public form. We reject these to protect the customer and us.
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
  company: string | null;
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

const trimOrNull = (v: unknown, max = 500): string | null => {
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, max);
  return t.length ? t : null;
};

function validateAndNormalize(raw: Record<string, unknown>): {
  payload?: NormalizedPayload;
  error?: string;
  field?: string;
} {
  // Honeypot: form ships a hidden `website` field; bots fill it.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return { error: "Submission rejected.", field: "website" };
  }

  // Minimum dwell time on page (anti-bot). Default 2s if missing.
  const dwell = Number(raw.dwellMs ?? 0);
  if (Number.isFinite(dwell) && dwell > 0 && dwell < 1500) {
    return { error: "Submission rejected.", field: "dwellMs" };
  }

  const formType: FormType =
    raw.formType === "contact" || raw.subject || raw.serviceInterest ? "contact" : "demo";

  const fullName = trimOrNull(raw.fullName, 120);
  if (!fullName || fullName.length < 2) {
    return { error: "Please enter your full name.", field: "fullName" };
  }

  const emailRaw = trimOrNull(raw.workEmail ?? raw.email, 254);
  if (!emailRaw || !EMAIL_RE.test(emailRaw)) {
    return { error: "Please enter a valid email address.", field: "workEmail" };
  }

  const company = trimOrNull(raw.company ?? raw.organization, 200);
  // Demo form requires company; contact form requires company too per current UI.
  if (!company) {
    return { error: "Please enter your company or organization.", field: "company" };
  }

  const phone = trimOrNull(raw.phone, 32);
  if (phone && !PHONE_RE.test(phone)) {
    return { error: "Please enter a valid phone number.", field: "phone" };
  }

  const message = trimOrNull(raw.message, 4000);
  const subject = trimOrNull(raw.subject, 200);

  // Block obvious PHI / medical data in public forms.
  const combined = `${subject ?? ""}\n${message ?? ""}`;
  if (PHI_BLOCKLIST.some((re) => re.test(combined))) {
    return {
      error:
        "Please do not include patient or medical details in this public form. We'll set up a secure channel after first contact.",
      field: "message",
    };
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
      sourceUrl: trimOrNull(raw.sourceUrl, 500),
    },
  };
}

// ─── Notification email (best-effort) ───────────────────────────────
async function tryNotify(
  supabase: ReturnType<typeof createClient>,
  payload: NormalizedPayload,
  correlationId: string,
): Promise<{ status: "sent" | "failed" | "skipped"; error?: string }> {
  const templateName = payload.formType === "demo"
    ? "lead-demo-notification"
    : "lead-contact-notification";
  try {
    const { error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName,
        recipientEmail: "info@cynify.io",
        cc: Deno.env.get("LEAD_NOTIFY_CC")?.split(",").map((s) => s.trim()).filter(Boolean),
        bcc: Deno.env.get("LEAD_NOTIFY_BCC")?.split(",").map((s) => s.trim()).filter(Boolean),
        idempotencyKey: `${templateName}-${correlationId}`,
        templateData: {
          fullName: payload.fullName,
          workEmail: payload.workEmail,
          company: payload.company,
          phone: payload.phone,
          role: payload.role,
          organizationType: payload.organizationType,
          userCount: payload.userCount,
          mainInterest: payload.mainInterest,
          serviceInterest: payload.serviceInterest,
          subject: payload.subject,
          message: payload.message,
          sourceLang: payload.sourceLang,
          sourceUrl: payload.sourceUrl,
          submittedAt: new Date().toISOString(),
          correlationId,
        },
      },
    });
    if (error) {
      const msg = String(error.message ?? error);
      // Lovable Emails not yet provisioned for this project — leads
      // are still persisted; operators can pull them from the DB.
      if (msg.includes("Function not found") || msg.includes("404")) {
        return { status: "skipped", error: "email_infra_not_configured" };
      }
      return { status: "failed", error: msg.slice(0, 500) };
    }
    return { status: "sent" };
  } catch (e) {
    return { status: "failed", error: String(e).slice(0, 500) };
  }
}

// ─── Handler ────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const correlationId = crypto.randomUUID();
  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const userAgent = req.headers.get("user-agent")?.slice(0, 500) ?? null;

  if (rateLimited(ip)) {
    return json(429, {
      error: "Too many submissions. Please try again in a few minutes.",
      correlationId,
    });
  }

  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return json(400, { error: "Invalid JSON payload.", correlationId });
  }

  const result = validateAndNormalize(raw);
  if (!result.payload) {
    return json(400, { error: result.error, field: result.field, correlationId });
  }
  const payload = result.payload;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    // Misconfiguration — never silently drop a lead. Tell the user to retry.
    return json(503, {
      error: "Lead capture is temporarily unavailable. Please email info@cynify.io.",
      correlationId,
    });
  }
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // 1. Persist the lead FIRST so it cannot be lost.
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
      ip_address: ip,
      user_agent: userAgent,
      notification_status: "pending",
      correlation_id: correlationId,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    console.error(`[${correlationId}] lead insert failed`, insertError?.message);
    return json(500, {
      error: "We couldn't record your submission. Please email info@cynify.io.",
      correlationId,
    });
  }

  // 2. Best-effort notify (does not block success — lead is already stored).
  const notify = await tryNotify(supabase, payload, correlationId);
  await supabase
    .from("lead_submissions")
    .update({
      notification_status: notify.status,
      notification_error: notify.error ?? null,
    })
    .eq("id", inserted.id);

  // Minimal, PII-free server log for ops visibility.
  console.log(
    `[${correlationId}] lead form=${payload.formType} notify=${notify.status}`,
  );

  return json(200, {
    ok: true,
    correlationId,
    notification: notify.status,
  });
});
