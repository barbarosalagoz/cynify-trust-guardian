/**
 * Guards for the lead notification path.
 *
 * The property that matters most here is negative: a visitor's submission must
 * never be delayed, failed or lost by anything to do with notifying the
 * Founder. That was previously true only by ordering — the Resend call sat
 * after the insert and happened to swallow its own errors. It is now true
 * structurally, because demo-request does not notify at all, and these tests
 * assert the structure rather than the ordering.
 *
 * `format.ts` is plain TypeScript and imports cleanly. The two Deno
 * entrypoints use Deno globals and a cloudflare: specifier, so they are read as
 * text — the grep-guard style already used for site-chat's system prompt.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { bodyFor, isLeadInsert, subjectFor } from "../../supabase/functions/notify-lead/format";

const ROOT = resolve(__dirname, "../..");
const DEMO_REQUEST = readFileSync(resolve(ROOT, "supabase/functions/demo-request/index.ts"), "utf-8");
const NOTIFY_LEAD = readFileSync(resolve(ROOT, "supabase/functions/notify-lead/index.ts"), "utf-8");
const WORKER = readFileSync(resolve(ROOT, "workers/lead-notifier/index.ts"), "utf-8");

describe("a submission can never be delayed or failed by notification", () => {
  it("demo-request contains no notification call at all", () => {
    // Not "no Resend" -- no notification of any kind. A future reader adding an
    // await between the insert and the response is exactly what this stops.
    expect(DEMO_REQUEST).not.toMatch(/resend/i);
    expect(DEMO_REQUEST).not.toMatch(/notifyVia/);
    expect(DEMO_REQUEST).not.toMatch(/LEAD_MAILER|LEAD_WEBHOOK_SECRET/);
  });

  it("demo-request performs no write after the lead insert", () => {
    const afterInsert = DEMO_REQUEST.slice(DEMO_REQUEST.indexOf('.from("lead_submissions")'));
    // One occurrence only: the insert itself. A second would mean a status
    // update crept back into the request path.
    expect(afterInsert.match(/\.from\("lead_submissions"\)/g)).toHaveLength(1);
    expect(afterInsert).not.toMatch(/\.update\(/);
  });

  it("demo-request no longer reports a notification status to the browser", () => {
    expect(DEMO_REQUEST).not.toMatch(/notification: notification\.status/);
  });

  it("rows are inserted as pending, not stamped with an error for an absent service", () => {
    expect(DEMO_REQUEST).toMatch(/notification_status: "pending"/);
    expect(DEMO_REQUEST).not.toMatch(/email_infra_not_configured/);
  });
});

describe("spam is rejected before it can reach the table", () => {
  /**
   * The honeypot (`website`) and the dwell-time trap live in
   * validateAndNormalize, whose call site returns 400. This asserts that the
   * rejection still happens *before* the insert, which is what keeps spam out
   * of the leads table without needing a spam flag or a migration.
   */
  it("the honeypot check precedes the insert", () => {
    const honeypot = DEMO_REQUEST.indexOf('typeof raw.website === "string"');
    const dwell = DEMO_REQUEST.indexOf("dwellMs");
    const insert = DEMO_REQUEST.indexOf('.from("lead_submissions")');

    expect(honeypot).toBeGreaterThan(-1);
    expect(dwell).toBeGreaterThan(-1);
    expect(honeypot).toBeLessThan(insert);
    expect(dwell).toBeLessThan(insert);
  });

  it("a failed validation returns before reaching the insert", () => {
    const guard = DEMO_REQUEST.indexOf("const result = validateAndNormalize(raw);");
    const insert = DEMO_REQUEST.indexOf('.from("lead_submissions")');
    const between = DEMO_REQUEST.slice(guard, insert);
    expect(between).toMatch(/if \(!result\.payload\)/);
    expect(between).toMatch(/return json\(req, 400/);
  });
});

describe("notify-lead authenticates and degrades safely", () => {
  it("requires a shared secret, compared in constant time", () => {
    expect(NOTIFY_LEAD).toMatch(/LEAD_WEBHOOK_SECRET/);
    expect(NOTIFY_LEAD).toMatch(/x-lead-webhook-secret/);
    // A `!==` here would leak the secret's prefix by timing to an endpoint that
    // must be internet-reachable, since a database webhook cannot send a JWT.
    expect(NOTIFY_LEAD).toMatch(/function secretMatches/);
    expect(NOTIFY_LEAD).toMatch(/diff \|= expected\.charCodeAt\(i\) \^ presented\.charCodeAt\(i\)|diff \|= presented\.charCodeAt\(i\) \^ expected\.charCodeAt\(i\)/);
    expect(NOTIFY_LEAD).not.toMatch(/presented !== expected/);
  });

  it("is registered with verify_jwt disabled, since the webhook has no JWT", () => {
    const config = readFileSync(resolve(ROOT, "supabase/config.toml"), "utf-8");
    expect(config).toMatch(/\[functions\.notify-lead\]\s*\nverify_jwt = false/);
  });

  it("the worker refuses an unauthenticated caller and compares in constant time", () => {
    expect(WORKER).toMatch(/x-mailer-secret/);
    expect(WORKER).toMatch(/function secretMatches/);
    expect(WORKER).toMatch(/unauthorized/);
  });

  it("neither secret is committed in the worker config", () => {
    const config = readFileSync(resolve(ROOT, "workers/lead-notifier/wrangler.jsonc"), "utf-8");
    expect(config).not.toMatch(/LEAD_MAILER_SECRET"\s*:/);
    expect(config).toMatch(/wrangler secret put/);
  });
});

describe("email header safety", () => {
  it("collapses newlines in the subject so a header block cannot be injected", () => {
    const subject = subjectFor({ form_type: "contact", company: "Acme\r\nBcc: victim@example.com" });
    expect(subject).not.toMatch(/[\r\n]/);
    expect(subject).toContain("Acme Bcc: victim@example.com");
  });

  it("bounds the subject so a long field cannot become one", () => {
    expect(subjectFor({ form_type: "demo", company: "x".repeat(5000) }).length).toBeLessThanOrEqual(180);
  });

  it("collapses newlines in every header-style field of the body", () => {
    const body = bodyFor({ full_name: "A\r\nX: y", work_email: "a@b.co", subject: "S\r\nZ: q" });
    const headerBlock = body.slice(0, body.indexOf("Open in the workspace"));
    expect(headerBlock).toContain("Name: A X: y");
    expect(headerBlock).toContain("Subject: S Z: q");
  });

  it("keeps the visitor's message readable, line breaks and all", () => {
    // The message is body text, not a header, so it must NOT be collapsed.
    expect(bodyFor({ message: "line one\nline two" })).toContain("line one\nline two");
  });

  it("renders absent fields as a dash rather than undefined", () => {
    expect(bodyFor({ full_name: "A" })).toContain("Company: -");
    expect(bodyFor({ full_name: "A" })).not.toMatch(/undefined|null/);
  });

  it("validates Reply-To as an address before setting it as a header", () => {
    expect(WORKER).toMatch(/Reply-To/);
    expect(WORKER).toMatch(/test\(body\.replyTo\)/);
  });
});

describe("the webhook payload is checked before acting on it", () => {
  it("accepts only an INSERT on lead_submissions", () => {
    const record = { id: "1" };
    expect(isLeadInsert({ type: "INSERT", table: "lead_submissions", record })).toBe(true);
    expect(isLeadInsert({ type: "UPDATE", table: "lead_submissions", record })).toBe(false);
    expect(isLeadInsert({ type: "INSERT", table: "profiles", record })).toBe(false);
    expect(isLeadInsert({ type: "INSERT", table: "lead_submissions" })).toBe(false);
    expect(isLeadInsert(null)).toBe(false);
    expect(isLeadInsert("INSERT")).toBe(false);
  });

  it("acknowledges an ignorable payload rather than making the webhook retry it", () => {
    const branch = NOTIFY_LEAD.slice(NOTIFY_LEAD.indexOf("if (!isLeadInsert(payload))"));
    expect(branch.slice(0, 400)).toMatch(/status: 200/);
  });
});
