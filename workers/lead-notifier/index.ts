// Cloudflare Worker that turns an authenticated HTTP POST into one email.
//
// It exists because Cloudflare Email Routing receives and forwards mail but
// exposes no HTTP send API; originating a message from the zone requires the
// send_email binding, which is only available inside a Worker.
//
// Deliberately dumb: it formats nothing and knows nothing about leads. All it
// does is authenticate the caller and hand a subject and body to the binding,
// so the only thing that can leak from a compromise here is the ability to
// mail the Founder's own already-verified address.

import { EmailMessage } from "cloudflare:email";
import { createMimeMessage } from "mimetext";

interface Env {
  LEAD_MAILER: { send(message: EmailMessage): Promise<void> };
  LEAD_MAILER_SECRET: string;
  LEAD_FROM_ADDRESS: string;
  LEAD_TO_ADDRESS: string;
}

/** Constant-time compare; see the matching note in the notify-lead function. */
function secretMatches(presented: string | null, expected: string): boolean {
  if (!presented || presented.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= presented.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim().slice(0, 180);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("method_not_allowed", { status: 405 });
    }
    if (!env.LEAD_MAILER_SECRET) {
      return new Response("not_configured", { status: 503 });
    }
    if (!secretMatches(request.headers.get("x-mailer-secret"), env.LEAD_MAILER_SECRET)) {
      return new Response("unauthorized", { status: 401 });
    }

    let body: { subject?: unknown; text?: unknown; replyTo?: unknown };
    try {
      body = await request.json();
    } catch {
      return new Response("invalid_json", { status: 400 });
    }

    const subject = typeof body.subject === "string" ? singleLine(body.subject) : "New Cynify lead";
    const text = typeof body.text === "string" ? body.text.slice(0, 64 * 1024) : "";
    if (!text) return new Response("empty_body", { status: 400 });

    const message = createMimeMessage();
    message.setSender({ name: "Cynify leads", addr: env.LEAD_FROM_ADDRESS });
    message.setRecipient(env.LEAD_TO_ADDRESS);
    message.setSubject(subject);
    message.addMessage({ contentType: "text/plain", data: text });

    // Reply-To is set from the lead's own address so a reply reaches them
    // directly. It is a header, so it is validated rather than trusted: an
    // address containing CR/LF could otherwise inject a second header block.
    if (typeof body.replyTo === "string" && /^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(body.replyTo)) {
      message.setHeader("Reply-To", body.replyTo);
    }

    try {
      await env.LEAD_MAILER.send(
        new EmailMessage(env.LEAD_FROM_ADDRESS, env.LEAD_TO_ADDRESS, message.asRaw()),
      );
    } catch (error) {
      console.error("send_failed", error instanceof Error ? error.message : "unknown");
      return new Response("send_failed", { status: 502 });
    }

    return new Response("ok", { status: 200 });
  },
};
