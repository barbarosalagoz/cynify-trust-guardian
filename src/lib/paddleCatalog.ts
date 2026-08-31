/**
 * Paddle catalog mapping: locale → currency → price ID.
 *
 * Price IDs are environment-specific. Sandbox and production are separate Paddle
 * accounts with separate catalogs, so a sandbox `pri_` is meaningless in
 * production and vice versa. Both live here rather than in env vars because
 * they are not secrets — they ship in the client bundle by design — and keeping
 * them in the repo means the mapping is reviewable and diffable rather than
 * being invisible dashboard state.
 *
 * Created in the Paddle sandbox on 31 August 2026. The authoritative listing,
 * including the formatted tax-inclusive totals, is in
 * docs/paddle-integration.md.
 */

export type PaddleEnvironment = "sandbox" | "production";
export type PaddleSku = "quick-check" | "founder-diagnostic";
export type PaddleCurrency = "TRY" | "EUR";

/**
 * Which Paddle account the site talks to. Defaults to sandbox: going live has
 * to be a deliberate act, and a missing env var should never silently point a
 * checkout at real money.
 */
export const PADDLE_ENVIRONMENT: PaddleEnvironment =
  import.meta.env.VITE_PADDLE_ENVIRONMENT === "production" ? "production" : "sandbox";

interface CatalogEntry {
  productId: string;
  prices: Record<PaddleCurrency, string>;
}

const CATALOG: Record<PaddleEnvironment, Record<PaddleSku, CatalogEntry>> = {
  sandbox: {
    "quick-check": {
      productId: "pro_01m1c9jqcsa4m9bfqetsh8hd08",
      prices: {
        TRY: "pri_01m1c9k1adkndk41wjeaq8jzzx",
        EUR: "pri_01m1c9m38wrczx53gc1e9mncxz",
      },
    },
    "founder-diagnostic": {
      productId: "pro_01m1c9m3hv4tjysk4d1e686619",
      prices: {
        TRY: "pri_01m1c9m3s4tj6w92nbvwjg4wc2",
        EUR: "pri_01m1c9m4076yq4165b4prcdr1t",
      },
    },
  },
  // Populated when the live catalog is created, after the sandbox end-to-end
  // proof. Deliberately left empty rather than mirroring the sandbox IDs:
  // an empty string fails loudly at the call site, a wrong-environment ID
  // fails obscurely inside Paddle.
  production: {
    "quick-check": { productId: "", prices: { TRY: "", EUR: "" } },
    "founder-diagnostic": { productId: "", prices: { TRY: "", EUR: "" } },
  },
};

/**
 * The site is Turkish-first, so the Turkish locale buys in lira and everyone
 * else in euro. This is a pricing decision, not a geo lookup: Paddle applies
 * the buyer's local tax on top either way, and a Turkish-speaking visitor
 * abroad still sees the lira price they were quoted on the page.
 */
export function currencyForLanguage(lang: string): PaddleCurrency {
  return lang === "tr" ? "TRY" : "EUR";
}

/** Returns the price ID for a product in the current environment, or null. */
export function priceIdFor(sku: PaddleSku, currency: PaddleCurrency): string | null {
  const id = CATALOG[PADDLE_ENVIRONMENT][sku].prices[currency];
  return id === "" ? null : id;
}

export function productIdFor(sku: PaddleSku): string | null {
  const id = CATALOG[PADDLE_ENVIRONMENT][sku].productId;
  return id === "" ? null : id;
}

/** True when the current environment has a complete, usable catalog. */
export function catalogIsConfigured(): boolean {
  return (Object.keys(CATALOG[PADDLE_ENVIRONMENT]) as PaddleSku[]).every((sku) =>
    (["TRY", "EUR"] as PaddleCurrency[]).every((c) => priceIdFor(sku, c) !== null),
  );
}

export const PADDLE_CATALOG_FOR_TEST = CATALOG;
