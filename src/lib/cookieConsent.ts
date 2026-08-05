export const CONSENT_VERSION = "2026-08-05" as const;
export const CONSENT_COOKIE_NAME = "cynify_cookie_consent";
export const CONSENT_MAX_AGE = 15552000; // 6 months

export type ConsentCategories = {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
};

export type ConsentRecord = {
  version: typeof CONSENT_VERSION;
  timestamp: string;
  categories: ConsentCategories;
};

export type OptionalCategory = "functional" | "analytics" | "marketing";
export const OPTIONAL_CATEGORIES: OptionalCategory[] = ["functional", "analytics", "marketing"];

export const DENIED_CATEGORIES: ConsentCategories = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

export const GRANTED_CATEGORIES: ConsentCategories = {
  necessary: true,
  functional: true,
  analytics: true,
  marketing: true,
};

export function buildRecord(categories: ConsentCategories): ConsentRecord {
  return {
    version: CONSENT_VERSION,
    timestamp: new Date().toISOString(),
    categories: { ...categories, necessary: true },
  };
}

function readRawCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`) || row.startsWith(`${name}=`));
  if (!match) return null;
  return match.slice(match.indexOf("=") + 1);
}

/** Returns a valid, current-version consent record, or null when the banner must be shown. */
export function readConsent(): ConsentRecord | null {
  const raw = readRawCookie(CONSENT_COOKIE_NAME);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentRecord>;
    if (!parsed || parsed.version !== CONSENT_VERSION) return null;
    const c = parsed.categories as Partial<ConsentCategories> | undefined;
    if (!c || typeof c !== "object") return null;
    if (typeof parsed.timestamp !== "string") return null;
    return {
      version: CONSENT_VERSION,
      timestamp: parsed.timestamp,
      categories: {
        necessary: true,
        functional: c.functional === true,
        analytics: c.analytics === true,
        marketing: c.marketing === true,
      },
    };
  } catch {
    return null;
  }
}

export function writeConsent(record: ConsentRecord) {
  if (typeof document === "undefined") return;
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
    JSON.stringify(record),
  )}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
}

export function clearConsentCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${CONSENT_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
}

/** Best-effort removal of first-party cookies dropped by optional tooling. */
export function clearOptionalCookies() {
  if (typeof document === "undefined") return;
  const optionalPrefixes = ["_ga", "_gid", "_gcl", "_gat", "_fbp", "_fbc"];
  for (const entry of document.cookie.split("; ")) {
    const name = entry.split("=")[0];
    if (!name || !optionalPrefixes.some((p) => name.startsWith(p))) continue;
    const host = location.hostname;
    const domains = [undefined, host, `.${host}`];
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`;
    }
  }
}