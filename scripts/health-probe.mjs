#!/usr/bin/env node
/**
 * Production health probe (7 September 2026). Runs every 10 minutes from
 * GitHub Actions (.github/workflows/health-probe.yml) and on demand:
 *
 *   node scripts/health-probe.mjs
 *
 * Every check expects a KNOWN response from the live system, so a boot
 * crash, a lost secret or a broken deploy shows up as a wrong status rather
 * than as silence:
 *
 *   site           GET https://cynify.io/          -> 200 + HSTS + CSP
 *   www            GET https://www.cynify.io/       -> 301 to the apex
 *   demo-request   OPTIONS from the site origin     -> 204
 *   paytr-token    OPTIONS from the site origin     -> 204
 *   site-chat      OPTIONS from the site origin     -> 204
 *   paytr-callback unsigned POST                    -> 401 invalid_hash
 *   notify-purchase POST without the secret header  -> 401
 *
 * With SUPABASE_SECRET_KEY set (repo secret; never printed), the data
 * checks run through PostgREST:
 *
 *   purchases still 'pending' 45 minutes after creation (last 24 h)   -> none
 *   purchases with a failed founder or buyer notification (last 7 d)  -> none
 *   lead_submissions with a failed notification (last 7 d)            -> none
 *
 * Exit 0 when everything passes; exit 1 with one line per failure otherwise.
 * Nothing here writes anywhere.
 */
const SITE = "https://cynify.io";
const FUNCTIONS = "https://iapbtqceoubkigcurkdk.supabase.co/functions/v1";
const REST = "https://iapbtqceoubkigcurkdk.supabase.co/rest/v1";
const TIMEOUT_MS = 20_000;
const failures = [];
const passes = [];

const get = async (url, init = {}) => {
  const res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
  const text = await res.text().catch(() => "");
  return { status: res.status, headers: res.headers, text };
};

const check = async (name, fn) => {
  try {
    const detail = await fn();
    passes.push(`${name}: ${detail}`);
  } catch (e) {
    failures.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
  }
};

const expectStatus = (r, want, what) => {
  if (r.status !== want) throw new Error(`${what} answered ${r.status}, want ${want}`);
};

await check("site", async () => {
  const r = await get(`${SITE}/`);
  expectStatus(r, 200, "GET /");
  if (!r.headers.get("strict-transport-security")) throw new Error("no HSTS header");
  const csp = r.headers.get("content-security-policy") ?? "";
  if (!/script-src 'self' https:\/\/challenges\.cloudflare\.com/.test(csp)) throw new Error("CSP script-src not as deployed");
  return "200, HSTS and CSP present";
});

// www -> apex needs a Cloudflare Redirect Rule (Pages _redirects cannot match
// a hostname). Until that rule exists this check is advisory (WARN, not
// FAIL); set STRICT_WWW=1 in the workflow once the rule is live.
const warnings = [];
await check("www", async () => {
  const r = await get("https://www.cynify.io/pricing");
  const loc = r.headers.get("location") ?? "";
  if (r.status === 301 && loc === `${SITE}/pricing`) return "301 to the apex";
  const msg = `www answered ${r.status} ${loc || "(no location)"}, want 301 ${SITE}/pricing`;
  if (process.env.STRICT_WWW === "1") throw new Error(msg);
  warnings.push(`www: ${msg} (advisory until the Redirect Rule exists)`);
  return "checked (advisory)";
});

for (const fn of ["demo-request", "paytr-token", "site-chat"]) {
  await check(fn, async () => {
    const r = await get(`${FUNCTIONS}/${fn}`, {
      method: "OPTIONS",
      headers: { Origin: SITE, "Access-Control-Request-Method": "POST" },
    });
    expectStatus(r, 204, "OPTIONS from the site origin");
    if (r.headers.get("access-control-allow-origin") !== SITE) throw new Error("ALLOWED_ORIGINS does not echo the site origin");
    return "204, origin allowed";
  });
}

await check("paytr-callback", async () => {
  const r = await get(`${FUNCTIONS}/paytr-callback`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "merchant_oid=PROBE&status=success&total_amount=1&hash=AAAA",
  });
  expectStatus(r, 401, "unsigned POST");
  if (!r.text.includes("invalid_hash")) throw new Error(`body '${r.text.slice(0, 40)}', want invalid_hash`);
  return "401 invalid_hash";
});

await check("notify-purchase", async () => {
  const r = await get(`${FUNCTIONS}/notify-purchase`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  expectStatus(r, 401, "POST without the secret header");
  return "401 unauthorized";
});

const key = process.env.SUPABASE_SECRET_KEY;
if (key) {
  const rest = async (path) => {
    const r = await get(`${REST}/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    expectStatus(r, 200, `PostgREST ${path.split("?")[0]}`);
    return JSON.parse(r.text);
  };
  const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();

  await check("purchases stuck pending", async () => {
    const rows = await rest(
      `purchases?select=paddle_transaction_id,created_at&status=eq.pending&created_at=lt.${iso(45 * 60_000)}&created_at=gt.${iso(24 * 3_600_000)}`,
    );
    if (rows.length) throw new Error(`${rows.length} row(s) pending > 45 min: ${rows.map((r) => r.paddle_transaction_id).join(", ")}`);
    return "none in the last 24 h";
  });

  await check("purchase notifications", async () => {
    const rows = await rest(
      `purchases?select=paddle_transaction_id,notification_status,buyer_notification_status&or=(notification_status.eq.failed,buyer_notification_status.eq.failed)&created_at=gt.${iso(7 * 24 * 3_600_000)}`,
    );
    if (rows.length) throw new Error(`${rows.length} failed notification(s): ${rows.map((r) => r.paddle_transaction_id).join(", ")}`);
    return "no failed founder or buyer e-mail in 7 days";
  });

  await check("lead notifications", async () => {
    const rows = await rest(`lead_submissions?select=id&notification_status=eq.failed&created_at=gt.${iso(7 * 24 * 3_600_000)}`);
    if (rows.length) throw new Error(`${rows.length} failed lead notification(s)`);
    return "no failed lead e-mail in 7 days";
  });
} else {
  passes.push("data checks: skipped (SUPABASE_SECRET_KEY not set)");
}

for (const p of passes) console.log(`PASS ${p}`);
for (const w of warnings) console.log(`WARN ${w}`);
for (const f of failures) console.log(`FAIL ${f}`);
console.log(`health-probe: ${failures.length === 0 ? "OK" : "FAILING"} (${passes.length} pass, ${failures.length} fail) at ${new Date().toISOString()}`);
process.exit(failures.length === 0 ? 0 : 1);
