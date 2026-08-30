/**
 * Destinations the site assistant is permitted to link to.
 *
 * This is the client-side half of a contract whose other half is the
 * `- Links:` line of the system prompt in `supabase/functions/site-chat/index.ts`.
 * The two halves drifted once already: the prompt gained the ladder routes
 * while the widget's list did not, so the model emitted
 * `[Fiyatlandırma](/pricing)` and the widget rendered the label as plain text
 * with the link silently dropped. `src/test/site-chat-knowledge.test.ts` fails
 * the build on any new drift.
 *
 * It lives in its own module rather than in `ChatAssistant.tsx` so the test can
 * import the real array instead of parsing the component's source.
 */
export const ALLOWED_PATHS = [
  "/",
  "/mini-test",
  "/services/article50-quick-check",
  "/egitim",
  "/uyum-programi",
  "/expert-report",
  "/pricing",
  "/evidence",
  "/ai-governance",
  "/compliance",
  "/contact",
  "/blog",
  "/about",
  "/privacy",
  "/webinar",
  "/founder-diagnostic",
  "/workflow-sprint",
  "/ai-enablement",
];

/**
 * Static files, not routes. They need a plain anchor — `<Link to>` would hand a
 * PDF path to the router and render the SPA's 404 instead of the file.
 */
export const ALLOWED_FILES = [
  "/samples/cynify-ornek-rapor-tr.pdf",
  "/samples/cynify-sample-report-en.pdf",
];

export const isAllowedPath = (href: string) => {
  if (!href.startsWith("/")) return false;
  const path = href.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  return ALLOWED_PATHS.includes(path) || path.startsWith("/blog/");
};
