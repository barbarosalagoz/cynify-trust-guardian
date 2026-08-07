/**
 * Pure, transparent, client-side scoring for the public AI Governance Quick Scan.
 *
 * No network, no persistence, no hidden weighting, no framework-specific
 * compliance calculation. Every question counts equally.
 */

import {
  QUICK_SCAN_QUESTIONS,
  QUICK_SCAN_TOTAL_QUESTIONS,
  type QuickScanAnswer,
  type QuickScanAnswers,
  type QuickScanQuestionId,
} from "@/data/quickScan";

export type QuickScanStatus = "strong" | "partial" | "gap" | "unclear";
export type QuickScanBand = "early" | "developing" | "established" | "advanced";

/** Yes = 3, Partially = 2, No = 0, Not sure = 0. */
export const QUICK_SCAN_POINTS: Record<QuickScanAnswer, number> = {
  yes: 3,
  partially: 2,
  no: 0,
  not_sure: 0,
};

export const MAX_POINTS_PER_QUESTION = 3;

const STATUS_BY_ANSWER: Record<QuickScanAnswer, QuickScanStatus> = {
  yes: "strong",
  partially: "partial",
  no: "gap",
  not_sure: "unclear",
};

export function pointsFor(answer: QuickScanAnswer): number {
  return QUICK_SCAN_POINTS[answer];
}

export function statusFor(answer: QuickScanAnswer): QuickScanStatus {
  return STATUS_BY_ANSWER[answer];
}

/** 0–29 Early, 30–54 Developing, 55–79 Established, 80–100 Advanced. */
export function bandFor(scorePercent: number): QuickScanBand {
  if (scorePercent >= 80) return "advanced";
  if (scorePercent >= 55) return "established";
  if (scorePercent >= 30) return "developing";
  return "early";
}

export interface QuickScanThemeResult {
  id: QuickScanQuestionId;
  answer: QuickScanAnswer;
  status: QuickScanStatus;
  points: number;
}

export interface QuickScanResult {
  scorePercent: number;
  earnedPoints: number;
  maxPoints: number;
  band: QuickScanBand;
  themes: QuickScanThemeResult[];
  /** Up to three deterministic priority areas: gaps, then unclear, then partial. */
  priorities: QuickScanThemeResult[];
}

const PRIORITY_ORDER: QuickScanStatus[] = ["gap", "unclear", "partial"];
export const MAX_PRIORITIES = 3;

export function scoreQuickScan(answers: QuickScanAnswers): QuickScanResult {
  const themes: QuickScanThemeResult[] = [];
  let earnedPoints = 0;

  for (const question of QUICK_SCAN_QUESTIONS) {
    const answer = answers[question.id];
    if (!answer) continue;
    const points = pointsFor(answer);
    earnedPoints += points;
    themes.push({ id: question.id, answer, status: statusFor(answer), points });
  }

  const maxPoints = MAX_POINTS_PER_QUESTION * QUICK_SCAN_TOTAL_QUESTIONS;
  const scorePercent = maxPoints === 0 ? 0 : Math.round((earnedPoints / maxPoints) * 100);

  const priorities: QuickScanThemeResult[] = [];
  for (const status of PRIORITY_ORDER) {
    for (const theme of themes) {
      if (priorities.length >= MAX_PRIORITIES) break;
      if (theme.status === status) priorities.push(theme);
    }
    if (priorities.length >= MAX_PRIORITIES) break;
  }

  return { scorePercent, earnedPoints, maxPoints, band: bandFor(scorePercent), themes, priorities };
}