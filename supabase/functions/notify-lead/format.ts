/**
 * Lead notification formatting, kept separate from the Deno entrypoint so it
 * imports cleanly into vitest. `index.ts` uses Deno globals and is guarded as
 * text, the same split the site-chat function uses for its knowledge base.
 */

/** The columns of `lead_submissions` this notification reads. */
export interface LeadRecord {
  id?: string;
  created_at?: string | null;
  form_type?: string | null;
  full_name?: string | null;
  work_email?: string | null;
  company?: string | null;
  phone?: string | null;
  role?: string | null;
  organization_type?: string | null;
  user_count?: string | null;
  main_interest?: string | null;
  service_interest?: string | null;
  subject?: string | null;
  message?: string | null;
  source_lang?: string | null;
  source_url?: string | null;
  correlation_id?: string | null;
}

/**
 * Header injection guard. These values are visitor-supplied, and the subject
 * line in particular reaches an email header — a CR or LF in it could open a
 * second header block. Newlines are collapsed rather than stripped so the text
 * still reads as written.
 */
const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export const subjectFor = (record: LeadRecord): string => {
  const kind = record.form_type === "demo" ? "demo request" : "contact request";
  const who = singleLine(record.company || record.full_name || "unknown");
  // Bounded: a 4000-character `message` must never become the subject, and an
  // over-long subject is silently truncated by mail infrastructure anyway.
  return `New Cynify ${kind} — ${who}`.slice(0, 180);
};

export const bodyFor = (record: LeadRecord): string => {
  const rows: Array<[string, string | null | undefined]> = [
    ["Form", record.form_type],
    ["Name", record.full_name],
    ["Email", record.work_email],
    ["Company", record.company],
    ["Phone", record.phone],
    ["Role", record.role],
    ["Organization type", record.organization_type],
    ["User count", record.user_count],
    ["Main interest", record.main_interest],
    ["Service interest", record.service_interest],
    ["Subject", record.subject],
    ["Language", record.source_lang],
    ["Source", record.source_url],
    ["Received", record.created_at],
    ["Correlation ID", record.correlation_id],
  ];

  const header = rows
    .map(([label, value]) => `${label}: ${value ? singleLine(String(value)) : "-"}`)
    .join("\n");

  // The message keeps its own line breaks; it is body text, not a header.
  const message = record.message ? `\n\nMessage:\n${record.message}` : "";

  return `${header}${message}\n\nOpen in the workspace: /app/admin/leads\n`;
};

/**
 * Whether a webhook payload is one this function should act on.
 *
 * A database webhook can be pointed at the wrong table or fire on the wrong
 * operation by a misconfigured dashboard entry, and the failure would be
 * silent — an email about a row that is not a lead. Cheaper to assert here.
 */
export const isLeadInsert = (payload: unknown): payload is { type: string; table: string; record: LeadRecord } => {
  if (!payload || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  return (
    p.type === "INSERT" &&
    p.table === "lead_submissions" &&
    !!p.record &&
    typeof p.record === "object"
  );
};

/* ------------------------------------------------------------------------ *
 * Message assembly for direct SMTP.
 *
 * Kept here, beside the field formatting, so vitest can exercise the parts
 * that are easy to get wrong -- header encoding for Turkish text, and the
 * dot-stuffing that a naive DATA implementation silently omits.
 * ------------------------------------------------------------------------ */

const b64 = (value: string): string => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
};

/**
 * RFC 2047 encoding for header values that are not pure ASCII.
 *
 * Leads arrive with Turkish company names, and a raw "Ş" in a Subject header
 * is not legal 7-bit header text -- it arrives as mojibake, or the message is
 * rejected. ASCII values are left alone so the common case stays readable in
 * transit.
 */
export const encodeHeaderValue = (value: string): string =>
  // eslint-disable-next-line no-control-regex
  /^[\x20-\x7E]*$/.test(value) ? value : `=?UTF-8?B?${b64(value)}?=`;

/**
 * RFC 5321 transparency: a line consisting of a single "." terminates DATA, so
 * any body line that legitimately begins with "." must be doubled or the
 * message is truncated at that point. A visitor can put such a line in the
 * message field, so this is reachable input, not a theoretical case.
 */
export const dotStuff = (data: string): string =>
  data.split("\r\n").map((line) => (line.startsWith(".") ? `.${line}` : line)).join("\r\n");

export interface MessageParts {
  fromAddress: string;
  fromName: string;
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  date?: Date;
  messageId?: string;
}

/** A valid address for header use. Deliberately strict -- it gates a header. */
export const isEmailAddress = (value: string): boolean =>
  /^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(value);

/**
 * The message as it goes on the wire, CRLF throughout.
 *
 * The body is base64 with an explicit UTF-8 charset rather than sent raw: lead
 * messages are free text in Turkish, and 8-bit content over a transport that
 * only guarantees 7-bit is how accented characters turn into mojibake. Base64
 * also removes any possibility of a long line exceeding the 998-octet limit.
 */
export const buildMimeMessage = (parts: MessageParts): string => {
  const date = (parts.date ?? new Date()).toUTCString().replace(/GMT$/, "+0000");
  const domain = parts.fromAddress.split("@")[1] ?? "cynify.io";
  const messageId = parts.messageId ?? `${crypto.randomUUID()}@${domain}`;

  const headers = [
    `From: ${encodeHeaderValue(parts.fromName)} <${parts.fromAddress}>`,
    `To: ${parts.to}`,
    `Subject: ${encodeHeaderValue(parts.subject)}`,
    `Date: ${date}`,
    `Message-ID: <${messageId}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
  ];

  if (parts.replyTo && isEmailAddress(parts.replyTo)) {
    headers.push(`Reply-To: ${parts.replyTo}`);
  }

  // base64 wrapped at 76 columns, as the transfer encoding requires.
  const body = (b64(parts.text).match(/.{1,76}/g) ?? []).join("\r\n");

  return `${headers.join("\r\n")}\r\n\r\n${body}\r\n`;
};
