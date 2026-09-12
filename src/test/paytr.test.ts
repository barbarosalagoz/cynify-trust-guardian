/**
 * Guards for the PayTR integration.
 *
 * The callback hash check is the whole security boundary of paytr-callback:
 * publicly reachable, unauthenticated by design (PayTR cannot present a
 * Supabase JWT), and it writes rows that represent money. The hash helpers in
 * _shared/paytr.ts are plain TypeScript and import cleanly; the two handlers
 * use Deno globals, so they are read as text and grep-guarded, the same split
 * this repo's other edge-function tests use.
 *
 * The webcrypto implementation is cross-checked against an independent
 * node:crypto HMAC rather than against itself, so a mistake in the shared
 * helper cannot validate its own output.
 */
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { articles } from "@/data/articles";
import { seoRoutes as indexableRoutes, sitemapXml } from "../../scripts/seo-routes.mjs";

import {
  amountMatches,
  asciiFoldTr,
  buildPaytrToken,
  DEFAULT_BUYER_NAME,
  intendedCallbackStatus,
  makeMerchantOid,
  parseCheckoutInput,
  PAYTR_STATUS_RANK,
  repairMojibake,
  resolveNextStatus,
  timingSafeEqualStrings,
  verifyPaytrCallback,
} from "../../supabase/functions/_shared/paytr";
import { bodyFor, buyerBodyFor, buyerSubjectFor, subjectFor } from "../../supabase/functions/notify-purchase/format";

const ROOT = resolve(__dirname, "../..");
const TOKEN_FN = readFileSync(resolve(ROOT, "supabase/functions/paytr-token/index.ts"), "utf-8");
const CALLBACK_FN = readFileSync(resolve(ROOT, "supabase/functions/paytr-callback/index.ts"), "utf-8");
const NOTIFY_FN = readFileSync(resolve(ROOT, "supabase/functions/notify-purchase/index.ts"), "utf-8");
const NOTIFY_LEAD_FN = readFileSync(resolve(ROOT, "supabase/functions/notify-lead/index.ts"), "utf-8");
const MIGRATION = readFileSync(
  resolve(ROOT, "supabase/migrations/20260905230000_purchase_buyer_notification.sql"),
  "utf-8",
);
const ATOMIC_MIGRATION = readFileSync(
  resolve(ROOT, "supabase/migrations/20260906120000_paytr_callback_atomic.sql"),
  "utf-8",
);
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const stripSqlComments = (s: string) => s.replace(/^\s*--.*$/gm, "");
const TOKEN_CODE = stripComments(TOKEN_FN);
const CALLBACK_CODE = stripComments(CALLBACK_FN);
const NOTIFY_CODE = stripComments(NOTIFY_FN);
const NOTIFY_LEAD_CODE = stripComments(NOTIFY_LEAD_FN);
const ATOMIC_SQL = stripSqlComments(ATOMIC_MIGRATION);

const KEY = "test_merchant_key";
const SALT = "test_merchant_salt";

const nodeHmacBase64 = (key: string, data: string) =>
  createHmac("sha256", key).update(data).digest("base64");

describe("get-token hash (step 1)", () => {
  const fields = {
    merchant_id: "123456",
    user_ip: "203.0.113.7",
    merchant_oid: "CYNQCABC123",
    email: "buyer@example.com",
    payment_amount: "588000",
    user_basket: Buffer.from(JSON.stringify([["Madde 50 Hizli Kontrol (KDV dâhil)", "5880.00", 1]])).toString("base64"),
    no_installment: "1",
    max_installment: "0",
    currency: "TL",
    test_mode: "1",
  };

  it("matches an independent HMAC over the documented concatenation", async () => {
    const expected = nodeHmacBase64(
      KEY,
      fields.merchant_id +
        fields.user_ip +
        fields.merchant_oid +
        fields.email +
        fields.payment_amount +
        fields.user_basket +
        fields.no_installment +
        fields.max_installment +
        fields.currency +
        fields.test_mode +
        SALT,
    );
    expect(await buildPaytrToken(fields, KEY, SALT)).toBe(expected);
  });

  it("changes when any hashed field changes", async () => {
    const base = await buildPaytrToken(fields, KEY, SALT);
    for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
      const tampered = { ...fields, [key]: fields[key] + "x" };
      expect(await buildPaytrToken(tampered, KEY, SALT), `field ${key}`).not.toBe(base);
    }
  });

  it("changes when the key or the salt changes", async () => {
    const base = await buildPaytrToken(fields, KEY, SALT);
    expect(await buildPaytrToken(fields, "other_key", SALT)).not.toBe(base);
    expect(await buildPaytrToken(fields, KEY, "other_salt")).not.toBe(base);
  });
});

describe("callback hash verification (step 2)", () => {
  const good = (over: Partial<Record<string, string>> = {}) => {
    const merchant_oid = over.merchant_oid ?? "CYNQCABC123";
    const status = over.status ?? "success";
    const total_amount = over.total_amount ?? "490000";
    const hash = over.hash ?? nodeHmacBase64(KEY, merchant_oid + SALT + status + total_amount);
    return { merchant_oid, status, total_amount, hash };
  };

  it("accepts a correctly signed callback", async () => {
    expect(await verifyPaytrCallback(good(), KEY, SALT)).toBe(true);
  });

  it("accepts a correctly signed failed callback", async () => {
    expect(await verifyPaytrCallback(good({ status: "failed" }), KEY, SALT)).toBe(true);
  });

  it("rejects a tampered amount", async () => {
    const f = good();
    f.total_amount = "1";
    expect(await verifyPaytrCallback(f, KEY, SALT)).toBe(false);
  });

  it("rejects a tampered status (failed relabelled as success)", async () => {
    const f = good({ status: "failed" });
    f.status = "success";
    expect(await verifyPaytrCallback(f, KEY, SALT)).toBe(false);
  });

  it("rejects a hash signed with the wrong key or salt", async () => {
    const wrongKey = good({ hash: nodeHmacBase64("other_key", "CYNQCABC123" + SALT + "success" + "490000") });
    expect(await verifyPaytrCallback(wrongKey, KEY, SALT)).toBe(false);
    const wrongSalt = good({ hash: nodeHmacBase64(KEY, "CYNQCABC123" + "other_salt" + "success" + "490000") });
    expect(await verifyPaytrCallback(wrongSalt, KEY, SALT)).toBe(false);
  });

  it("rejects when any field is missing", async () => {
    for (const missing of ["merchant_oid", "status", "total_amount", "hash"] as const) {
      const f = good();
      f[missing] = "";
      expect(await verifyPaytrCallback(f, KEY, SALT), `missing ${missing}`).toBe(false);
    }
  });
});

describe("callback idempotency (ranked status, first delivery wins)", () => {
  it("a fresh order completes on success and fails on failure", () => {
    expect(resolveNextStatus(null, "success")).toEqual({ status: "completed", changed: true });
    expect(resolveNextStatus(null, "failed")).toEqual({ status: "payment_failed", changed: true });
  });

  it("a duplicate success is a no-op", () => {
    expect(resolveNextStatus("completed", "success")).toEqual({ status: "completed", changed: false });
  });

  it("a late or duplicate failure never regresses a completed order", () => {
    expect(resolveNextStatus("completed", "failed")).toEqual({ status: "completed", changed: false });
  });

  it("a success after a recorded failure upgrades (retry paid)", () => {
    expect(resolveNextStatus("payment_failed", "success")).toEqual({ status: "completed", changed: true });
  });

  it("pending upgrades on either outcome", () => {
    expect(resolveNextStatus("pending", "success").status).toBe("completed");
    expect(resolveNextStatus("pending", "failed").status).toBe("payment_failed");
  });

  it("refunded and canceled outrank everything a callback can send", () => {
    expect(resolveNextStatus("refunded", "success").changed).toBe(false);
    expect(resolveNextStatus("canceled", "success").changed).toBe(false);
    expect(PAYTR_STATUS_RANK.refunded).toBeGreaterThan(PAYTR_STATUS_RANK.completed);
  });

  it("the SQL rank table mirrors PAYTR_STATUS_RANK exactly", () => {
    // public.paytr_record_callback ranks inside the row lock; the TS table is
    // what the tests reason about. They must never drift apart.
    const caseBlock = ATOMIC_SQL.slice(ATOMIC_SQL.indexOf("v_rank_current := case"), ATOMIC_SQL.indexOf("v_rank_next :="));
    const sqlRank = Object.fromEntries(
      [...caseBlock.matchAll(/when '([a-z_]+)'\s+then (\d+)/g)].map((m) => [m[1], Number(m[2])]),
    );
    expect(sqlRank).toEqual(PAYTR_STATUS_RANK);
  });
});

describe("test-mode gate (M-4) and amount check (M-3)", () => {
  it("a test_mode=1 callback completes while PAYTR_TEST_MODE=1", () => {
    expect(intendedCallbackStatus("success", "1", "1")).toBe("completed");
    expect(intendedCallbackStatus("failed", "1", "1")).toBe("payment_failed");
  });

  it("a test_mode=1 callback is test_mismatch only when the env is live (0)", () => {
    expect(intendedCallbackStatus("success", "0", "1")).toBe("test_mismatch");
    expect(intendedCallbackStatus("failed", "0", "1")).toBe("test_mismatch");
  });

  it("a live callback (test_mode=0) always counts: money moved", () => {
    expect(intendedCallbackStatus("success", "0", "0")).toBe("completed");
    expect(intendedCallbackStatus("success", "1", "0")).toBe("completed");
    expect(intendedCallbackStatus("success", undefined, "0")).toBe("completed");
  });

  it("an unset PAYTR_TEST_MODE is test mode, so a test callback completes", () => {
    expect(intendedCallbackStatus("success", undefined, "1")).toBe("completed");
    expect(intendedCallbackStatus("success", "", "1")).toBe("completed");
  });

  it("test_mismatch never fires the e-mails: the trigger fires on completed only", () => {
    const trigger = readFileSync(resolve(ROOT, "supabase/migrations/20260831140000_purchase_notification.sql"), "utf-8");
    expect(trigger).toMatch(/when \(new\.status = 'completed' and new\.notification_status = 'pending'\)/);
    expect(ATOMIC_SQL).toContain("'test_mismatch'");
    expect(ATOMIC_SQL).toMatch(/check \(status in \('pending','completed','payment_failed','test_mismatch','refunded','canceled'\)\)/);
    expect(PAYTR_STATUS_RANK.test_mismatch).toBeLessThan(PAYTR_STATUS_RANK.completed);
  });

  it("amounts are compared as exact minor-unit strings", () => {
    expect(amountMatches("588000", "588000")).toBe(true);
    expect(amountMatches("588000", "588000.0")).toBe(false);
    expect(amountMatches("588000", "58800")).toBe(false);
    expect(amountMatches(null, "588000")).toBe(false);
    expect(amountMatches("588000", "")).toBe(false);
  });

  it("the callback write is one atomic RPC that locks the row and checks the amount", () => {
    expect(CALLBACK_CODE).toContain('supabase.rpc("paytr_record_callback"');
    expect(CALLBACK_CODE).not.toContain('from("purchases")');
    expect(ATOMIC_SQL).toMatch(/where paddle_transaction_id = p_merchant_oid\s+for update/);
    expect(ATOMIC_SQL).toContain("v_row.amount_minor <> p_total_amount");
    expect(ATOMIC_SQL).toContain("'outcome', 'amount_mismatch'");
    expect(ATOMIC_SQL).toContain("'outcome', 'not_found'");
    expect(ATOMIC_SQL).toMatch(/grant execute on function public\.paytr_record_callback[\s\S]*?to service_role/);
    expect(ATOMIC_SQL).toMatch(/revoke all on function public\.paytr_record_callback[\s\S]*?from public, anon, authenticated/);
  });

  it("the callback answers OK only for updated/duplicate; mismatches and unknown orders get no OK", () => {
    expect(CALLBACK_CODE).toMatch(/case "updated":[\s\S]*?return OK\(\)/);
    expect(CALLBACK_CODE).toMatch(/case "duplicate":[\s\S]*?return OK\(\)/);
    expect(CALLBACK_CODE).toMatch(/case "amount_mismatch":[\s\S]*?return fail\(409, "amount_mismatch"\)/);
    expect(CALLBACK_CODE).toMatch(/case "not_found":[\s\S]*?return fail\(404, "unknown_order"\)/);
    expect(CALLBACK_CODE).toContain("intendedCallbackStatus(status, envTestMode, callbackTestMode)");
    expect(CALLBACK_CODE).toContain('Deno.env.get("PAYTR_TEST_MODE")');
  });

  it("the rate-limit table prunes itself", () => {
    expect(ATOMIC_SQL).toMatch(/delete from private\.edge_rate_limits\s+where window_start < clock_timestamp\(\) - interval '8 days'/);
  });
});

describe("server-to-server hygiene (lows)", () => {
  it("timingSafeEqualStrings rejects mismatches and non-strings without short-circuit semantics", () => {
    expect(timingSafeEqualStrings("abc", "abc")).toBe(true);
    expect(timingSafeEqualStrings("abd", "abc")).toBe(false);
    expect(timingSafeEqualStrings("ab", "abc")).toBe(false);
    expect(timingSafeEqualStrings(null, "abc")).toBe(false);
    expect(timingSafeEqualStrings(undefined, "abc")).toBe(false);
    expect(timingSafeEqualStrings("", "")).toBe(false);
  });

  it("notify-purchase compares the webhook secret in constant time and bounds its body", () => {
    expect(NOTIFY_CODE).toContain("timingSafeEqualStrings(presented, expected)");
    expect(NOTIFY_CODE).not.toMatch(/presented !== expected/);
    expect(NOTIFY_CODE).toContain("readBoundedText(req, 64 * 1024)");
  });

  it("notify-lead and paytr-callback bound their bodies before parsing", () => {
    expect(NOTIFY_LEAD_CODE).toContain("readBoundedText(req, 64 * 1024)");
    expect(CALLBACK_CODE).toContain("readBoundedText(req, MAX_BODY_BYTES)");
    expect(CALLBACK_CODE).toContain("MAX_BODY_BYTES = 16 * 1024");
    expect(CALLBACK_CODE).not.toContain("req.formData()");
  });

  it("paytr-callback repairs PayTR's failure text the way buyer names are repaired", () => {
    expect(CALLBACK_CODE).toContain("rawEvent.failed_reason_msg = repairMojibake(rawEvent.failed_reason_msg)");
  });

  it("cf-connecting-ip is used only as the rate-limit subject; PayTR gets the platform address", () => {
    expect(TOKEN_CODE).toContain("const rateLimitIp = getClientIp(req)");
    expect(TOKEN_CODE).toContain("const userIp = getUpstreamIp(req)");
    expect(TOKEN_CODE).toContain("user_ip: userIp");
    const shared = readFileSync(resolve(ROOT, "supabase/functions/_shared/public-endpoint-security.ts"), "utf-8");
    const upstream = shared.slice(shared.indexOf("export function getUpstreamIp"));
    expect(upstream).not.toContain("cf-connecting-ip");
  });
});

describe("hidden live-verification SKU", () => {
  it("is priced at 1000 kuruş with an ASCII basket name and is not a listed product", () => {
    expect(TOKEN_CODE).toMatch(/"live-check": \{ amountMinor: 1000, basketName: "Canli dogrulama" \}/);
    expect(TOKEN_CODE).toContain('VERIFY_ONLY_SKUS = new Set(["live-check"])');
    // Not on any public page: only the verify page and the checkout component know it.
    const site = readFileSync(resolve(ROOT, "src/i18n/site.ts"), "utf-8");
    expect(site).not.toContain("live-check");
    const sitemap = sitemapXml(indexableRoutes(articles)); // dist/sitemap.xml is generated from exactly this
    expect(sitemap).not.toContain("/purchase/verify");
    const seoRoutes = readFileSync(resolve(ROOT, "scripts/seo-routes.mjs"), "utf-8");
    expect(seoRoutes).not.toContain("/purchase/verify");
  });

  it("fails closed: needs PAYTR_VERIFY_KEY (>= 16 chars) and a constant-time match, else unknown_sku", () => {
    const block = TOKEN_CODE.slice(TOKEN_CODE.indexOf("VERIFY_ONLY_SKUS.has(sku)"));
    expect(block).toContain('Deno.env.get("PAYTR_VERIFY_KEY")');
    expect(block).toContain("verifyKey.length < 16");
    expect(block).toContain("timingSafeEqualStrings(presented, verifyKey)");
    expect(block).toMatch(/return json\(req, 400, \{ error: "unknown_sku" \}\)/);
    for (const line of TOKEN_CODE.split("\n")) {
      if (line.includes("console.")) expect(line, line.trim()).not.toMatch(/verifyKey|presented/);
    }
  });

  it("prefixes both e-mail subjects and keeps the ordinary products unprefixed", () => {
    const live = { id: "1", product_sku: "live-check", amount_minor: "1000", currency_code: "TRY", status: "completed" };
    expect(subjectFor(live)).toMatch(/^\[Canlı doğrulama\] /);
    expect(subjectFor(live)).toContain("Canlı doğrulama");
    expect(buyerSubjectFor(live)).toMatch(/^\[Canlı doğrulama\] Siparişiniz alındı/);
    const ordinary = { ...live, product_sku: "quick-check" };
    expect(subjectFor(ordinary)).not.toContain("[Canlı doğrulama]");
    expect(buyerSubjectFor(ordinary)).not.toContain("[Canlı doğrulama]");
  });
});

describe("asciiFoldTr (wire strings for PayTR)", () => {
  it("folds every Turkish letter and circumflex to ASCII", () => {
    expect(asciiFoldTr("KDV dâhil")).toBe("KDV dahil");
    expect(asciiFoldTr("Madde 50 Hızlı Kontrol")).toBe("Madde 50 Hizli Kontrol");
    expect(asciiFoldTr("Şeyma Çağlar Öztürk İğdır")).toBe("Seyma Caglar Ozturk Igdir");
  });
  it("leaves ASCII untouched and never emits a non-printable byte", () => {
    expect(asciiFoldTr("Founder Diagnostic (KDV dahil)")).toBe("Founder Diagnostic (KDV dahil)");
    expect(asciiFoldTr("Zoë ✓ 日本")).toMatch(/^[\x20-\x7E]*$/);
  });
});

describe("repairMojibake (double-encoded names at ingest)", () => {
  it("repairs the exact form seen on test payment #2", () => {
    expect(repairMojibake("Barbaros Emre AlagÃ¶z")).toBe("Barbaros Emre Alagöz");
    // Latin-1 double encoding produced the way it happens rather than typed by
    // hand: several continuation bytes are invisible control characters.
    const latin1Mojibake = (s: string) =>
      Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join("");
    expect(repairMojibake(latin1Mojibake("Öztürk Çiğdem Işık"))).toBe("Öztürk Çiğdem Işık");
    // cp1252-style mojibake (chars above U+00FF) is out of scope and left alone.
    expect(repairMojibake("Ã‡aÄŸlar")).toBe("Ã‡aÄŸlar");
  });
  it("leaves correct Turkish and plain ASCII untouched", () => {
    expect(repairMojibake("Barbaros Emre Alagöz")).toBe("Barbaros Emre Alagöz");
    expect(repairMojibake("Diagnostic Probe")).toBe("Diagnostic Probe");
  });
  it("paytr-token applies it to the stored name, before the ASCII fold for PayTR", () => {
    // The repair happens in parseCheckoutInput (below); the handler folds the
    // repaired name for the wire and stores it as typed.
    expect(TOKEN_CODE).toContain("parseCheckoutInput(raw, Object.keys(PRICES))");
    expect(TOKEN_CODE).toContain("asciiFoldTr(name)");
    expect(TOKEN_CODE).toContain("customer_name: name,");
  });
});

describe("paytr-token input contract (parseCheckoutInput)", () => {
  const SKUS = ["quick-check", "founder-diagnostic", "live-check"];
  const good = (over: Record<string, unknown> = {}) => ({
    sku: "quick-check",
    email: "Buyer@Example.com",
    name: "Ayşe Yılmaz",
    lang: "tr",
    turnstileToken: "tok",
    ...over,
  });

  it("accepts a well-formed request and normalises it", () => {
    const r = parseCheckoutInput(good(), SKUS);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toEqual({
      sku: "quick-check",
      email: "Buyer@Example.com",
      name: "Ayşe Yılmaz",
      lang: "tr",
      verifyKey: "",
      turnstileToken: "tok",
    });
  });

  it("rejects unknown, empty or non-string skus without leaking the table", () => {
    for (const sku of ["", "  ", "QUICK-CHECK", "nope", 42, null, undefined, ["quick-check"]]) {
      const r = parseCheckoutInput(good({ sku }), SKUS);
      expect(r, String(sku)).toEqual({ ok: false, error: "unknown_sku" });
    }
    expect(parseCheckoutInput(good({ sku: " live-check " }), SKUS).ok).toBe(true);
  });

  it("validates and caps the e-mail", () => {
    for (const email of ["", "no-at", "a@b", "a b@c.co", 7, undefined]) {
      const r = parseCheckoutInput(good({ email }), SKUS);
      expect(r, String(email)).toEqual({ ok: false, error: "invalid_email" });
    }
    const long = parseCheckoutInput(good({ email: `${"a".repeat(120)}@example.com` }), SKUS);
    expect(long.ok).toBe(false); // cut at 100 chars, no longer a valid address
  });

  it("defaults, repairs and caps the buyer name", () => {
    const latin1 = Array.from(new TextEncoder().encode("Çiğdem Öztürk"), (b) => String.fromCharCode(b)).join("");
    const r1 = parseCheckoutInput(good({ name: latin1 }), SKUS);
    expect(r1.ok && r1.value.name).toBe("Çiğdem Öztürk");
    const r2 = parseCheckoutInput(good({ name: "   " }), SKUS);
    expect(r2.ok && r2.value.name).toBe(DEFAULT_BUYER_NAME);
    const r3 = parseCheckoutInput(good({ name: undefined }), SKUS);
    expect(r3.ok && r3.value.name).toBe(DEFAULT_BUYER_NAME);
    const r4 = parseCheckoutInput(good({ name: "x".repeat(100) }), SKUS);
    expect(r4.ok && r4.value.name.length).toBe(60);
  });

  it("lang is en only when asked, verifyKey is trimmed and capped, the Turnstile token passes through untyped", () => {
    const r = parseCheckoutInput(good({ lang: "fr", verifyKey: `  ${"k".repeat(300)}  `, turnstileToken: 5 }), SKUS);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.lang).toBe("tr");
    expect(r.value.verifyKey.length).toBe(256);
    expect(r.value.turnstileToken).toBe(5);
    const en = parseCheckoutInput(good({ lang: "en" }), SKUS);
    expect(en.ok && en.value.lang).toBe("en");
  });
});

describe("notify-purchase: e-mail wording and the buyer send path", () => {
  const record = {
    id: "00000000-0000-0000-0000-000000000001",
    paddle_transaction_id: "CYNQCTEST",
    product_sku: "quick-check",
    amount_minor: "588000",
    currency_code: "TRY",
    customer_email: "buyer@example.com",
    status: "completed",
  };

  it("uses the Turkish product name and the transaction-reference label, VAT-inclusive", () => {
    expect(subjectFor(record)).toContain("Madde 50 Hızlı Kontrol");
    expect(subjectFor(record)).not.toContain("Article 50");
    const body = bodyFor(record);
    expect(body).toContain("İşlem referansı: CYNQCTEST");
    expect(body).not.toContain("Paddle");
    expect(body).toContain("(KDV dâhil)");
    expect(buyerSubjectFor(record)).toContain("Siparişiniz alındı / Order received");
    expect(buyerBodyFor(record)).toContain("3 iş günü");
    expect(buyerBodyFor(record)).toContain("VAT included");
  });

  it("records the buyer outcome on the row, retries once, and never fails silently", () => {
    // The first test payment (5 Sep 2026) sent the Founder mail but not the
    // buyer mail, and the row could not say so. Pin the visibility contract.
    expect(MIGRATION).toContain("buyer_notification_status");
    expect(MIGRATION).toContain("buyer_notification_error");
    expect(NOTIFY_CODE).toContain("buyer_notification_status: status");
    expect(NOTIFY_CODE).toMatch(/markBuyerNotified\(record\.id, buyerError \? "failed" : "sent", buyerError\)/);
    expect(NOTIFY_CODE).toMatch(/markBuyerNotified\(record\.id, "skipped", "no_buyer_email"\)/);
    expect(NOTIFY_CODE).toMatch(/attempt <= 2/);
    expect(NOTIFY_CODE).toContain("notify_purchase_buyer_failed");
    expect(NOTIFY_CODE).toContain("purchase_buyer_confirmed");
    // The buyer send must not be able to fail the request before the outcome is recorded.
    const buyerBlock = NOTIFY_CODE.slice(NOTIFY_CODE.indexOf("const buyerEmail"));
    expect(buyerBlock.indexOf("markBuyerNotified(record.id, buyerError")).toBeLessThan(
      buyerBlock.lastIndexOf("return json(200"),
    );
  });
});

describe("merchant_oid", () => {
  it("is alphanumeric only and at most 64 characters, as PayTR requires", () => {
    for (const sku of ["quick-check", "founder-diagnostic", "unknown"]) {
      const oid = makeMerchantOid(sku);
      expect(oid).toMatch(/^[A-Za-z0-9]{1,64}$/);
    }
  });

  it("is unique across calls at the same timestamp", () => {
    const now = Date.now();
    const seen = new Set(Array.from({ length: 50 }, () => makeMerchantOid("quick-check", now)));
    expect(seen.size).toBe(50);
  });
});

describe("handler grep-guards", () => {
  it("paytr-token reads secrets from the environment and never hardcodes or logs them", () => {
    expect(TOKEN_CODE).toContain('Deno.env.get("PAYTR_MERCHANT_ID")');
    expect(TOKEN_CODE).toContain('Deno.env.get("PAYTR_MERCHANT_KEY")');
    expect(TOKEN_CODE).toContain('Deno.env.get("PAYTR_MERCHANT_SALT")');
    // No console line may interpolate a secret-bearing identifier.
    for (const line of TOKEN_CODE.split("\n")) {
      if (line.includes("console.")) {
        expect(line, `secret in log line: ${line.trim()}`).not.toMatch(
          /merchantKey|merchantSalt|paytrToken|merchantId/,
        );
      }
    }
  });

  it("paytr-token is single-payment only, in TL", () => {
    expect(TOKEN_CODE).toContain('no_installment: "1"');
    expect(TOKEN_CODE).toContain('max_installment: "0"');
    expect(TOKEN_CODE).toContain('currency: "TL"');
  });

  it("paytr-token defaults test_mode to TEST unless explicitly set to 0", () => {
    expect(TOKEN_CODE).toContain('rawTestMode === "0" ? "0" : "1"');
  });

  it("paytr-token prices come from the server-side table, not the request", () => {
    expect(TOKEN_CODE).toContain("PRICES[sku]");
    expect(TOKEN_CODE).not.toMatch(/raw\.(amount|price|payment_amount)/);
  });

  it("paytr-token charges the VAT-inclusive totals and says so in the basket", () => {
    // ₺4.900 + %20 KDV = ₺5.880 and ₺12.900 + %20 KDV = ₺15.480, in kuruş.
    expect(TOKEN_CODE).toContain("amountMinor: 588000");
    expect(TOKEN_CODE).toContain("amountMinor: 1548000");
    expect(TOKEN_CODE).not.toContain("amountMinor: 490000");
    expect(TOKEN_CODE).not.toContain("amountMinor: 1290000");
    expect(TOKEN_CODE).toMatch(/basketName: "Madde 50 Hizli Kontrol \(KDV dahil\)"/);
    expect(TOKEN_CODE).toMatch(/basketName: "Founder Diagnostic \(KDV dahil\)"/);
  });

  it("everything sent to PayTR is ASCII-only; the row keeps the buyer's Turkish name", () => {
    // PayTR rendered "KDV dâhil" as "KDV d?hil" on the hosted page (5 Sep 2026).
    const basketNames = [...TOKEN_CODE.matchAll(/basketName: "([^"]*)"/g)].map((m) => m[1]);
    expect(basketNames.length).toBe(3);
    for (const n of basketNames) expect(n, n).toMatch(/^[\x20-\x7E]+$/);
    expect(TOKEN_CODE).toContain("user_name: nameForPaytr");
    expect(TOKEN_CODE).toContain("customer_name: name,");
  });

  it("paytr-token calls consumeRateLimit with the full five-argument signature and fails closed", () => {
    // The helper throws when the rate-limit RPC is down; an uncaught throw
    // crashed the function with a bare 500 on 5 Sep 2026. Pin the call shape
    // and the catch. deno check (npm run typecheck:functions) guards the
    // types; this guards the intent.
    expect(TOKEN_CODE).toMatch(
      /consumeRateLimit\(supabase, "paytr-token:ip", rateLimitIp, 10, 3600\)/,
    );
    expect(TOKEN_CODE).not.toMatch(/limited\.allowed/);
    const rateBlock = TOKEN_CODE.slice(TOKEN_CODE.indexOf("consumeRateLimit"));
    expect(rateBlock).toContain("catch");
    expect(rateBlock).toContain("paytr_token_rate_limit_unavailable");
  });

  it("paytr-token requires a Turnstile token bound to paytr_checkout and limits per e-mail (M-2)", () => {
    expect(TOKEN_CODE).toContain('verifyTurnstile(parsed.value.turnstileToken, rateLimitIp, "paytr_checkout")');
    expect(TOKEN_CODE).toMatch(/if \(!turnstile\.ok\) return json\(req, 400, \{ error: "bot_verification_failed" \}\)/);
    expect(TOKEN_CODE).toMatch(/consumeRateLimit\(supabase, "paytr-token:email", email\.toLowerCase\(\), 5, 3600\)/);
    // Turnstile is checked before any rate-limit bucket is spent.
    expect(TOKEN_CODE.indexOf("verifyTurnstile(")).toBeLessThan(TOKEN_CODE.indexOf('"paytr-token:ip"'));
  });

  it("paytr-token inserts the pending row only after PayTR returned a token, and returns the token only after the insert", () => {
    const fetchAt = TOKEN_CODE.indexOf("fetch(GET_TOKEN_URL");
    const insertAt = TOKEN_CODE.indexOf('from("purchases").insert(');
    const returnAt = TOKEN_CODE.lastIndexOf("return json(req, 200");
    expect(fetchAt).toBeGreaterThan(-1);
    expect(fetchAt).toBeLessThan(insertAt);
    expect(insertAt).toBeLessThan(returnAt);
    // The stored amount is what the callback's amount check compares against.
    expect(TOKEN_CODE).toContain("amount_minor: amountStr");
  });

  it("paytr-token success and fail URLs are on cynify.io", () => {
    expect(TOKEN_CODE).toContain("https://cynify.io/purchase/success");
    expect(TOKEN_CODE).toContain("https://cynify.io/purchase/failed");
  });

  it("paytr-callback verifies the hash before touching storage", () => {
    const verifyAt = CALLBACK_CODE.indexOf("verifyPaytrCallback");
    const storageAt = CALLBACK_CODE.indexOf('supabase.rpc("paytr_record_callback"');
    expect(verifyAt).toBeGreaterThan(-1);
    expect(storageAt).toBeGreaterThan(-1);
    expect(verifyAt).toBeLessThan(storageAt);
  });

  it("paytr-callback answers a verified delivery with exactly OK and a bad hash without OK", () => {
    expect(CALLBACK_CODE).toContain('new Response("OK"');
    expect(CALLBACK_CODE).toContain("invalid_hash");
    // The rejection path returns via fail(), never via OK().
    expect(CALLBACK_CODE).toMatch(/return fail\(401, "invalid_hash"\)/);
  });

  it("paytr-callback keys the write on merchant_oid and never stores the hash", () => {
    expect(CALLBACK_CODE).toContain("p_merchant_oid: merchantOid");
    expect(ATOMIC_SQL).toContain("where paddle_transaction_id = p_merchant_oid");
    expect(CALLBACK_CODE).not.toMatch(/rawEvent\[\s*"hash"/);
    expect(CALLBACK_CODE).not.toContain('"hash",');
  });
});
