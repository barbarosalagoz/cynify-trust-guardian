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

import {
  bodyFor,
  buildMimeMessage,
  dotStuff,
  encodeHeaderValue,
  isEmailAddress,
  isLeadInsert,
  subjectFor,
} from "../../supabase/functions/notify-lead/format";

const ROOT = resolve(__dirname, "../..");
const DEMO_REQUEST = readFileSync(resolve(ROOT, "supabase/functions/demo-request/index.ts"), "utf-8");
const NOTIFY_LEAD = readFileSync(resolve(ROOT, "supabase/functions/notify-lead/index.ts"), "utf-8");
const SMTP = readFileSync(resolve(ROOT, "supabase/functions/notify-lead/smtp.ts"), "utf-8");

describe("a submission can never be delayed or failed by notification", () => {
  it("demo-request contains no notification call at all", () => {
    // Not "no Resend" -- no notification of any kind. A future reader adding an
    // await between the insert and the response is exactly what this stops.
    expect(DEMO_REQUEST).not.toMatch(/resend/i);
    expect(DEMO_REQUEST).not.toMatch(/notifyVia/);
    expect(DEMO_REQUEST).not.toMatch(/LEAD_SMTP|LEAD_WEBHOOK_SECRET/);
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
    // Validation moved to demo-request/validate.ts on 6 Sep 2026 (Phase 2 C);
    // the handler must call it before the insert, and the module must still
    // carry both the honeypot and the dwell-time check.
    const VALIDATE = readFileSync(resolve(ROOT, "supabase/functions/demo-request/validate.ts"), "utf-8");
    expect(VALIDATE.indexOf('typeof raw.website === "string"')).toBeGreaterThan(-1);
    expect(VALIDATE.indexOf("dwellMs")).toBeGreaterThan(-1);
    const validate = DEMO_REQUEST.indexOf("validateAndNormalize(raw)");
    const insert = DEMO_REQUEST.indexOf('.from("lead_submissions")');
    expect(validate).toBeGreaterThan(-1);
    expect(validate).toBeLessThan(insert);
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

  it("reports why a send failed, not merely that it did", () => {
    // A blocked outbound socket and a rejected password are both "it did not
    // send" to a caller, and they need entirely different fixes.
    expect(NOTIFY_LEAD).toMatch(/smtp_\$\{error\.stage\}_\$\{error\.reply\.code\}/);
    expect(NOTIFY_LEAD).toMatch(/error\.message\.slice/);
  });

  it("credentials are read from the environment, never from a committed file", () => {
    expect(NOTIFY_LEAD).toMatch(/Deno\.env\.get\("LEAD_SMTP_PASSWORD"\)/);
    const tracked = readFileSync(resolve(ROOT, "supabase/.env.functions.example"), "utf-8");
    expect(tracked).not.toMatch(/LEAD_SMTP_PASSWORD=[^\s]/);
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

  it("sets Reply-To only for a valid address", () => {
    const withReply = buildMimeMessage({
      fromAddress: "hello@cynify.io", fromName: "Cynify Leads", to: "x@gmail.com",
      subject: "s", text: "t", replyTo: "lead@example.com",
    });
    expect(withReply).toContain("Reply-To: lead@example.com");

    const injected = buildMimeMessage({
      fromAddress: "hello@cynify.io", fromName: "Cynify Leads", to: "x@gmail.com",
      subject: "s", text: "t", replyTo: "a@b.co\r\nBcc: victim@example.com",
    });
    expect(injected).not.toMatch(/Bcc:/);
    expect(injected).not.toMatch(/Reply-To:/);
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

describe("SMTP wire correctness", () => {
  /**
   * The parts of an SMTP conversation that fail quietly rather than loudly:
   * a body truncated at a line that starts with a dot, and Turkish characters
   * arriving as mojibake because a header was sent as raw 8-bit.
   */
  it("dot-stuffs a line that would otherwise terminate DATA", () => {
    // A visitor can type this into the message field.
    expect(dotStuff("hello\r\n.\r\nworld")).toBe("hello\r\n..\r\nworld");
    expect(dotStuff(".leading")).toBe("..leading");
    expect(dotStuff("no dots here")).toBe("no dots here");
  });

  it("encodes a non-ASCII header and leaves ASCII alone", () => {
    expect(encodeHeaderValue("Acme Ltd")).toBe("Acme Ltd");
    const encoded = encodeHeaderValue("Şirket Yönetişim A.Ş.");
    expect(encoded).toMatch(/^=\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=$/);
    // Round-trips back to the original.
    expect(
      new TextDecoder().decode(
        Uint8Array.from(atob(encoded.slice(10, -2)), (c) => c.charCodeAt(0)),
      ),
    ).toBe("Şirket Yönetişim A.Ş.");
  });

  it("carries a Turkish subject through the built message intact", () => {
    const message = buildMimeMessage({
      fromAddress: "hello@cynify.io", fromName: "Cynify Leads", to: "x@gmail.com",
      subject: subjectFor({ form_type: "contact", company: "Yönetişim Ş." }), text: "body",
    });
    expect(message).toMatch(/Subject: =\?UTF-8\?B\?/);
  });

  it("uses CRLF line endings throughout, as the wire format requires", () => {
    const message = buildMimeMessage({
      fromAddress: "a@b.co", fromName: "N", to: "c@d.co", subject: "s", text: "one\ntwo",
    });
    expect(message.replace(/\r\n/g, "")).not.toMatch(/\n/);
  });

  it("base64-encodes the body so 8-bit Turkish text survives transport", () => {
    const message = buildMimeMessage({
      fromAddress: "a@b.co", fromName: "N", to: "c@d.co", subject: "s",
      text: "Merhaba, yapay zekâ yönetişimi hakkında bilgi almak istiyorum.",
    });
    expect(message).toContain("Content-Transfer-Encoding: base64");
    expect(message).toContain("charset=utf-8");
    const body = message.split("\r\n\r\n")[1].replace(/\r\n/g, "");
    expect(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))))
      .toContain("yapay zekâ yönetişimi");
  });

  it("wraps base64 at 76 columns", () => {
    const message = buildMimeMessage({
      fromAddress: "a@b.co", fromName: "N", to: "c@d.co", subject: "s", text: "x".repeat(500),
    });
    for (const line of message.split("\r\n\r\n")[1].split("\r\n")) {
      expect(line.length).toBeLessThanOrEqual(76);
    }
  });

  it("rejects addresses that are not addresses", () => {
    expect(isEmailAddress("a@b.co")).toBe(true);
    expect(isEmailAddress("a@b.co\r\nBcc: x@y.z")).toBe(false);
    expect(isEmailAddress("not-an-address")).toBe(false);
    expect(isEmailAddress("")).toBe(false);
  });

  it("reads a multi-line reply to its final line, not the first", () => {
    // EHLO returns a capability list; stopping at the first newline leaves the
    // rest in the buffer and every later read is one reply out of step.
    expect(SMTP).toMatch(/\^\\d\{3\} /);
    expect(SMTP).toMatch(/continuation lines carry a hyphen/i);
  });

  it("authenticates only after the TLS upgrade", () => {
    const starttls = SMTP.indexOf("STARTTLS");
    const startTlsCall = SMTP.indexOf("Deno.startTls");
    const auth = SMTP.indexOf('"AUTH LOGIN"');
    expect(starttls).toBeGreaterThan(-1);
    expect(startTlsCall).toBeGreaterThan(starttls);
    // The password must never cross the wire before the handshake.
    expect(auth).toBeGreaterThan(startTlsCall);
  });

  it("returns the provider's own acceptance line as external evidence", () => {
    expect(SMTP).toMatch(/return accepted/);
    expect(NOTIFY_LEAD).toMatch(/smtp="\$\{accepted\.text\}"/);
  });
});
