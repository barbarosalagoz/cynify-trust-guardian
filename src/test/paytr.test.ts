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

import {
  asciiFoldTr,
  buildPaytrToken,
  makeMerchantOid,
  PAYTR_STATUS_RANK,
  repairMojibake,
  resolveNextStatus,
  verifyPaytrCallback,
} from "../../supabase/functions/_shared/paytr";
import { bodyFor, buyerBodyFor, buyerSubjectFor, subjectFor } from "../../supabase/functions/notify-purchase/format";

const ROOT = resolve(__dirname, "../..");
const TOKEN_FN = readFileSync(resolve(ROOT, "supabase/functions/paytr-token/index.ts"), "utf-8");
const CALLBACK_FN = readFileSync(resolve(ROOT, "supabase/functions/paytr-callback/index.ts"), "utf-8");
const NOTIFY_FN = readFileSync(resolve(ROOT, "supabase/functions/notify-purchase/index.ts"), "utf-8");
const MIGRATION = readFileSync(
  resolve(ROOT, "supabase/migrations/20260905230000_purchase_buyer_notification.sql"),
  "utf-8",
);
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const TOKEN_CODE = stripComments(TOKEN_FN);
const CALLBACK_CODE = stripComments(CALLBACK_FN);
const NOTIFY_CODE = stripComments(NOTIFY_FN);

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
    expect(TOKEN_CODE).toContain("repairMojibake(raw.name.trim())");
    expect(TOKEN_CODE.indexOf("repairMojibake(raw.name")).toBeLessThan(TOKEN_CODE.indexOf("asciiFoldTr(name)"));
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
    expect(basketNames.length).toBe(2);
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
      /consumeRateLimit\(supabase, "paytr-token:ip", userIp, 10, 3600\)/,
    );
    expect(TOKEN_CODE).not.toMatch(/limited\.allowed/);
    const rateBlock = TOKEN_CODE.slice(TOKEN_CODE.indexOf("consumeRateLimit"));
    expect(rateBlock).toContain("catch");
    expect(rateBlock).toContain("paytr_token_rate_limit_unavailable");
  });

  it("paytr-token success and fail URLs are on cynify.io", () => {
    expect(TOKEN_CODE).toContain("https://cynify.io/purchase/success");
    expect(TOKEN_CODE).toContain("https://cynify.io/purchase/failed");
  });

  it("paytr-callback verifies the hash before touching storage", () => {
    const verifyAt = CALLBACK_CODE.indexOf("verifyPaytrCallback");
    const storageAt = CALLBACK_CODE.indexOf('from("purchases")');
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

  it("paytr-callback stores the merchant_oid as the transaction key and never stores the hash", () => {
    expect(CALLBACK_CODE).toContain("paddle_transaction_id: merchantOid");
    expect(CALLBACK_CODE).not.toMatch(/rawEvent\[\s*"hash"/);
    expect(CALLBACK_CODE).not.toContain('"hash",');
  });
});
