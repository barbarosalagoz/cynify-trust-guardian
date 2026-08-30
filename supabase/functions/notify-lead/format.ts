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
