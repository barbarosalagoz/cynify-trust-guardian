/**
 * PayTR iFrame checkout — step 2: the Bildirim URL (server-to-server callback).
 *
 * Contract, in the order it is enforced (mirrors the Paddle webhook):
 *
 *  1. Parse the form body and verify the PayTR hash before acting on anything.
 *     HMAC-SHA256(merchant_oid + merchant_salt + status + total_amount) with
 *     merchant_key, base64 — computed in _shared/paytr.ts.
 *  2. A bad hash gets a non-2xx and no "OK": returning OK would stop PayTR's
 *     retries and bury a forged or corrupted delivery silently.
 *  3. Deliveries are at-least-once: PayTR retries until it reads "OK", and its
 *     docs say to honour only the first notification per merchant_oid. Writes
 *     go through the same ranked-status rule as the Paddle webhook, so a
 *     duplicate success is a no-op and a late failure cannot regress a
 *     completed order. The notify trigger's WHEN clause (status = completed
 *     AND notification_status = 'pending') makes the e-mails once-only.
 *  4. On any verified delivery the response body is exactly "OK" — plain text,
 *     nothing else — as PayTR requires.
 *
 * The buyer is never redirected here (no session, no cookies); the row was
 * created by paytr-token, keyed on merchant_oid.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { resolveNextStatus, verifyPaytrCallback } from "../_shared/paytr.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const OK = () => new Response("OK", { status: 200, headers: { "Content-Type": "text/plain" } });
const fail = (status: number, body: string) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain" } });

function field(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method_not_allowed");

  const merchantKey = Deno.env.get("PAYTR_MERCHANT_KEY")?.trim();
  const merchantSalt = Deno.env.get("PAYTR_MERCHANT_SALT")?.trim();
  if (!merchantKey || !merchantSalt) {
    console.error("paytr_callback_not_configured");
    return fail(503, "not_configured");
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "unreadable_body");
  }

  const merchantOid = field(form, "merchant_oid");
  const status = field(form, "status");
  const totalAmount = field(form, "total_amount");
  const hash = field(form, "hash");

  const verified = await verifyPaytrCallback(
    { merchant_oid: merchantOid, status, total_amount: totalAmount, hash },
    merchantKey,
    merchantSalt,
  );
  if (!verified) {
    console.error(`paytr_callback_hash_rejected oid=${merchantOid || "missing"}`);
    return fail(401, "invalid_hash");
  }

  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error("paytr_callback_supabase_not_configured");
    return fail(503, "storage_unavailable");
  }
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Verified metadata worth keeping; the hash itself is not stored.
  const rawEvent: Record<string, string> = { source: "paytr" };
  for (const key of [
    "merchant_oid",
    "status",
    "total_amount",
    "payment_amount",
    "payment_type",
    "currency",
    "test_mode",
    "failed_reason_code",
    "failed_reason_msg",
  ]) {
    const value = field(form, key);
    if (value) rawEvent[key] = value;
  }

  try {
    const { data: existing } = await supabase
      .from("purchases")
      .select("id,status")
      .eq("paddle_transaction_id", merchantOid)
      .maybeSingle();

    const { status: nextStatus, changed } = resolveNextStatus(existing?.status ?? null, status);

    if (existing && !changed) {
      // Duplicate or stale delivery: acknowledged, honoured only once.
      console.log(`paytr_callback_duplicate oid=${merchantOid} status=${existing.status}`);
      return OK();
    }

    const row: Record<string, unknown> = {
      paddle_transaction_id: merchantOid,
      status: nextStatus,
      last_event_type: `paytr.${status}`,
      last_event_at: new Date().toISOString(),
      raw_event: rawEvent,
    };
    if (!existing) {
      // The pending row should exist from paytr-token; a callback for an
      // unknown oid is still recorded rather than dropped, flagged for review.
      row.product_sku = null;
      row.amount_minor = field(form, "payment_amount") || totalAmount;
      row.currency_code = field(form, "currency") || "TRY";
      row.internal_notes = "paytr callback arrived with no pending row — investigate";
    }

    const { error } = await supabase
      .from("purchases")
      .upsert(row, { onConflict: "paddle_transaction_id" });

    if (error) {
      console.error(`paytr_callback_upsert_failed oid=${merchantOid} code=${error.code}`);
      // Our failure — no "OK", so PayTR retries.
      return fail(500, "not_recorded");
    }

    console.log(`paytr_callback_ok oid=${merchantOid} status=${nextStatus} created=${!existing}`);
    return OK();
  } catch (err) {
    console.error(
      `paytr_callback_unhandled oid=${merchantOid}`,
      err instanceof Error ? err.message : "unknown_error",
    );
    return fail(500, "not_recorded");
  }
});
