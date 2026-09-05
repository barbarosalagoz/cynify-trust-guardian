/**
 * PayTR iFrame API helpers — pure TypeScript, no Deno globals, so the same
 * code runs in the edge functions and imports cleanly into vitest.
 *
 * Two hashes, per PayTR's iFrame API docs (dev.paytr.com, read 5 Sep 2026):
 *
 *  get-token (step 1):
 *    hash_str  = merchant_id + user_ip + merchant_oid + email + payment_amount
 *              + user_basket + no_installment + max_installment + currency + test_mode
 *    paytr_token = base64( HMAC-SHA256( key = merchant_key, data = hash_str + merchant_salt ) )
 *
 *  callback (step 2):
 *    hash = base64( HMAC-SHA256( key = merchant_key,
 *                                data = merchant_oid + merchant_salt + status + total_amount ) )
 *
 * Secrets are parameters here and environment reads stay in the function
 * handlers — nothing in this module logs, stores or defaults a credential.
 */

export interface PaytrTokenFields {
  merchant_id: string;
  user_ip: string;
  merchant_oid: string;
  email: string;
  /** Amount in minor units (kuruş), already multiplied by 100, as a string. */
  payment_amount: string;
  /** Base64-encoded JSON basket, exactly as sent to PayTR. */
  user_basket: string;
  no_installment: string;
  max_installment: string;
  currency: string;
  test_mode: string;
}

async function hmacSha256Base64(key: string, data: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
  let binary = "";
  for (const byte of new Uint8Array(mac)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Step-1 token: the paytr_token field of the get-token request. */
export async function buildPaytrToken(
  fields: PaytrTokenFields,
  merchantKey: string,
  merchantSalt: string,
): Promise<string> {
  const hashStr =
    fields.merchant_id +
    fields.user_ip +
    fields.merchant_oid +
    fields.email +
    fields.payment_amount +
    fields.user_basket +
    fields.no_installment +
    fields.max_installment +
    fields.currency +
    fields.test_mode;
  return await hmacSha256Base64(merchantKey, hashStr + merchantSalt);
}

/** Constant-time-ish comparison; length leak is fine, content leak is not. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Step-2 verification of the hash PayTR posts to the callback. */
export async function verifyPaytrCallback(
  fields: { merchant_oid: string; status: string; total_amount: string; hash: string },
  merchantKey: string,
  merchantSalt: string,
): Promise<boolean> {
  if (!fields.merchant_oid || !fields.status || !fields.total_amount || !fields.hash) return false;
  const expected = await hmacSha256Base64(
    merchantKey,
    fields.merchant_oid + merchantSalt + fields.status + fields.total_amount,
  );
  return timingSafeEqual(expected, fields.hash);
}

/**
 * Strings sent to PayTR (basket names, user_name, user_address) are treated
 * as Latin-1 on their side: "KDV dâhil" rendered as "KDV d?hil" on the hosted
 * page. Fold Turkish letters to ASCII for the wire only — e-mails and the
 * site keep proper Turkish.
 */
const TR_ASCII: Record<string, string> = {
  â: "a", Â: "A", î: "i", Î: "I", û: "u", Û: "U",
  ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I",
  ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U",
};

/**
 * Repairs UTF-8 text that was decoded as Latin-1 once and re-encoded
 * ("Alagöz" arriving as "AlagÃ¶z" — seen on test payment #2's customer_name,
 * most likely browser autofill data). Only touches strings that carry the
 * telltale "Ã"/"Ä"/"Å" lead bytes AND round-trip cleanly; anything else is
 * returned untouched.
 */
export function repairMojibake(value: string): string {
  // A UTF-8 lead byte 0xC3-0xC5 read as Latin-1, followed by a continuation
  // byte 0x80-0xBF read the same way - escapes, because the second range
  // is invisible control characters.
  if (!/[Ã-Å][-¿]/.test(value)) return value;
  try {
    const bytes = Uint8Array.from(Array.from(value).map((ch) => ch.charCodeAt(0)));
    if (bytes.some((b) => b > 0xff)) return value;
    const repaired = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return repaired;
  } catch {
    return value;
  }
}

export function asciiFoldTr(value: string): string {
  return Array.from(value)
    .map((ch) => TR_ASCII[ch] ?? ch)
    .join("")
    // Anything still outside printable ASCII becomes a plain space.
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * merchant_oid must be alphanumeric only (PayTR: "En fazla 64 karakter, Alfa
 * numerik") and unique per transaction. Prefix identifies the product family
 * so the id is readable in the purchases table and in PayTR's panel.
 */
const OID_PREFIX: Record<string, string> = {
  "quick-check": "CYNQC",
  "founder-diagnostic": "CYNFD",
};

export function makeMerchantOid(sku: string, now: number = Date.now()): string {
  const prefix = OID_PREFIX[sku] ?? "CYNXX";
  const time = now.toString(36).toUpperCase();
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map((b) => (b % 36).toString(36))
    .join("")
    .toUpperCase();
  const oid = `${prefix}${time}${rand}`;
  if (!/^[A-Za-z0-9]{1,64}$/.test(oid)) throw new Error("merchant_oid_not_alphanumeric");
  return oid;
}

/**
 * Idempotent status resolution for callback deliveries.
 *
 * PayTR retries until it receives "OK", so the same merchant_oid can be
 * notified more than once; its docs say to honour only the first delivery.
 * Ranked exactly like the Paddle webhook: a lower rank never overwrites a
 * higher one, so a duplicate or late "failed" cannot regress a completed
 * order, and a duplicate "success" is a no-op.
 */
export const PAYTR_STATUS_RANK: Record<string, number> = {
  pending: 0,
  payment_failed: 1,
  completed: 2,
  canceled: 3,
  refunded: 4,
};

export function resolveNextStatus(
  existingStatus: string | null,
  callbackStatus: string,
): { status: string; changed: boolean } {
  const next = callbackStatus === "success" ? "completed" : "payment_failed";
  if (existingStatus === null) return { status: next, changed: true };
  const currentRank = PAYTR_STATUS_RANK[existingStatus] ?? 0;
  const nextRank = PAYTR_STATUS_RANK[next] ?? 0;
  if (nextRank > currentRank) return { status: next, changed: true };
  return { status: existingStatus, changed: false };
}
