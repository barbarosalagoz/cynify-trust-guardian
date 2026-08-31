/**
 * Guards for the Paddle catalog mapping.
 *
 * The failure this protects against is quiet and expensive: a checkout that
 * opens against the wrong environment's price ID, or against a currency the
 * page did not quote. Neither throws — Paddle simply charges something other
 * than what the customer was shown.
 */
import { describe, expect, it } from "vitest";
import {
  PADDLE_CATALOG_FOR_TEST,
  catalogIsConfigured,
  currencyForLanguage,
  priceIdFor,
  productIdFor,
  resolvePaddleConfig,
  type PaddleSku,
} from "@/lib/paddleCatalog";

const SKUS: PaddleSku[] = ["quick-check", "founder-diagnostic"];

describe("the environment is never guessed", () => {
  // A silent default makes an unset variable indistinguishable from a correct
  // one, and the failure only shows up when money reaches the wrong account.
  it("refuses an unset environment", () => {
    const r = resolvePaddleConfig({ VITE_PADDLE_CLIENT_TOKEN: "test_abc" });
    expect(r.error).toMatch(/VITE_PADDLE_ENVIRONMENT is not set/);
    expect(r.environment).toBeNull();
    expect(r.clientToken).toBeNull();
  });

  it("refuses an unrecognised environment rather than falling back", () => {
    const r = resolvePaddleConfig({
      VITE_PADDLE_ENVIRONMENT: "staging",
      VITE_PADDLE_CLIENT_TOKEN: "test_abc",
    });
    expect(r.error).toMatch(/must be "sandbox" or "production"/);
  });

  it("refuses a missing client token", () => {
    const r = resolvePaddleConfig({ VITE_PADDLE_ENVIRONMENT: "sandbox" });
    expect(r.error).toMatch(/VITE_PADDLE_CLIENT_TOKEN is not set/);
  });

  it("refuses a live token in a sandbox build", () => {
    // The wrong-account mistake this whole function exists to prevent.
    const r = resolvePaddleConfig({
      VITE_PADDLE_ENVIRONMENT: "sandbox",
      VITE_PADDLE_CLIENT_TOKEN: "live_realmoney",
    });
    expect(r.error).toMatch(/does not match/);
    expect(r.clientToken).toBeNull();
  });

  it("refuses a sandbox token in a production build", () => {
    const r = resolvePaddleConfig({
      VITE_PADDLE_ENVIRONMENT: "production",
      VITE_PADDLE_CLIENT_TOKEN: "test_abc",
    });
    expect(r.error).toMatch(/does not match/);
  });

  it("accepts a matched pair", () => {
    const r = resolvePaddleConfig({
      VITE_PADDLE_ENVIRONMENT: "sandbox",
      VITE_PADDLE_CLIENT_TOKEN: "test_abc",
    });
    expect(r.error).toBeNull();
    expect(r.environment).toBe("sandbox");
    expect(r.clientToken).toBe("test_abc");
  });

  it("trims surrounding whitespace rather than failing on it", () => {
    const r = resolvePaddleConfig({
      VITE_PADDLE_ENVIRONMENT: " sandbox ",
      VITE_PADDLE_CLIENT_TOKEN: " test_abc ",
    });
    expect(r.error).toBeNull();
    expect(r.environment).toBe("sandbox");
  });
});

describe("the sandbox catalog is complete and well-formed", () => {
  const sandbox = PADDLE_CATALOG_FOR_TEST.sandbox;

  it("has both products", () => {
    expect(Object.keys(sandbox).sort()).toEqual(["founder-diagnostic", "quick-check"]);
  });

  it.each(SKUS)("%s has a pro_ id and TRY + EUR pri_ ids", (sku) => {
    expect(sandbox[sku].productId).toMatch(/^pro_[a-z0-9]+$/);
    expect(sandbox[sku].prices.TRY).toMatch(/^pri_[a-z0-9]+$/);
    expect(sandbox[sku].prices.EUR).toMatch(/^pri_[a-z0-9]+$/);
  });

  it("gives every price its own id", () => {
    const ids = SKUS.flatMap((s) => [sandbox[s].prices.TRY, sandbox[s].prices.EUR]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("reports the catalog as configured", () => {
    expect(catalogIsConfigured("sandbox")).toBe(true);
  });
});

describe("the production catalog is complete and distinct from sandbox", () => {
  it("has a pro_ id and both pri_ ids for each product", () => {
    const prod = PADDLE_CATALOG_FOR_TEST.production;
    for (const sku of SKUS) {
      expect(prod[sku].productId).toMatch(/^pro_[a-z0-9]+$/);
      expect(prod[sku].prices.TRY).toMatch(/^pri_[a-z0-9]+$/);
      expect(prod[sku].prices.EUR).toMatch(/^pri_[a-z0-9]+$/);
    }
  });

  it("reports production as configured", () => {
    expect(catalogIsConfigured("production")).toBe(true);
  });

  it("shares no id with sandbox", () => {
    const sandboxIds = new Set(
      SKUS.flatMap((s) => [
        PADDLE_CATALOG_FOR_TEST.sandbox[s].productId,
        PADDLE_CATALOG_FOR_TEST.sandbox[s].prices.TRY,
        PADDLE_CATALOG_FOR_TEST.sandbox[s].prices.EUR,
      ]),
    );
    const prodIds = SKUS.flatMap((s) => [
      PADDLE_CATALOG_FOR_TEST.production[s].productId,
      PADDLE_CATALOG_FOR_TEST.production[s].prices.TRY,
      PADDLE_CATALOG_FOR_TEST.production[s].prices.EUR,
    ]).filter(Boolean);
    // The single most expensive mistake available here: a sandbox id shipped to
    // production charges nobody and looks like it worked.
    expect(prodIds.length).toBe(6);
    for (const id of prodIds) expect(sandboxIds.has(id)).toBe(false);
  });
});

describe("locale picks the currency the page quoted", () => {
  it("Turkish buys in lira", () => {
    expect(currencyForLanguage("tr")).toBe("TRY");
  });

  it("English buys in euro", () => {
    expect(currencyForLanguage("en")).toBe("EUR");
  });

  it("an unknown locale falls back to euro rather than throwing", () => {
    expect(currencyForLanguage("fr")).toBe("EUR");
    expect(currencyForLanguage("")).toBe("EUR");
  });
});

describe("lookups resolve", () => {
  it.each(SKUS)("%s resolves in both currencies", (sku) => {
    expect(priceIdFor("sandbox", sku, "TRY")).toMatch(/^pri_/);
    expect(priceIdFor("sandbox", sku, "EUR")).toMatch(/^pri_/);
    expect(productIdFor("sandbox", sku)).toMatch(/^pro_/);
  });

  it("TRY and EUR never resolve to the same price", () => {
    for (const sku of SKUS) {
      expect(priceIdFor("sandbox", sku, "TRY")).not.toBe(priceIdFor("sandbox", sku, "EUR"));
    }
  });
});
