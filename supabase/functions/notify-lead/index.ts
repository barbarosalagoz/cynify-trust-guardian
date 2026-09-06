// Lead notification, driven by a database webhook on lead_submissions INSERT.
//
// Deliberately NOT called by demo-request. Notification runs out of band, so
// nothing in this file can delay a visitor's submission, turn a recorded lead
// into an error response, or lose a lead if it fails: the row is already
// committed before this function is reached, and `notification_status` records
// what happened to the email rather than to the submission.
//
// Delivery is direct SMTP submission to Gmail on 587 with STARTTLS. The
// earlier design put a Cloudflare Worker in the path to reach Email Routing's
// send_email binding; that was abandoned because cynify.io's mail is on Google
// (MX -> smtp.google.com) and Email Routing is unconfigured on the zone, so the
// binding had no verified destination to deliver to. Sending through the
// provider that already holds the mailbox removes the hop entirely.

import { bodyFor, buildMimeMessage, isEmailAddress, isLeadInsert, subjectFor } from "./format.ts";
import { sendMail, SmtpError } from "./smtp.ts";
import { readBoundedText } from "../_shared/public-endpoint-security.ts";

const SMTP_HOST = "smtp.gmail.com";
const SMTP_PORT = 587;
const TIMEOUT_MS = 20000;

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

  // Bounded before parsing: a lead row is a few KB; 64 KB is generous.
  let payload: unknown;
  try {
    payload = JSON.parse(await readBoundedText(req, 64 * 1024));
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
  const username = Deno.env.get("LEAD_SMTP_USER")?.trim();
  const password = Deno.env.get("LEAD_SMTP_PASSWORD")?.trim();
  const to = Deno.env.get("LEAD_NOTIFY_TO")?.trim();

  if (!username || !password || !to) {
    console.error("smtp_not_configured");
    if (record.id) await markNotified(record.id, "failed", "smtp_not_configured");
    return new Response(JSON.stringify({ error: "smtp_not_configured" }), { status: 503 });
  }

  /*
   * The From address and the SMTP account are different things. Gmail
   * authenticates as LEAD_SMTP_USER, but will only *emit* a From of
   * hello@cynify.io if that address is a verified "send as" alias on the
   * account -- otherwise it silently rewrites From to the account address.
   *
   * There is no way to detect that rewrite from the SMTP conversation: the
   * server accepts the message either way and rewrites downstream. So this
   * asks for the alias and lets the received header be the evidence. Set
   * LEAD_FROM_ADDRESS to the account address to stop asking.
   */
  const fromAddress = Deno.env.get("LEAD_FROM_ADDRESS")?.trim() || "hello@cynify.io";
  if (!isEmailAddress(fromAddress) || !isEmailAddress(username) || !isEmailAddress(to)) {
    console.error("smtp_address_invalid");
    if (record.id) await markNotified(record.id, "failed", "smtp_address_invalid");
    return new Response(JSON.stringify({ error: "smtp_address_invalid" }), { status: 503 });
  }

  const message = buildMimeMessage({
    fromAddress,
    fromName: "Cynify Leads",
    to,
    subject: subjectFor(record),
    text: bodyFor(record),
    replyTo: record.work_email ?? undefined,
  });

  try {
    const accepted = await sendMail(
      { hostname: SMTP_HOST, port: SMTP_PORT, username, password, timeoutMs: TIMEOUT_MS },
      // Envelope sender is the authenticated account. Gmail rejects a MAIL FROM
      // it has not authorised, and the visible From header is a separate thing.
      username,
      to,
      message,
    );

    // The provider's queue id: external evidence the handoff happened, rather
    // than evidence that this code ran without throwing.
    console.log(`lead_notified id=${record.id ?? "-"} smtp="${accepted.text}"`);
    if (record.id) await markNotified(record.id, "sent", null);

    return new Response(
      JSON.stringify({ ok: true, from: fromAddress, smtp: accepted.text }),
      { status: 200 },
    );
  } catch (error) {
    // Surface the real reason. A blocked outbound socket and a rejected
    // password are the same "it did not send" to a caller, and they need
    // completely different fixes.
    const detail = error instanceof SmtpError
      ? `smtp_${error.stage}_${error.reply.code}`
      : error instanceof Error
      ? error.message.slice(0, 120)
      : "smtp_unknown_error";

    console.error(`lead_notify_failed id=${record.id ?? "-"} detail=${detail}`);
    if (record.id) await markNotified(record.id, "failed", detail);

    // 500 so the database webhook retries; the lead is already safe.
    return new Response(JSON.stringify({ error: detail }), { status: 500 });
  }
});
