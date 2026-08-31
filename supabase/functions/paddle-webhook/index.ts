/**
 * Paddle notification receiver.
 *
 * Contract, in the order it is enforced:
 *
 *  1. Read the RAW body once and verify the signature against it before any
 *     parsing. Nothing untrusted reaches a parser first.
 *  2. Reject an unverified delivery with a non-2xx. A 2xx would tell Paddle the
 *     delivery succeeded and stop its retries -- so "accept quietly and ignore"
 *     is the one wrong way to handle a bad signature.
 *  3. Treat every delivery as at-least-once and unordered. Writes are upserts
 *     keyed on the Paddle transaction id, and a stale event must never
 *     overwrite a terminal state.
 *  4. Return 2xx for event types we do not handle. They are not errors, and
 *     retrying them forever helps nobody.
 *
 * There is deliberately no subscription or customer-portal handling: this
 * business sells two one-time products and has neither.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyPaddleSignature } from "./signature.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

/** Payment states, ordered. A lower rank never overwrites a higher one. */
const STATUS_RANK: Record<string, number> = {
  pending: 0,
  payment_failed: 1,
  completed: 2,
  canceled: 3,
  refunded: 4,
};

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

interface PaddleEvent {
  event_id?: string;
  event_type?: string;
  occurred_at?: string;
  data?: Record<string, unknown>;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

/** Pulls the fields we store out of a transaction.* payload. */
function readTransaction(data: Record<string, unknown>) {
  const items = Array.isArray(data.items) ? data.items : [];
  const firstItem = (items[0] ?? {}) as Record<string, unknown>;
  const price = (firstItem.price ?? {}) as Record<string, unknown>;
  const details = (data.details ?? {}) as Record<string, unknown>;
  const totals = (details.totals ?? {}) as Record<string, unknown>;
  const customer = (data.customer ?? {}) as Record<string, unknown>;
  const custom = (data.custom_data ?? {}) as Record<string, unknown>;
  const priceCustom = (price.custom_data ?? {}) as Record<string, unknown>;

  return {
    paddle_transaction_id: str(data.id),
    paddle_customer_id: str(data.customer_id),
    paddle_price_id: str(price.id),
    paddle_product_id: str(price.product_id),
    // custom_data on the transaction is what our checkout sent; the price's own
    // custom_data is the catalog SKU. Prefer ours, fall back to the catalog.
    product_sku: str(custom.sku) ?? str(priceCustom.sku),
    amount_minor: str(totals.total) ?? str(data.total),
    currency_code: str(data.currency_code) ?? str(totals.currency_code),
    customer_email: str(customer.email),
    customer_name: str(customer.name),
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const secret = Deno.env.get("PADDLE_WEBHOOK_SECRET") ?? "";

  // (1) Raw body first. Never JSON.parse before this line.
  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return json(400, { error: "unreadable_body" });
  }

  // (2) Verify, and fail loudly enough that Paddle retries.
  const check = await verifyPaddleSignature(
    rawBody,
    req.headers.get("Paddle-Signature"),
    secret,
  );
  if (!check.ok) {
    console.error(`paddle_webhook_signature_rejected reason=${check.reason}`);
    // 401 for a bad signature, 503 when we are simply not configured yet --
    // the second is our fault and worth retrying, the first never will be.
    const status = check.reason === "secret_not_configured" ? 503 : 401;
    return json(status, { error: "invalid_signature" });
  }

  let event: PaddleEvent;
  try {
    event = JSON.parse(rawBody) as PaddleEvent;
  } catch {
    // Signed but unparseable should never happen; a retry cannot fix it.
    console.error("paddle_webhook_signed_but_unparseable");
    return json(400, { error: "invalid_json" });
  }

  const eventType = str(event.event_type) ?? "unknown";
  const eventId = str(event.event_id) ?? "unknown";
  const data = (event.data ?? {}) as Record<string, unknown>;

  // (4) Unhandled types are acknowledged, not retried.
  const HANDLED = [
    "transaction.completed",
    "transaction.billed",
    "transaction.updated",
    "transaction.payment_failed",
    "adjustment.created",
  ];
  if (!HANDLED.includes(eventType)) {
    console.log(`paddle_webhook_ignored type=${eventType} event=${eventId}`);
    return json(200, { ok: true, ignored: eventType });
  }

  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error("paddle_webhook_supabase_not_configured");
    return json(503, { error: "storage_unavailable" });
  }
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // adjustment.created carries the transaction id it adjusts, not a transaction.
  const isAdjustment = eventType === "adjustment.created";
  const transactionId = isAdjustment
    ? str(data.transaction_id)
    : str(data.id);

  if (!transactionId) {
    console.error(`paddle_webhook_no_transaction_id type=${eventType} event=${eventId}`);
    return json(200, { ok: true, ignored: "no_transaction_id" });
  }

  let nextStatus: string;
  if (isAdjustment) {
    const action = str(data.action);
    nextStatus = action === "refund" || action === "credit" ? "refunded" : "completed";
  } else if (eventType === "transaction.payment_failed") {
    nextStatus = "payment_failed";
  } else if (eventType === "transaction.completed" || eventType === "transaction.billed") {
    nextStatus = "completed";
  } else {
    const paddleStatus = str(data.status);
    nextStatus = paddleStatus === "canceled" ? "canceled" : "pending";
  }

  const fields = isAdjustment
    ? { paddle_transaction_id: transactionId }
    : readTransaction(data);

  try {
    // (3) Read the existing row so a stale delivery cannot regress the state.
    const { data: existing } = await supabase
      .from("purchases")
      .select("id,status")
      .eq("paddle_transaction_id", transactionId)
      .maybeSingle();

    const currentRank = existing ? (STATUS_RANK[existing.status] ?? 0) : -1;
    const nextRank = STATUS_RANK[nextStatus] ?? 0;
    const status = nextRank >= currentRank ? nextStatus : existing!.status;

    const row: Record<string, unknown> = {
      ...fields,
      paddle_transaction_id: transactionId,
      status,
      last_event_type: eventType,
      last_event_at: new Date().toISOString(),
      raw_event: event as unknown as Record<string, unknown>,
    };
    // Never overwrite a known value with null on a partial later event.
    for (const key of Object.keys(row)) {
      if (row[key] === null || row[key] === undefined) delete row[key];
    }
    row.paddle_transaction_id = transactionId;
    row.status = status;

    const { error } = await supabase
      .from("purchases")
      .upsert(row, { onConflict: "paddle_transaction_id" });

    if (error) {
      console.error(`paddle_webhook_upsert_failed event=${eventId} code=${error.code}`);
      // Our failure -> non-2xx so Paddle retries.
      return json(500, { error: "not_recorded" });
    }

    console.log(
      `paddle_webhook_ok type=${eventType} event=${eventId} txn=${transactionId} status=${status} created=${!existing}`,
    );
    return json(200, { ok: true, transaction_id: transactionId, status });
  } catch (err) {
    console.error(
      `paddle_webhook_unhandled event=${eventId}`,
      err instanceof Error ? err.message : "unknown_error",
    );
    return json(500, { error: "not_recorded" });
  }
});
