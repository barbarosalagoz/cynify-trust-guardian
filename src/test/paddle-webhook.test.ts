/**
 * Guards for the Paddle webhook.
 *
 * The signature check is the whole security boundary of this endpoint: it is
 * publicly reachable, unauthenticated by design (Paddle cannot present a
 * Supabase JWT), and it writes rows that represent money. Everything below
 * tests the ways that boundary can be wrong, not the ways it can be right.
 *
 * signature.ts is plain TypeScript and imports cleanly. index.ts uses Deno
 * globals and an esm.sh specifier, so it is read as text and asserted against
 * with the grep-guard style already used for the lead notification path.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { verifyPaddleSignature } from "../../supabase/functions/paddle-webhook/signature";

const ROOT = resolve(__dirname, "../..");
const INDEX = readFileSync(resolve(ROOT, "supabase/functions/paddle-webhook/index.ts"), "utf-8");

/**
 * Comments stripped. These guards are about what the code does, and the
 * docblock in index.ts naturally *describes* the very calls being guarded
 * against — matching that prose would make the assertions vacuous.
 */
const CODE = INDEX.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const SECRET = "ntfset_test_secret";
const BODY = '{"event_type":"transaction.completed","data":{"id":"txn_123"}}';

async function sign(body: string, ts: number, secret = SECRET): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${ts}:${body}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `ts=${ts};h1=${hex}`;
}

describe("a valid signature is accepted", () => {
  it("accepts a correctly signed body", async () => {
    const now = 1_700_000_000;
    const header = await sign(BODY, now);
    expect(await verifyPaddleSignature(BODY, header, SECRET, now)).toEqual({ ok: true });
  });

  it("accepts within the replay window", async () => {
    const now = 1_700_000_000;
    const header = await sign(BODY, now - 120);
    expect((await verifyPaddleSignature(BODY, header, SECRET, now)).ok).toBe(true);
  });
});

describe("a tampered delivery is rejected", () => {
  it("rejects a body altered after signing", async () => {
    // The attack this endpoint exists to stop: same signature, changed amount.
    const now = 1_700_000_000;
    const header = await sign(BODY, now);
    const tampered = BODY.replace("txn_123", "txn_999");
    const r = await verifyPaddleSignature(tampered, header, SECRET, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("signature_mismatch");
  });

  it("rejects a signature made with a different secret", async () => {
    const now = 1_700_000_000;
    const header = await sign(BODY, now, "wrong_secret");
    const r = await verifyPaddleSignature(BODY, header, SECRET, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("signature_mismatch");
  });

  it("rejects a flipped bit in the signature", async () => {
    const now = 1_700_000_000;
    const header = await sign(BODY, now);
    const flipped = header.replace(/h1=(.)/, (_m, c) => `h1=${c === "a" ? "b" : "a"}`);
    expect((await verifyPaddleSignature(BODY, flipped, SECRET, now)).ok).toBe(false);
  });
});

describe("a replayed delivery is rejected", () => {
  it("rejects a signature older than the window", async () => {
    // Without a window, a captured delivery stays valid forever: the signature
    // over an unchanged body never stops being correct.
    const now = 1_700_000_000;
    const header = await sign(BODY, now - 3600);
    const r = await verifyPaddleSignature(BODY, header, SECRET, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("timestamp_out_of_window");
  });

  it("rejects a timestamp far in the future", async () => {
    const now = 1_700_000_000;
    const header = await sign(BODY, now + 3600);
    expect((await verifyPaddleSignature(BODY, header, SECRET, now)).ok).toBe(false);
  });
});

describe("malformed input is rejected rather than crashing", () => {
  const now = 1_700_000_000;
  it.each([
    ["missing header", null, "missing_signature_header"],
    ["empty header", "", "missing_signature_header"],
    ["no h1", "ts=1700000000", "malformed_signature_header"],
    ["no ts", "h1=abcdef", "malformed_signature_header"],
    ["non-numeric ts", "ts=abc;h1=abcdef", "malformed_timestamp"],
  ])("%s", async (_label, header, reason) => {
    const r = await verifyPaddleSignature(BODY, header as string | null, SECRET, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe(reason);
  });

  it("rejects a non-hex signature value", async () => {
    const r = await verifyPaddleSignature(BODY, `ts=${now};h1=zzzz`, SECRET, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("malformed_signature_value");
  });

  it("rejects an odd-length hex value", async () => {
    const r = await verifyPaddleSignature(BODY, `ts=${now};h1=abc`, SECRET, now);
    expect(r.ok).toBe(false);
  });

  it("refuses to verify when no secret is configured", async () => {
    // Never silently accept because configuration is missing.
    const header = await sign(BODY, now);
    const r = await verifyPaddleSignature(BODY, header, "", now);
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("secret_not_configured");
  });
});

describe("the handler's contract is structural, not incidental", () => {
  it("reads the raw body and verifies before parsing", () => {
    // Anchor on the call site, not the import -- the import naturally sits
    // above everything and would make this assertion vacuous.
    const rawAt = CODE.indexOf("await req.text()");
    const verifyAt = CODE.indexOf("await verifyPaddleSignature(");
    const parseAt = CODE.indexOf("JSON.parse(rawBody)");
    expect(rawAt).toBeGreaterThan(-1);
    expect(verifyAt).toBeGreaterThan(-1);
    expect(parseAt).toBeGreaterThan(-1);
    expect(verifyAt).toBeGreaterThan(rawAt);
    expect(parseAt).toBeGreaterThan(verifyAt);
  });

  it("never parses the request body before verification", () => {
    // Any JSON.parse of a request-derived value above the verify call would
    // mean untrusted input reached a parser first.
    const verifyAt = CODE.indexOf("await verifyPaddleSignature(");
    expect(verifyAt).toBeGreaterThan(-1);
    expect(CODE.slice(0, verifyAt)).not.toMatch(/JSON\.parse/);
    expect(CODE).not.toMatch(/await req\.json\(\)/);
  });

  it("rejects a bad signature with a non-2xx", () => {
    // A 2xx would tell Paddle the delivery succeeded and stop its retries.
    expect(CODE).toMatch(/invalid_signature/);
    expect(CODE).toMatch(/status = check\.reason === "secret_not_configured" \? 503 : 401/);
  });

  it("upserts on the transaction id so a retry cannot duplicate", () => {
    expect(CODE).toMatch(/onConflict: "paddle_transaction_id"/);
  });

  it("guards against a stale event regressing the status", () => {
    expect(CODE).toMatch(/STATUS_RANK/);
    expect(CODE).toMatch(/nextRank >= currentRank/);
  });

  it("acknowledges unhandled event types instead of retrying forever", () => {
    expect(CODE).toMatch(/ignored: eventType/);
  });

  it("has no subscription or customer-portal handling", () => {
    // This business sells two one-time products and has neither.
    expect(CODE).not.toMatch(/subscription\./);
    expect(CODE).not.toMatch(/customer_portal/);
  });

  it("returns a retryable non-2xx when our own storage fails", () => {
    expect(CODE).toMatch(/return json\(500, \{ error: "not_recorded" \}\)/);
  });
});
