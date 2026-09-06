/**
 * Input validation for the public lead endpoint — pure TypeScript, no Deno
 * globals, so vitest imports it directly (Phase 2 C/D, 6 September 2026).
 *
 * Every field is trimmed, capped and typed here; the handler only ever sees a
 * NormalizedPayload. Free-text fields pass through repairMojibake: browser
 * autofill has delivered Latin-1-double-encoded Turkish names to this endpoint
 * the same way it did to the PayTR checkout.
 */
import { repairMojibake } from "../_shared/paytr.ts";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^[+0-9 ()\-.]{6,32}$/;

export const PHI_BLOCKLIST = [
  /\bdiagnos(is|ed)\b/i,
  /\bICD[- ]?10\b/i,
  /\bMRN\b/i,
  /\bpatient\s+(id|number|record|file)\b/i,
  /\bblood\s+(group|type|pressure)\b/i,
  /\bHIV\b/i,
  /\bbiopsy\b/i,
  /\bprescription\b/i,
];

export type FormType = "demo" | "contact";

export interface NormalizedPayload {
  formType: FormType;
  fullName: string;
  workEmail: string;
  company: string;
  phone: string | null;
  role: string | null;
  organizationType: string | null;
  userCount: string | null;
  mainInterest: string | null;
  serviceInterest: string | null;
  subject: string | null;
  message: string | null;
  consent: boolean;
  sourceLang: string | null;
  sourceUrl: string | null;
}

export const trimOrNull = (value: unknown, max = 500): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length ? trimmed : null;
};

/** Free text as a person typed it: trimmed, capped, mojibake repaired. */
const textOrNull = (value: unknown, max: number): string | null => {
  const t = trimOrNull(value, max);
  return t === null ? null : repairMojibake(t);
};

export function validateAndNormalize(raw: Record<string, unknown>): {
  payload?: NormalizedPayload;
  error?: string;
  field?: string;
} {
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return { error: "Submission rejected.", field: "website" };
  }

  const dwell = Number(raw.dwellMs ?? 0);
  if (Number.isFinite(dwell) && dwell > 0 && dwell < 1500) {
    return { error: "Submission rejected.", field: "dwellMs" };
  }

  const formType: FormType =
    raw.formType === "contact" || raw.subject || raw.serviceInterest
      ? "contact"
      : "demo";

  const fullName = textOrNull(raw.fullName, 120);
  if (!fullName || fullName.length < 2) {
    return { error: "Please enter your full name.", field: "fullName" };
  }

  const emailRaw = trimOrNull(raw.workEmail ?? raw.email, 254);
  if (!emailRaw || !EMAIL_RE.test(emailRaw)) {
    return { error: "Please enter a valid email address.", field: "workEmail" };
  }

  const company = textOrNull(raw.company ?? raw.organization, 200);
  if (!company) {
    return {
      error: "Please enter your company or organization.",
      field: "company",
    };
  }

  const phone = trimOrNull(raw.phone, 32);
  if (phone && !PHONE_RE.test(phone)) {
    return { error: "Please enter a valid phone number.", field: "phone" };
  }

  const message = textOrNull(raw.message, 4000);
  const subject = textOrNull(raw.subject, 200);
  const combined = `${subject ?? ""}\n${message ?? ""}`;

  if (PHI_BLOCKLIST.some((pattern) => pattern.test(combined))) {
    return {
      error:
        "Please do not include patient or medical details in this public form. We'll set up a secure channel after first contact.",
      field: "message",
    };
  }

  let sourceUrl = trimOrNull(raw.sourceUrl, 500);
  if (sourceUrl) {
    try {
      const parsed = new URL(sourceUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        sourceUrl = null;
      }
    } catch {
      sourceUrl = null;
    }
  }

  return {
    payload: {
      formType,
      fullName,
      workEmail: emailRaw.toLowerCase(),
      company,
      phone,
      role: textOrNull(raw.role, 120),
      organizationType: trimOrNull(raw.organizationType, 120),
      userCount: trimOrNull(raw.userCount, 60),
      mainInterest: trimOrNull(raw.mainInterest, 120),
      serviceInterest: trimOrNull(raw.serviceInterest, 120),
      subject,
      message,
      consent: raw.consent === true,
      sourceLang: trimOrNull(raw.sourceLang, 8),
      sourceUrl,
    },
  };
}
