// Lead notification, driven by a database webhook on lead_submissions INSERT.
//
// Deliberately NOT called by demo-request. Notification runs out of band, so
// nothing in this file can delay a visitor's submission, turn a recorded lead
// into an error response, or lose a lead if it fails: the row is already
// committed before this function is reached, and `notification_status` records
// what happened to the email rather than to the submission.
//
// Delivery goes through a Cloudflare Worker holding a send_email binding.
// Cloudflare Email Routing receives and forwards mail but exposes no HTTP send
// API, so the Worker is the only way to originate a message from the zone.

import { isLeadInsert, subjectFor, bodyFor } from "./format.ts";

const TIMEOUT_MS = 10000;

/**
 * Constant-time comparison. A shared secret checked with `!==` leaks its
 * prefix through response timing to anyone who can reach the endpoint, and
 * this one is reachable from the internet because a database webhook cannot
 * present a JWT.
 */
function secretMatches(presented: string | null, expected: string): boolean {
  if (!presented || presented.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= presented.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

async function markNotified(
  id: string,
  status: "sent" | "failed",
  error: string | null,
): Promise<void> {
  const url = Deno.env.get("SUPABASE_URL")?.trim();
  const key = Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY")?.trim();
  if (!url || !key) return;

  try {
    await fetch(`${url}/rest/v1/lead_submissions?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        notification_status: status,
        notification_error: error,
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // The lead is safe either way; a stale status column is not worth a retry
    // storm, and the webhook's own retry would re-send the email.
    console.error("notification_status_update_failed");
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), { status: 405 });
  }

  const expected = Deno.env.get("LEAD_WEBHOOK_SECRET");
  if (!expected) {
    console.error("lead_webhook_secret_not_configured");
    return new Response(JSON.stringify({ error: "not_configured" }), { status: 503 });
  }
  if (!secretMatches(req.headers.get("x-lead-webhook-secret"), expected)) {
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), { status: 400 });
  }

  if (!isLeadInsert(payload)) {
    // Not an error: acknowledged so the webhook does not retry a payload this
    // function will never act on.
    console.log("ignored_non_lead_insert");
    return new Response(JSON.stringify({ ok: true, ignored: true }), { status: 200 });
  }

  const record = payload.record;
  const mailerUrl = Deno.env.get("LEAD_MAILER_URL");
  const mailerSecret = Deno.env.get("LEAD_MAILER_SECRET");

  if (!mailerUrl || !mailerSecret) {
    console.error("lead_mailer_not_configured");
    if (record.id) await markNotified(record.id, "failed", "mailer_not_configured");
    return new Response(JSON.stringify({ error: "mailer_not_configured" }), { status: 503 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(mailerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-mailer-secret": mailerSecret,
      },
      signal: controller.signal,
      body: JSON.stringify({
        subject: subjectFor(record),
        text: bodyFor(record),
        replyTo: record.work_email ?? undefined,
      }),
    });

    if (!response.ok) {
      const detail = `mailer_http_${response.status}`;
      console.error(detail);
      if (record.id) await markNotified(record.id, "failed", detail);
      // 500 so the database webhook retries; the lead is already safe.
      return new Response(JSON.stringify({ error: detail }), { status: 500 });
    }

    if (record.id) await markNotified(record.id, "sent", null);
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch {
    console.error("mailer_network_error");
    if (record.id) await markNotified(record.id, "failed", "mailer_network_error");
    return new Response(JSON.stringify({ error: "mailer_network_error" }), { status: 500 });
  } finally {
    clearTimeout(timer);
  }
});
