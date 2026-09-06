/**
 * Conversion events (Phase 3, hero-v2).
 *
 * One function, one shape: `{ event, ...props }` pushed to window.dataLayer
 * and dispatched as a `cynify:cro` DOM event. Nothing leaves the browser by
 * itself: a tag manager reads the dataLayer only after consent and only when
 * an ID is configured (src/components/consent/ConsentScriptLoader.tsx), and
 * the DOM event exists so a future first-party collector can subscribe
 * without touching the call sites.
 */
export type CroEvent = "mini_test_started" | "hero_cta_click";

export interface CroProps {
  hero_variant?: number | "none";
  lang?: string;
  [key: string]: string | number | boolean | undefined;
}

export function trackEvent(event: CroEvent, props: CroProps = {}): void {
  if (typeof window === "undefined") return;
  const payload = { event, ...props, ts: Date.now() };
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push(payload);
  try {
    window.dispatchEvent(new CustomEvent("cynify:cro", { detail: payload }));
  } catch {
    /* CustomEvent unavailable */
  }
}
