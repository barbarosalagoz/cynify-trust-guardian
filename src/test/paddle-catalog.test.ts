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
  PADDLE_ENVIRONMENT,
  catalogIsConfigured,
  currencyForLanguage,
  priceIdFor,
  productIdFor,
  type PaddleSku,
} from "@/lib/paddleCatalog";

const SKUS: PaddleSku[] = ["quick-check", "founder-diagnostic"];

describe("environment defaults to sandbox", () => {
  it("is sandbox unless production is explicitly requested", () => {
    // Going live must be deliberate. A missing or typo'd env var pointing a
    // real checkout at real money is the one outcome worth a test.
    expect(PADDLE_ENVIRONMENT).toBe("sandbox");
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
    expect(catalogIsConfigured()).toBe(true);
  });
});

describe("the production catalog is empty until the live catalog exists", () => {
  it("holds no sandbox ids", () => {
    // Mirroring sandbox ids into production would fail obscurely inside Paddle.
    // An empty string fails loudly at the call site instead.
    const prod = PADDLE_CATALOG_FOR_TEST.production;
    for (const sku of SKUS) {
      expect(prod[sku].productId).toBe("");
      expect(prod[sku].prices.TRY).toBe("");
      expect(prod[sku].prices.EUR).toBe("");
    }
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
    expect(priceIdFor(sku, "TRY")).toMatch(/^pri_/);
    expect(priceIdFor(sku, "EUR")).toMatch(/^pri_/);
    expect(productIdFor(sku)).toMatch(/^pro_/);
  });

  it("TRY and EUR never resolve to the same price", () => {
    for (const sku of SKUS) {
      expect(priceIdFor(sku, "TRY")).not.toBe(priceIdFor(sku, "EUR"));
    }
  });
});
