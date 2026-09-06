/**
 * PayTR iFrame checkout — step 2: the Bildirim URL (server-to-server callback).
 *
 * Contract, in the order it is enforced:
 *
 *  1. Read a bounded form body and verify the PayTR hash before acting on
 *     anything. HMAC-SHA256(merchant_oid + merchant_salt + status +
 *     total_amount) with merchant_key, base64 — computed in _shared/paytr.ts.
 *  2. A bad hash gets a non-2xx and no "OK": returning OK would stop PayTR's
 *     retries and bury a forged or corrupted delivery silently.
 *  3. Test-mode gate: a test_mode=1 callback while PAYTR_TEST_MODE=0 is
 *     stored as status test_mismatch — never completed, never notified.
 *  4. The write is ONE call to public.paytr_record_callback, which locks the
 *     row, compares total_amount with the stored amount_minor for a success,
 *     applies the ranked-status rule and updates — atomically. Outcomes:
 *       updated / duplicate  -> "OK"
 *       amount_mismatch      -> 409, no OK (a success for the wrong amount
 *                               must never complete an order)
 *       not_found            -> 404, no OK (paytr-token creates the row
 *                               before the buyer can pay; an unknown oid is
 *                               not an order)
 *     Deliveries are at-least-once: PayTR retries until it reads "OK"; the
 *     ranked rule makes a duplicate success a no-op and stops a late failure
 *     regressing a completed order. The notify trigger's WHEN clause
 *     (status = completed AND notification_status = 'pending') makes the
 *     e-mails once-only.
 *  5. On a recorded delivery the response body is exactly "OK" — plain text,
 *     nothing else — as PayTR requires.
 *
 * The buyer is never redirected here (no session, no cookies); the row was
 * created by paytr-token, keyed on merchant_oid.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { readBoundedText } from "../_shared/public-endpoint-security.ts";
import { intendedCallbackStatus, repairMojibake, verifyPaytrCallback } from "../_shared/paytr.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const MAX_BODY_BYTES = 16 * 1024;

const OK = () => new Response("OK", { status: 200, headers: { "Content-Type": "text/plain" } });
const fail = (status: number, body: string) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method_not_allowed");

  const merchantKey = Deno.env.get("PAYTR_MERCHANT_KEY")?.trim();
  const merchantSalt = Deno.env.get("PAYTR_MERCHANT_SALT")?.trim();
  if (!merchantKey || !merchantSalt) {
    console.error("paytr_callback_not_configured");
    return fail(503, "not_configured");
  }

  let form: URLSearchParams;
  try {
    form = new URLSearchParams(await readBoundedText(req, MAX_BODY_BYTES));
  } catch (err) {
    return fail(err instanceof Error && err.message === "payload_too_large" ? 413 : 400, "unreadable_body");
  }
  const field = (name: string): string => form.get(name) ?? "";

  const merchantOid = field("merchant_oid");
  const status = field("status");
  const totalAmount = field("total_amount");
  const hash = field("hash");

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
    const value = field(key);
    if (value) rawEvent[key] = value;
  }
  // PayTR's failure text arrives Latin-1-mangled the same way buyer names did.
  if (rawEvent.failed_reason_msg) rawEvent.failed_reason_msg = repairMojibake(rawEvent.failed_reason_msg);

  const callbackTestMode = field("test_mode") === "1" ? "1" : "0";
  const envTestMode = Deno.env.get("PAYTR_TEST_MODE");
  const intended = intendedCallbackStatus(status, envTestMode, callbackTestMode);
  if (intended === "test_mismatch") {
    console.error(`paytr_callback_test_mismatch oid=${merchantOid} env_test_mode=${envTestMode ?? "unset"}`);
  }

  try {
    const { data, error } = await supabase.rpc("paytr_record_callback", {
      p_merchant_oid: merchantOid,
      p_callback_status: status,
      p_intended_status: intended,
      p_total_amount: totalAmount,
      p_raw_event: rawEvent,
    });
    if (error) {
      console.error(`paytr_callback_record_failed oid=${merchantOid} code=${error.code}`);
      // Our failure — no "OK", so PayTR retries.
      return fail(500, "not_recorded");
    }

    const result = (data ?? {}) as { outcome?: string; status?: string; previous_status?: string };
    switch (result.outcome) {
      case "updated":
        console.log(`paytr_callback_ok oid=${merchantOid} status=${result.status} from=${result.previous_status}`);
        return OK();
      case "duplicate":
        // Duplicate or stale delivery: acknowledged, honoured only once.
        console.log(`paytr_callback_duplicate oid=${merchantOid} status=${result.status}`);
        return OK();
      case "amount_mismatch":
        console.error(
          `paytr_callback_amount_mismatch oid=${merchantOid} total_amount=${totalAmount} stored=${result.status ?? "?"}`,
        );
        return fail(409, "amount_mismatch");
      case "not_found":
        console.error(`paytr_callback_unknown_order oid=${merchantOid}`);
        return fail(404, "unknown_order");
      default:
        console.error(`paytr_callback_unexpected_outcome oid=${merchantOid} outcome=${result.outcome ?? "none"}`);
        return fail(500, "not_recorded");
    }
  } catch (err) {
    console.error(
      `paytr_callback_unhandled oid=${merchantOid}`,
      err instanceof Error ? err.message : "unknown_error",
    );
    return fail(500, "not_recorded");
  }
});
