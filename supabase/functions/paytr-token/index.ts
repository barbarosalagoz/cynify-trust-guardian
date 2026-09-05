/**
 * PayTR iFrame checkout — step 1: create the payment token.
 *
 * Public by design (a buyer is not signed in); compensated the same way
 * demo-request is: exact-origin CORS, bounded body, strict validation and a
 * durable rate limit. The amount is NEVER taken from the client — the price
 * table below is the only source, so the worst a tampered request can do is
 * buy the product at its real price.
 *
 * Secrets (PAYTR_MERCHANT_ID / PAYTR_MERCHANT_KEY / PAYTR_MERCHANT_SALT) are
 * read from the environment, appear in no log line, and never leave this
 * process except inside the HMAC sent to PayTR.
 *
 * Single payment only: no_installment=1, max_installment=0. Currency is TL —
 * the PayTR path serves the Turkish-locale TRY prices; other locales stay on
 * the invoice-request path.
 */
// npm: specifier, matching _shared/public-endpoint-security.ts — the client
// created here is passed into consumeRateLimit, and mixing the esm.sh build
// with the npm build gives two incompatible SupabaseClient types.
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  consumeRateLimit,
  corsHeaders,
  getClientIp,
  isOriginAllowed,
  json,
  readJsonObject,
} from "../_shared/public-endpoint-security.ts";
import { asciiFoldTr, buildPaytrToken, makeMerchantOid, repairMojibake } from "../_shared/paytr.ts";

const GET_TOKEN_URL = "https://www.paytr.com/odeme/api/get-token";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Server-side price table, minor units (kuruş). The client sends only a sku.
 *
 * Amounts are VAT-INCLUSIVE: the seller (not a merchant of record) charges
 * the final total per distance-sales contract §4 — ₺4.900 + %20 KDV = ₺5.880
 * and ₺12.900 + %20 KDV = ₺15.480. The basket line says so explicitly.
 */
const PRICES: Record<string, { amountMinor: number; basketName: string }> = {
  // ASCII only: PayTR renders non-ASCII basket text as "?" on the hosted page.
  "quick-check": { amountMinor: 588000, basketName: "Madde 50 Hizli Kontrol (KDV dahil)" },
  "founder-diagnostic": { amountMinor: 1548000, basketName: "Founder Diagnostic (KDV dahil)" },
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("CYNIFY_EDGE_SUPABASE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: isOriginAllowed(req) ? 204 : 403, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") return json(req, 405, { error: "method_not_allowed" });
  if (!isOriginAllowed(req)) return json(req, 403, { error: "origin_not_allowed" });

  const merchantId = Deno.env.get("PAYTR_MERCHANT_ID")?.trim();
  const merchantKey = Deno.env.get("PAYTR_MERCHANT_KEY")?.trim();
  const merchantSalt = Deno.env.get("PAYTR_MERCHANT_SALT")?.trim();
  // Default TEST: a missing/invalid setting must never silently take live money.
  const rawTestMode = Deno.env.get("PAYTR_TEST_MODE")?.trim();
  const testMode = rawTestMode === "0" ? "0" : "1";

  if (!merchantId || !merchantKey || !merchantSalt) {
    console.error("paytr_token_not_configured");
    return json(req, 503, { error: "payment_unavailable" });
  }
  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error("paytr_token_supabase_not_configured");
    return json(req, 503, { error: "payment_unavailable" });
  }

  let raw: Record<string, unknown>;
  try {
    raw = await readJsonObject(req);
  } catch {
    return json(req, 400, { error: "invalid_body" });
  }

  const sku = typeof raw.sku === "string" ? raw.sku.trim() : "";
  const price = PRICES[sku];
  if (!price) return json(req, 400, { error: "unknown_sku" });

  const email = typeof raw.email === "string" ? raw.email.trim().slice(0, 100) : "";
  if (!EMAIL_RE.test(email)) return json(req, 400, { error: "invalid_email" });

  // The row keeps the buyer's name as typed; only the copy sent to PayTR is
  // ASCII-folded (see asciiFoldTr).
  const name =
    typeof raw.name === "string" && raw.name.trim()
      ? repairMojibake(raw.name.trim()).slice(0, 60)
      : "Cynify Musterisi";
  const nameForPaytr = asciiFoldTr(name) || "Cynify Musterisi";
  const lang = raw.lang === "en" ? "en" : "tr";

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const userIp = getClientIp(req);
  // 10 attempts per IP per hour: payment retries need more headroom than the
  // lead form's 5. consumeRateLimit THROWS when the rate-limit RPC itself is
  // unavailable — a payment endpoint fails closed, never open.
  try {
    const allowed = await consumeRateLimit(supabase, "paytr-token:ip", userIp, 10, 3600);
    if (!allowed) return json(req, 429, { error: "rate_limited" });
  } catch {
    console.error("paytr_token_rate_limit_unavailable");
    return json(req, 503, { error: "payment_unavailable" });
  }

  const merchantOid = makeMerchantOid(sku);
  const amountStr = String(price.amountMinor);
  const basket = btoa(JSON.stringify([[price.basketName, (price.amountMinor / 100).toFixed(2), 1]]));

  const fields = {
    merchant_id: merchantId,
    user_ip: userIp,
    merchant_oid: merchantOid,
    email,
    payment_amount: amountStr,
    user_basket: basket,
    no_installment: "1",
    max_installment: "0",
    currency: "TL",
    test_mode: testMode,
  };
  const paytrToken = await buildPaytrToken(fields, merchantKey, merchantSalt);

  // The pending row exists BEFORE the buyer can pay, so the callback always
  // finds the order it is confirming — and finds the buyer's email, which the
  // callback itself does not carry. The paddle_transaction_id column predates
  // this integration; for PayTR rows it holds the merchant_oid.
  const { error: insertError } = await supabase.from("purchases").insert({
    paddle_transaction_id: merchantOid,
    product_sku: sku,
    amount_minor: amountStr,
    currency_code: "TRY",
    customer_email: email,
    customer_name: name,
    status: "pending",
    last_event_type: "paytr.token_created",
    last_event_at: new Date().toISOString(),
  });
  if (insertError) {
    console.error(`paytr_token_order_insert_failed code=${insertError.code}`);
    return json(req, 500, { error: "order_not_recorded" });
  }

  const body = new URLSearchParams({
    ...fields,
    paytr_token: paytrToken,
    user_name: nameForPaytr,
    user_address: "Dijital teslimat",
    user_phone: "0000000000",
    merchant_ok_url: `https://cynify.io/purchase/success?oid=${merchantOid}`,
    merchant_fail_url: `https://cynify.io/purchase/failed?oid=${merchantOid}`,
    timeout_limit: "30",
    debug_on: "0",
    lang,
  });

  try {
    const res = await fetch(GET_TOKEN_URL, { method: "POST", body });
    const data = (await res.json()) as { status?: string; token?: string; reason?: string };
    if (data.status !== "success" || !data.token) {
      // data.reason is PayTR's own error text; it carries no secret.
      console.error(`paytr_token_rejected oid=${merchantOid} reason=${data.reason ?? "unknown"}`);
      return json(req, 502, { error: "payment_unavailable" });
    }
    console.log(`paytr_token_ok oid=${merchantOid} sku=${sku} test_mode=${testMode}`);
    return json(req, 200, { token: data.token, merchant_oid: merchantOid, test_mode: testMode === "1" });
  } catch {
    console.error(`paytr_token_fetch_failed oid=${merchantOid}`);
    return json(req, 502, { error: "payment_unavailable" });
  }
});
