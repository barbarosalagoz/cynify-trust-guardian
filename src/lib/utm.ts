/**
 * First-touch campaign parameters (18 September 2026, free scan).
 *
 * People arrive on the homepage from a one-pager or a DM with utm_* on the
 * URL and then click through to /tarama, where the query string is gone. So
 * the parameters are kept for the session the first time they are seen, and a
 * lead form reads them back on submit. Nothing is sent anywhere by this
 * module; the values leave the browser only inside a form the visitor submits.
 * sessionStorage only, same as the hero variant (src/lib/hero.ts).
 */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type Utm = Partial<Record<UtmKey, string>>;

export const UTM_STORAGE_KEY = "cynify_utm";

const clean = (value: string): string => value.replace(/[\r\n\t]+/g, " ").trim().slice(0, 100);

export function parseUtm(search: string): Utm {
  const params = new URLSearchParams(search);
  const out: Utm = {};
  for (const key of UTM_KEYS) {
    const value = clean(params.get(key) ?? "");
    if (value) out[key] = value;
  }
  return out;
}

/** Keeps the first utm_* set seen in this session. Later ones do not overwrite it. */
export function captureUtm(search: string): void {
  const found = parseUtm(search);
  if (Object.keys(found).length === 0) return;
  try {
    if (sessionStorage.getItem(UTM_STORAGE_KEY)) return;
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
  } catch {
    /* storage blocked: the form falls back to the current URL */
  }
}

/** The session's first-touch parameters, else whatever is on the current URL. */
export function readUtm(search = ""): Utm {
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Record<string, unknown>;
      const out: Utm = {};
      for (const key of UTM_KEYS) {
        const value = typeof parsed[key] === "string" ? clean(parsed[key] as string) : "";
        if (value) out[key] = value;
      }
      if (Object.keys(out).length) return out;
    }
  } catch {
    /* fall through */
  }
  return parseUtm(search);
}

/** "utm_source=linkedin utm_campaign=dm-eylul", for a line in the lead message. */
export function formatUtm(utm: Utm): string {
  return UTM_KEYS.filter((k) => utm[k]).map((k) => `${k}=${utm[k]}`).join(" ");
}
