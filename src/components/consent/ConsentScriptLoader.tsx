import { useEffect } from "react";
import { useCookieConsent } from "./CookieConsentProvider";

const GTM_ID = (import.meta.env.VITE_GTM_ID ?? "").trim();
const GA4_ID = (import.meta.env.VITE_GA4_ID ?? "").trim();
const META_PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID ?? "").trim();

/**
 * Fixed allowlist of external script origins. Nothing else may ever be injected.
 *
 * NOTE (Phase 2 B1, 6 September 2026): public/_headers no longer allows any of
 * these origins -- no analytics ID has ever been configured, so none was ever
 * requested, and the CSP is measured, not aspirational. Configuring VITE_GTM_ID,
 * VITE_GA4_ID or VITE_META_PIXEL_ID without first adding the measured
 * script-src / connect-src / img-src entries to _headers (and re-running the
 * full CSP sweep) makes these tags fail silently. That is intended.
 */
const ALLOWED_ORIGINS = ["https://www.googletagmanager.com", "https://connect.facebook.net"];

const isAllowed = (src: string) => {
  try {
    return ALLOWED_ORIGINS.includes(new URL(src).origin);
  } catch {
    return false;
  }
};

/** Idempotent script injection — the same src is never added twice. */
function loadScript(src: string, id: string) {
  if (!isAllowed(src)) return;
  if (document.getElementById(id)) return;
  const el = document.createElement("script");
  el.id = id;
  el.async = true;
  el.src = src;
  document.head.appendChild(el);
}

type ConsentState = "granted" | "denied";

function pushConsentMode(update: Record<string, ConsentState>) {
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push(["consent", "update", update]);
}

/**
 * Loads optional third-party tags only when (a) the matching category is consented
 * and (b) a real technical ID is configured. No IDs are ever invented.
 */
const ConsentScriptLoader = () => {
  const { consent, categories } = useCookieConsent();

  useEffect(() => {
    // Default-denied Consent Mode signal, set before anything can load.
    const w = window as unknown as { dataLayer?: unknown[]; __cynifyConsentDefault?: boolean };
    if (!w.__cynifyConsentDefault) {
      w.dataLayer = w.dataLayer ?? [];
      w.dataLayer.push([
        "consent",
        "default",
        {
          analytics_storage: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        },
      ]);
      w.__cynifyConsentDefault = true;
    }
  }, []);

  useEffect(() => {
    if (!consent) return; // no decision yet → nothing loads

    pushConsentMode({
      analytics_storage: categories.analytics ? "granted" : "denied",
      ad_storage: categories.marketing ? "granted" : "denied",
      ad_user_data: categories.marketing ? "granted" : "denied",
      ad_personalization: categories.marketing ? "granted" : "denied",
    });

    const win = window as unknown as Record<string, unknown>;
    // Consent withdrawn → stop sending events for the remainder of the session.
    if (!categories.analytics && GA4_ID) win[`ga-disable-${GA4_ID}`] = true;

    if (categories.analytics && GA4_ID) {
      win[`ga-disable-${GA4_ID}`] = false;
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`, "cynify-ga4");
    }
    if ((categories.analytics || categories.marketing) && GTM_ID) {
      loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`, "cynify-gtm");
    }
    if (categories.marketing && META_PIXEL_ID) {
      loadScript("https://connect.facebook.net/en_US/fbevents.js", "cynify-meta-pixel");
    }
  }, [consent, categories]);

  return null;
};

export default ConsentScriptLoader;