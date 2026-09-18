/**
 * Phase 3 hero constraints (Founder brief, September 2026): three variants,
 * TR + EN, headline ≤ 12 words, subline ≤ 25 words, one proof line with the
 * real numbers, "yapay zekâ" spelling, no fear / certification / guarantee
 * language, and no promise of a discovery or monitoring product.
 */
import { describe, expect, it } from "vitest";

import { DEFAULT_HERO_VARIANT, FOUNDER_COPY, HERO_COPY, resolveHeroVariant, type HeroVariant } from "./hero";

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const VARIANTS: HeroVariant[] = [1, 2, 3];
const LANGS = ["tr", "en"] as const;
// Copy the Founder supplied verbatim: no word caps, no proof line (see hero.ts).
const isFounderCopy = (v: HeroVariant, lang: (typeof LANGS)[number]) =>
  FOUNDER_COPY.some(([fv, fl]) => fv === v && fl === lang);

// Fear, certification, guarantee and discovery-product language, both languages.
const BANNED = [
  /garanti/i, /guarantee/i, /sertifik/i, /certif/i, /uyumlu(luk)? sağla/i, /compliant/i,
  /ceza/i, /penalt/i, /\bfine[sd]?\b/i, /risk altında/i, /at risk/i, /korku/i, /fear/i, /tehlike/i, /danger/i,
  /hangi araçları/i, /which tools/i, /izle(me|yin)/i, /monitor/i, /keşfed/i, /discover/i,
];

describe("hero copy constraints", () => {
  for (const v of VARIANTS) {
    for (const lang of LANGS) {
      const h = HERO_COPY[v][lang];
      it.skipIf(isFounderCopy(v, lang))(`variant ${v} ${lang}: headline ≤ 12 words, subline ≤ 25 words`, () => {
        expect(words(h.headline), h.headline).toBeLessThanOrEqual(12);
        expect(words(h.subline), h.subline).toBeLessThanOrEqual(25);
        expect(words(h.headline)).toBeGreaterThan(3);
      });
      it.skipIf(isFounderCopy(v, lang))(`variant ${v} ${lang}: proof line carries the real numbers`, () => {
        expect(h.proof).toMatch(/\b59\b/);
        expect(h.proof).toMatch(/\b257\b/);
        expect(h.proof).toMatch(/\b3\b/);
        expect(h.proof).toContain("SHA-256");
      });
      it(`variant ${v} ${lang}: no fear, certification, guarantee or discovery language`, () => {
        const all = `${h.label ?? ""} ${h.headline} ${h.subline} ${h.proof ?? ""} ${h.ctaPrimary}`;
        for (const re of BANNED) expect(all, `${re}`).not.toMatch(re);
      });
    }
    it(`variant ${v} tr: uses the "yapay zekâ" spelling and never suffixes "AI"`, () => {
      const tr = HERO_COPY[v].tr;
      const all = `${tr.label ?? ""} ${tr.headline} ${tr.subline} ${tr.proof ?? ""} ${tr.ctaPrimary}`;
      expect(all).not.toMatch(/yapay zeka\b/i);
      expect(all).not.toMatch(/\bAI'/);
      expect(all).not.toMatch(/\bYZ\b/);
    });
  }

  it("the three variants are three different tensions", () => {
    for (const lang of LANGS) {
      const heads = VARIANTS.map((v) => HERO_COPY[v][lang].headline);
      expect(new Set(heads).size).toBe(3);
    }
  });

  it("every figure quoted is from the supplied base", () => {
    const text = VARIANTS.flatMap((v) => LANGS.map((l) => HERO_COPY[v][l].subline)).join(" ");
    // Any percentage in the copy must be one of the base figures.
    const pct = [...text.matchAll(/%\s?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s?%/g)].map((m) => (m[1] ?? m[2]).replace(",", "."));
    for (const p of pct) expect(["7.5", "19.2", "39.4", "74.2", "67.4", "62.4", "20", "70.9", "52.5", "48.8"], p).toContain(p);
    // Dates: only the live calendar.
    expect(text).not.toMatch(/2 A[ğg]ustos 2025|2 August 2025/);
    expect(text).not.toMatch(/Ağustos 2027|August 2027/);
  });
});

describe("Turkish default hero (EU-exporter alignment, 18 September 2026)", () => {
  const h = HERO_COPY[2].tr;
  it("carries the one-pager copy, goes to /tarama and has no proof strip or TÜİK line", () => {
    expect(h.label).toBe("AB'ye ihracat yapan firmalar için");
    expect(h.headline).toBe("AB'nin yapay zekâ kuralları yürürlükte. Türkiye'den satıyor olmanız fark etmiyor.");
    expect(h.subline).toContain("Madde 50, 2 Ağustos 2026'dan beri uygulanıyor.");
    expect(h.subline).toContain("Nerede durduğunuzu üç iş gününde gösteriyoruz.");
    expect(h.ctaPrimary).toBe("Ücretsiz tarama");
    expect(h.ctaPrimaryTo).toBe("/tarama");
    expect(h.proof).toBeUndefined();
    expect(`${h.headline} ${h.subline}`).not.toMatch(/TÜİK|59 kontrol|257/);
  });
});

describe("resolveHeroVariant", () => {
  it("defaults per locale: TR 2, EN 2", () => {
    expect(DEFAULT_HERO_VARIANT).toEqual({ tr: 2, en: 2 });
    expect(resolveHeroVariant("", undefined, "tr")).toBe(2);
    expect(resolveHeroVariant("", undefined, "en")).toBe(2);
    expect(resolveHeroVariant("", "", "en")).toBe(2);
    expect(resolveHeroVariant("?utm=x", "nope", "tr")).toBe(2);
    expect(resolveHeroVariant("", "4", "en")).toBe(2);
  });
  it("the build-time flag overrides both locales", () => {
    expect(resolveHeroVariant("", "3", "tr")).toBe(3);
    expect(resolveHeroVariant("", " 3 ", "en")).toBe(3);
    expect(resolveHeroVariant("", "1", "en")).toBe(1);
  });
  it("lets ?hero=N override everything per visit", () => {
    expect(resolveHeroVariant("?hero=3", "2", "tr")).toBe(3);
    expect(resolveHeroVariant("?a=1&hero=1", undefined, "en")).toBe(1);
    expect(resolveHeroVariant("?hero=9", "3", "en")).toBe(3);
  });
});
