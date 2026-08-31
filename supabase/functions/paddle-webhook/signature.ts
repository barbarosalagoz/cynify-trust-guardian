/**
 * Paddle webhook signature verification.
 *
 * Paddle signs the RAW request body. The header looks like:
 *
 *   Paddle-Signature: ts=1700000000;h1=<hex hmac-sha256>
 *
 * and the signed payload is `${ts}:${rawBody}` keyed with the notification
 * destination's secret. Two rules follow, and both matter:
 *
 *  1. Verify BEFORE parsing. `await req.text()` once, verify that exact string,
 *     and only then JSON.parse it. Re-serialising parsed JSON produces a
 *     different byte sequence and the signature will never match; worse, it
 *     means untrusted input has already been through a parser before anything
 *     established it was ours.
 *
 *  2. Compare in constant time. A byte-by-byte early return leaks the correct
 *     prefix to anyone willing to time the responses.
 */

export interface SignatureCheck {
  ok: boolean;
  reason?: string;
}

const MAX_AGE_SECONDS = 5 * 60;

function parseHeader(header: string): { ts: string | null; h1: string | null } {
  let ts: string | null = null;
  let h1: string | null = null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key === "ts") ts = value;
    else if (key === "h1") h1 = value;
  }
  return { ts, h1 };
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || /[^0-9a-fA-F]/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

/** Length-independent, value-constant comparison. */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<SignatureCheck> {
  if (!secret) return { ok: false, reason: "secret_not_configured" };
  if (!signatureHeader) return { ok: false, reason: "missing_signature_header" };

  const { ts, h1 } = parseHeader(signatureHeader);
  if (!ts || !h1) return { ok: false, reason: "malformed_signature_header" };

  const tsNumber = Number(ts);
  if (!Number.isFinite(tsNumber)) return { ok: false, reason: "malformed_timestamp" };

  // Replay window. A captured-and-replayed delivery stays valid forever without
  // this, because the signature over an unchanged body remains correct.
  if (Math.abs(nowSeconds - tsNumber) > MAX_AGE_SECONDS) {
    return { ok: false, reason: "timestamp_out_of_window" };
  }

  const expected = hexToBytes(h1);
  if (!expected) return { ok: false, reason: "malformed_signature_value" };

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${ts}:${rawBody}`)),
  );

  if (!timingSafeEqual(mac, expected)) return { ok: false, reason: "signature_mismatch" };
  return { ok: true };
}
