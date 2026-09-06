/**
 * Input validation of the public lead endpoint (Phase 2 C/D, 6 September
 * 2026). validate.ts is pure TypeScript, so the rules are tested directly
 * rather than grep-guarded.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { validateAndNormalize } from "../../supabase/functions/demo-request/validate";

const good = (over: Record<string, unknown> = {}) => ({
  formType: "contact",
  fullName: "Ayşe Yılmaz",
  workEmail: "Ayse@Example.com",
  company: "Örnek A.Ş.",
  subject: "Question",
  message: "Hello",
  consent: true,
  dwellMs: 5000,
  sourceLang: "tr",
  sourceUrl: "https://cynify.io/contact",
  ...over,
});

const latin1Mojibake = (s: string) =>
  Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join("");

describe("demo-request validation", () => {
  it("accepts a well-formed contact submission and normalises it", () => {
    const r = validateAndNormalize(good());
    expect(r.error).toBeUndefined();
    expect(r.payload).toMatchObject({
      formType: "contact",
      fullName: "Ayşe Yılmaz",
      workEmail: "ayse@example.com",
      company: "Örnek A.Ş.",
      consent: true,
      sourceLang: "tr",
      sourceUrl: "https://cynify.io/contact",
    });
  });

  it("rejects the honeypot and sub-1.5 s dwell times", () => {
    expect(validateAndNormalize(good({ website: "http://spam" })).field).toBe("website");
    expect(validateAndNormalize(good({ dwellMs: 300 })).field).toBe("dwellMs");
    expect(validateAndNormalize(good({ dwellMs: 0 })).error).toBeUndefined();
  });

  it("requires name, e-mail and company; validates e-mail and phone shapes", () => {
    expect(validateAndNormalize(good({ fullName: "A" })).field).toBe("fullName");
    expect(validateAndNormalize(good({ fullName: 42 })).field).toBe("fullName");
    expect(validateAndNormalize(good({ workEmail: "not-an-email" })).field).toBe("workEmail");
    expect(validateAndNormalize(good({ workEmail: undefined, email: "alt@example.com" })).payload?.workEmail).toBe(
      "alt@example.com",
    );
    expect(validateAndNormalize(good({ company: "   " })).field).toBe("company");
    expect(validateAndNormalize(good({ phone: "abc" })).field).toBe("phone");
    expect(validateAndNormalize(good({ phone: "+90 (533) 817-70-01" })).payload?.phone).toBe("+90 (533) 817-70-01");
  });

  it("caps every free-text field", () => {
    const r = validateAndNormalize(good({ message: "x".repeat(5000), subject: "s".repeat(500), fullName: "n".repeat(200) }));
    expect(r.payload?.message?.length).toBe(4000);
    expect(r.payload?.subject?.length).toBe(200);
    expect(r.payload?.fullName.length).toBe(120);
  });

  it("blocks patient / medical details in the public form", () => {
    for (const text of ["patient record 123", "my HIV status", "ICD-10 code", "biopsy result"]) {
      expect(validateAndNormalize(good({ message: text })).field, text).toBe("message");
    }
  });

  it("keeps only http(s) source URLs", () => {
    expect(validateAndNormalize(good({ sourceUrl: "javascript:alert(1)" })).payload?.sourceUrl).toBeNull();
    expect(validateAndNormalize(good({ sourceUrl: "not a url" })).payload?.sourceUrl).toBeNull();
  });

  it("infers the form type from subject / serviceInterest", () => {
    expect(validateAndNormalize(good({ formType: undefined, subject: undefined, message: undefined })).payload?.formType).toBe("demo");
    expect(validateAndNormalize(good({ formType: undefined, serviceInterest: "training" })).payload?.formType).toBe("contact");
  });

  it("repairs Latin-1 double-encoded Turkish in the free-text fields", () => {
    const r = validateAndNormalize(
      good({
        fullName: latin1Mojibake("Çiğdem Öztürk"),
        company: latin1Mojibake("Şirket A.Ş."),
        subject: latin1Mojibake("Eğitim"),
        message: latin1Mojibake("Merhaba, görüşmek isteriz."),
      }),
    );
    expect(r.payload).toMatchObject({
      fullName: "Çiğdem Öztürk",
      company: "Şirket A.Ş.",
      subject: "Eğitim",
      message: "Merhaba, görüşmek isteriz.",
    });
    // Correct input is left alone.
    expect(validateAndNormalize(good()).payload?.fullName).toBe("Ayşe Yılmaz");
  });

  it("the handler uses this module and carries no validation of its own", () => {
    const handler = readFileSync(resolve(__dirname, "../../supabase/functions/demo-request/index.ts"), "utf-8");
    expect(handler).toContain('import { validateAndNormalize } from "./validate.ts"');
    expect(handler).not.toContain("PHI_BLOCKLIST");
    expect(handler).not.toMatch(/function validateAndNormalize/);
  });
});
