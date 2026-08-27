/**
 * Public AI Governance Quick Scan — structural definitions only.
 *
 * This file intentionally contains NO user-facing sentences: all localized
 * copy lives in `src/i18n/site.ts` under the `quickScan` block and is looked
 * up by the language-neutral ids below.
 *
 * The Quick Scan is a lightweight public readiness scan. It is deliberately
 * separate from the authenticated Cynify AI Governance Baseline and must not
 * import or reuse any authenticated assessment logic.
 */

export type QuickScanQuestionId =
  | "ai_inventory"
  | "approval_process"
  | "shadow_ai_visibility"
  | "data_input_rules"
  | "acceptable_use_policy"
  | "governance_owner"
  | "vendor_review"
  | "human_oversight"
  | "ai_literacy"
  | "incident_escalation";

export type QuickScanAnswer = "yes" | "partially" | "no" | "not_sure";

/** Fixed answer set. No free text, no "not applicable", no attachments. */
export const QUICK_SCAN_ANSWERS: readonly QuickScanAnswer[] = [
  "yes",
  "partially",
  "no",
  "not_sure",
] as const;

/** Frameworks a theme is *relevant to* — never presented as a direct obligation. */
export type QuickScanFramework = "eu_ai_act" | "kvkk" | "gdpr";

export interface QuickScanQuestion {
  /** Language-neutral id, also used as the theme key. */
  readonly id: QuickScanQuestionId;
  /** Frameworks this governance theme is relevant to. */
  readonly frameworks: readonly QuickScanFramework[];
  /** Whether localized safe guidance exists for this question. */
  readonly hasGuidance?: boolean;
}

export const QUICK_SCAN_QUESTIONS: readonly QuickScanQuestion[] = [
  { id: "ai_inventory", frameworks: ["eu_ai_act", "gdpr"], hasGuidance: true },
  { id: "approval_process", frameworks: ["eu_ai_act", "kvkk"] },
  { id: "shadow_ai_visibility", frameworks: ["eu_ai_act", "gdpr", "kvkk"] },
  { id: "data_input_rules", frameworks: ["gdpr", "kvkk"], hasGuidance: true },
  { id: "acceptable_use_policy", frameworks: ["eu_ai_act", "gdpr"] },
  { id: "governance_owner", frameworks: ["eu_ai_act", "gdpr"] },
  { id: "vendor_review", frameworks: ["gdpr", "kvkk"] },
  { id: "human_oversight", frameworks: ["eu_ai_act", "gdpr"] },
  { id: "ai_literacy", frameworks: ["eu_ai_act"] },
  { id: "incident_escalation", frameworks: ["eu_ai_act", "gdpr", "kvkk"] },
] as const;

export const QUICK_SCAN_TOTAL_QUESTIONS = QUICK_SCAN_QUESTIONS.length;

/** Display labels for the restrained framework chips. */
export const QUICK_SCAN_FRAMEWORK_LABELS: Record<QuickScanFramework, string> = {
  eu_ai_act: "EU AI Act",
  kvkk: "KVKK",
  gdpr: "GDPR",
};

/** In-memory answer map. Never persisted. */
export type QuickScanAnswers = Partial<Record<QuickScanQuestionId, QuickScanAnswer>>;