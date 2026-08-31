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
 * Which Paddle account the site talks to.
 *
 * There is deliberately **no default**. An earlier revision defaulted to
 * sandbox on the reasoning that it is the safe direction to fail — but a silent
 * default is still a silent default: it makes an unset or misspelled variable
 * indistinguishable from a correct one, and the failure only becomes visible
 * when a customer's money goes to the wrong account. Resolution returns an
 * error the caller must handle instead.
 */
/**
 * Deliberately a flat shape with an `error` field rather than a discriminated
 * union. This project compiles with `strict: false` (tsconfig.app.json), and
 * without strictNullChecks TypeScript will not narrow `{ok:true}|{ok:false}` —
 * so a union here would type-check at the definition and fail at every call
 * site. Checking `error` first works under the settings this repo actually has.
 */
export interface PaddleConfig {
  environment: PaddleEnvironment | null;
  clientToken: string | null;
  /** Non-null when the configuration is unusable. Check this first. */
  error: string | null;
}

const TOKEN_PREFIX: Record<PaddleEnvironment, string> = {
  sandbox: "test_",
  production: "live_",
};

/**
 * Resolves the Paddle environment and client token, or explains why it cannot.
 *
 * Called at the point of use rather than at module load. A marketing page must
 * still render with Paddle unconfigured — the checkout button degrades, the
 * site does not white-screen — but nothing ever guesses which account to bill.
 */
export function resolvePaddleConfig(
  env: Record<string, unknown> = import.meta.env as unknown as Record<string, unknown>,
): PaddleConfig {
  const rawEnvironment = typeof env.VITE_PADDLE_ENVIRONMENT === "string"
    ? env.VITE_PADDLE_ENVIRONMENT.trim()
    : "";
  const clientToken = typeof env.VITE_PADDLE_CLIENT_TOKEN === "string"
    ? env.VITE_PADDLE_CLIENT_TOKEN.trim()
    : "";

  const fail = (error: string): PaddleConfig => ({
    environment: null,
    clientToken: null,
    error,
  });

  if (rawEnvironment === "") return fail("VITE_PADDLE_ENVIRONMENT is not set");
  if (rawEnvironment !== "sandbox" && rawEnvironment !== "production") {
    return fail(
      `VITE_PADDLE_ENVIRONMENT must be "sandbox" or "production", got "${rawEnvironment}"`,
    );
  }
  if (clientToken === "") return fail("VITE_PADDLE_CLIENT_TOKEN is not set");

  // A live token in a sandbox build (or the reverse) is the exact wrong-account
  // mistake this function exists to prevent, and the prefixes make it checkable.
  const expected = TOKEN_PREFIX[rawEnvironment];
  if (!clientToken.startsWith(expected)) {
    return fail(
      `VITE_PADDLE_CLIENT_TOKEN does not match VITE_PADDLE_ENVIRONMENT=${rawEnvironment} (expected a ${expected}… token)`,
    );
  }

  return { environment: rawEnvironment, clientToken, error: null };
}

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
  // Live catalog, created 31 August 2026. Separate Paddle account, so every id
  // differs from its sandbox counterpart -- the old->new mapping is recorded in
  // docs/paddle-integration.md so a mis-swap is diffable rather than silent.
  production: {
    "quick-check": {
      productId: "pro_01m1cchfx0ecjn9nqx3v9yzrky",
      prices: {
        TRY: "pri_01m1cchgeq1gjhg3zb2vegv6d1",
        EUR: "pri_01m1cchgpcbrqnqnj8fm11s3gf",
      },
    },
    "founder-diagnostic": {
      productId: "pro_01m1cchg6tz6n1507seqjv6mpm",
      prices: {
        TRY: "pri_01m1cchgxhdkx98jkfwsyb94c1",
        EUR: "pri_01m1cchh72r6m4w8qfp5yhjjxj",
      },
    },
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

/** Returns the price ID for a product in the given environment, or null. */
export function priceIdFor(
  environment: PaddleEnvironment,
  sku: PaddleSku,
  currency: PaddleCurrency,
): string | null {
  const id = CATALOG[environment][sku].prices[currency];
  return id === "" ? null : id;
}

export function productIdFor(environment: PaddleEnvironment, sku: PaddleSku): string | null {
  const id = CATALOG[environment][sku].productId;
  return id === "" ? null : id;
}

/** True when the given environment has a complete, usable catalog. */
export function catalogIsConfigured(environment: PaddleEnvironment): boolean {
  return (Object.keys(CATALOG[environment]) as PaddleSku[]).every((sku) =>
    (["TRY", "EUR"] as PaddleCurrency[]).every((c) => priceIdFor(environment, sku, c) !== null),
  );
}

export const PADDLE_CATALOG_FOR_TEST = CATALOG;
