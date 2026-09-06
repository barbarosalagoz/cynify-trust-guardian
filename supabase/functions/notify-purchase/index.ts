/**
 * Sends the Founder a notification when a purchase completes.
 *
 * Deliberately the same shape as notify-lead: a database trigger calls this
 * out of band over pg_net, so nothing about email delivery can affect the
 * webhook that wrote the row. A purchase must never be lost because we tried
 * to send an email about it.
 *
 * Reuses notify-lead's SMTP client rather than reimplementing it. The import
 * crosses function directories on purpose: notify-lead is deployed, verified
 * and working, and copying its SMTP conversation to get a second copy to drift
 * would be worse than the coupling.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { buildMimeMessage, isEmailAddress } from "../notify-lead/format.ts";
import { sendMail, SmtpError } from "../notify-lead/smtp.ts";
import { readBoundedText } from "../_shared/public-endpoint-security.ts";
import { timingSafeEqualStrings } from "../_shared/paytr.ts";
import {
  bodyFor,
  buyerBodyFor,
  buyerSubjectFor,
  shouldNotify,
  subjectFor,
  type PurchaseRecord,
} from "./format.ts";

const SMTP_HOST = "smtp.gmail.com";
const SMTP_PORT = 587;
const TIMEOUT_MS = 20000;

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function markNotified(id: string, status: string, error: string | null): Promise<void> {
  if (!SUPABASE_URL || !SERVICE_KEY) return;
  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await supabase
      .from("purchases")
      .update({ notification_status: status, notification_error: error })
      .eq("id", id);
  } catch {
    // Recording the outcome must never be what fails the request.
  }
}

/** Buyer confirmation outcome, on its own columns so a miss is visible. */
async function markBuyerNotified(id: string, status: string, error: string | null): Promise<void> {
  if (!SUPABASE_URL || !SERVICE_KEY) return;
  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await supabase
      .from("purchases")
      .update({ buyer_notification_status: status, buyer_notification_error: error })
      .eq("id", id);
  } catch {
    // Same rule: recording must never be the failure.
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  // Same shared-secret gate as notify-lead: this endpoint is reachable from the
  // internet because a database webhook cannot present a Supabase JWT.
  const expected = Deno.env.get("LEAD_WEBHOOK_SECRET")?.trim();
  const presented = req.headers.get("x-lead-webhook-secret")?.trim();
  if (!expected) return json(503, { error: "webhook_secret_not_configured" });
  // Constant-time: this endpoint is reachable from the internet.
  if (!timingSafeEqualStrings(presented, expected)) {
    console.error("notify_purchase_rejected reason=bad_secret");
    return json(401, { error: "unauthorized" });
  }

  let payload: { record?: PurchaseRecord };
  try {
    payload = JSON.parse(await readBoundedText(req, 64 * 1024));
  } catch {
    return json(400, { error: "invalid_json" });
  }

  const record = payload.record;
  if (!record || !record.id) return json(400, { error: "missing_record" });

  if (!shouldNotify(record)) {
    console.log(`notify_purchase_skipped id=${record.id} status=${record.status}`);
    await markNotified(record.id, "skipped", null);
    return json(200, { ok: true, skipped: record.status });
  }

  const username = Deno.env.get("LEAD_SMTP_USER")?.trim();
  const password = Deno.env.get("LEAD_SMTP_PASSWORD")?.trim();
  const to = Deno.env.get("LEAD_NOTIFY_TO")?.trim();
  if (!username || !password || !to) {
    console.error("notify_purchase_smtp_not_configured");
    await markNotified(record.id, "failed", "smtp_not_configured");
    return json(503, { error: "smtp_not_configured" });
  }

  const fromAddress = Deno.env.get("LEAD_FROM_ADDRESS")?.trim() || "hello@cynify.io";
  if (!isEmailAddress(fromAddress) || !isEmailAddress(username) || !isEmailAddress(to)) {
    console.error("notify_purchase_address_invalid");
    await markNotified(record.id, "failed", "smtp_address_invalid");
    return json(503, { error: "smtp_address_invalid" });
  }

  const message = buildMimeMessage({
    fromAddress,
    fromName: "Cynify Satış",
    to,
    subject: subjectFor(record),
    text: bodyFor(record),
    // Replying to the notification reaches the buyer, which is the whole point
    // when fulfilment is a person sending a report.
    replyTo: record.customer_email ?? undefined,
  });

  try {
    const accepted = await sendMail(
      { hostname: SMTP_HOST, port: SMTP_PORT, username, password, timeoutMs: TIMEOUT_MS },
      username,
      to,
      message,
    );
    console.log(`purchase_notified id=${record.id} smtp="${accepted.text}"`);
    await markNotified(record.id, "sent", null);
  } catch (err) {
    const reason = err instanceof SmtpError ? err.message : "smtp_failed";
    console.error(`notify_purchase_failed id=${record.id} reason=${reason}`);
    await markNotified(record.id, "failed", reason);
    return json(502, { error: "smtp_failed" });
  }

  // Buyer confirmation ("order received — report within 3 business days").
  // Sent after the Founder notification and non-fatal for the request — the
  // Founder e-mail is the fulfilment trigger — but never silent: the outcome
  // is written to buyer_notification_status / buyer_notification_error, and a
  // transient SMTP failure gets one retry after a short pause. (A row with no
  // usable buyer address is 'skipped', which is also visible.)
  const buyerEmail = record.customer_email?.trim();
  if (!buyerEmail || !isEmailAddress(buyerEmail)) {
    console.log(`purchase_buyer_skipped id=${record.id} reason=no_buyer_email`);
    await markBuyerNotified(record.id, "skipped", "no_buyer_email");
    return json(200, { ok: true, from: fromAddress, buyer: "skipped" });
  }

  const buyerMessage = buildMimeMessage({
    fromAddress,
    fromName: "Cynify",
    to: buyerEmail,
    subject: buyerSubjectFor(record),
    text: buyerBodyFor(record),
    replyTo: fromAddress,
  });

  let buyerError: string | null = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const accepted = await sendMail(
        { hostname: SMTP_HOST, port: SMTP_PORT, username, password, timeoutMs: TIMEOUT_MS },
        username,
        buyerEmail,
        buyerMessage,
      );
      console.log(`purchase_buyer_confirmed id=${record.id} attempt=${attempt} smtp="${accepted.text}"`);
      buyerError = null;
      break;
    } catch (err) {
      buyerError = err instanceof SmtpError ? err.message : "smtp_failed";
      console.error(`notify_purchase_buyer_failed id=${record.id} attempt=${attempt} reason=${buyerError}`);
      if (attempt === 1) await sleep(2000);
    }
  }
  await markBuyerNotified(record.id, buyerError ? "failed" : "sent", buyerError);

  return json(200, { ok: true, from: fromAddress, buyer: buyerError ? "failed" : "sent" });
});
