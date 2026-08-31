/**
 * One password bar, shared by every surface that sets a password.
 *
 * Phase 1 audit finding B-3: the client enforced 12 characters on
 * ForcedPasswordPage while the Supabase project's own minimum was 6, so
 * anything reaching the auth API by another route was held to the weaker bar.
 * The project minimum is now 12 to match. This module exists so the two cannot
 * drift again by someone editing one page and not the other — every client-side
 * check imports MIN_PASSWORD_LENGTH from here.
 *
 * This is a usability check, not a security control. The server is the
 * authority; these functions only save the user a round trip.
 */

export const MIN_PASSWORD_LENGTH = 12;

export type PasswordProblem = "empty" | "too-short" | "mismatch";

/**
 * Returns the first problem with a new-password pair, or null when it passes.
 * Order matters: an empty field is reported as empty rather than as too short.
 */
export function checkNewPassword(password: string, confirm: string): PasswordProblem | null {
  if (password.length === 0) return "empty";
  if (password.length < MIN_PASSWORD_LENGTH) return "too-short";
  if (password !== confirm) return "mismatch";
  return null;
}
