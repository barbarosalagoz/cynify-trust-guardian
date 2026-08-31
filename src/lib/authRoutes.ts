/**
 * Canonical auth route paths.
 *
 * Kept out of AuthContext so the context file exports components and hooks
 * only, matching the pattern already used by legalRoutes.ts.
 */

/**
 * Where a Supabase recovery link must land. Supabase redirects to
 * `${redirectTo}#access_token=…&type=recovery`, so this path has to be present
 * in the project's Redirect URL allow-list for every origin we serve from —
 * including the Pages preview during the hosting migration.
 */
export const RESET_PASSWORD_PATH = "/reset-password";

export const FORGOT_PASSWORD_PATH = "/forgot-password";

export function resetPasswordRedirectUrl(): string {
  return `${window.location.origin}${RESET_PASSWORD_PATH}`;
}
