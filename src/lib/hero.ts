/**
 * Homepage hero variants (Phase 3, hero-v2, September 2026).
 *
 * Three tensions, each a complete hero: headline (≤ 12 words), subline
 * (≤ 25 words), one proof line with the real numbers, primary CTA = free
 * mini test, secondary CTA = sample report. Constraints are enforced by
 * src/lib/hero.test.ts, including the "yapay zekâ" spelling and the absence
 * of fear, certification and guarantee language.
 *
 * Every figure comes from the base the Founder supplied (see the hero-v2 PR):
 * TÜİK 2025 (7.5 % of enterprises, 19.2 % of individuals use AI), Eurostat
 * 2025 (20 % of EU enterprises; 52.5 % of non-users cite legal uncertainty),
 * EU AI Act Articles 4 and 50 applicable since 2 August 2026, Annex III
 * deferred to 2 December 2027. The engine figures (59 controls, 257 tests,
 * SHA-256) and the 3-business-day Quick Check are the product's own.
 *
 * Variant selection: ?hero=N on the URL (per visit, for review and
 * screenshots), else VITE_HERO_VARIANT (build-time global override), else
 * the locale default (TR 2, EN 2). The variant a visitor saw is kept in
 * sessionStorage so the mini test can record it with mini_test_started
 * (src/lib/cro.ts).
 *
 * 18 September 2026, EU-exporter alignment: the Turkish default moved from 1
 * to 2, and Turkish variant 2 now carries the Founder's one-pager copy word
 * for word. That copy is exempt from the word caps and has no proof line
 * (FOUNDER_COPY below); its primary CTA goes to the free scan at /tarama. The
 * other five heroes are unchanged and are reachable with ?hero=N. A full
 * rewrite is planned for the following week.
 */
import type { Lang } from "@/i18n/site";

export type HeroVariant = 1 | 2 | 3;

export interface HeroCopy {
  /** Eyebrow above the headline; the page's default eyebrow when absent. */
  label?: string;
  headline: string;
  subline: string;
  /** Engine-figures strip under the subline; not rendered when absent. */
  proof?: string;
  ctaPrimary: string;
  /** Where the primary CTA goes; the free mini test when absent. */
  ctaPrimaryTo?: string;
}

export const DEFAULT_CTA_PRIMARY_TO = "/mini-test";

/**
 * Heroes whose text the Founder supplied verbatim. hero.test.ts skips the
 * word caps and the proof-line requirement for these; the banned-language and
 * spelling checks still apply.
 */
export const FOUNDER_COPY: ReadonlyArray<readonly [HeroVariant, Lang]> = [[2, "tr"]];

export const HERO_TENSIONS: Record<HeroVariant, string> = {
  1: "shadow-AI gap: your people already use AI; your company cannot show it",
  2: "EU customer: answer with a report, not a promise",
  3: "calendar: most Turkish content shows the wrong dates",
};

const PROOF: Record<Lang, string> = {
  tr: "59 kontrol · 257 test · 3 iş günü · SHA-256 ile doğrulanabilir rapor",
  en: "59 controls · 257 tests · 3 business days · SHA-256-verifiable report",
};

const CTA_PRIMARY: Record<Lang, string> = {
  tr: "Ücretsiz mini teste başlayın",
  en: "Start the free mini test",
};

export const HERO_COPY: Record<HeroVariant, Record<Lang, HeroCopy>> = {
  1: {
    tr: {
      headline: "Ekibiniz yapay zekâ kullanıyor. Şirketiniz bunu yönettiğini gösterebiliyor mu?",
      subline:
        "Türkiye'de bireylerin %19,2'si, şirketlerin %7,5'i yapay zekâ kullanıyor (TÜİK 2025). Kullanım ile kurumsal kayıt arasındaki farkı atıflı bir raporla kapatın.",
      proof: PROOF.tr,
      ctaPrimary: CTA_PRIMARY.tr,
    },
    en: {
      headline: "Your people already use AI. Your company can't show it.",
      subline:
        "In Türkiye 19.2% of individuals and 7.5% of enterprises use AI (TÜİK 2025). Close the gap between use and record with a cited report.",
      proof: PROOF.en,
      ctaPrimary: CTA_PRIMARY.en,
    },
  },
  2: {
    tr: {
      label: "AB'ye ihracat yapan firmalar için",
      headline: "AB'nin yapay zekâ kuralları yürürlükte. Türkiye'den satıyor olmanız fark etmiyor.",
      subline:
        "Madde 50, 2 Ağustos 2026'dan beri uygulanıyor. Sitenizdeki sohbet botu, yapay zekâyla yazılmış ürün açıklaması ya da üretilmiş görsel bir AB kullanıcısına ulaşıyorsa sorumluluk sizde. Nerede durduğunuzu üç iş gününde gösteriyoruz.",
      ctaPrimary: "Ücretsiz tarama",
      ctaPrimaryTo: "/tarama",
    },
    en: {
      headline: "Your EU customer will ask. Answer with a report, not a promise.",
      subline:
        "20% of EU enterprises use AI; 52.5% of non-users cite legal uncertainty (Eurostat 2025). When the question comes, hand over a cited, hashed report.",
      proof: PROOF.en,
      ctaPrimary: CTA_PRIMARY.en,
    },
  },
  3: {
    tr: {
      headline: "Türkçe içeriklerin çoğu eski takvimi gösteriyor. Gerçek takvim burada.",
      subline:
        "Madde 4 ve Madde 50, 2 Ağustos 2026'dan beri yürürlükte; Ek III yüksek risk 2 Aralık 2027'ye ertelendi. Bugün geçerli olanı ölçün.",
      proof: PROOF.tr,
      ctaPrimary: CTA_PRIMARY.tr,
    },
    en: {
      headline: "Most Turkish content shows the wrong calendar. Here is the real one.",
      subline:
        "Articles 4 and 50 apply since 2 August 2026; Annex III high-risk is deferred to 2 December 2027. Measure what applies today.",
      proof: PROOF.en,
      ctaPrimary: CTA_PRIMARY.en,
    },
  },
};

/**
 * Default per locale. 7 September 2026: Turkish visitors got the shadow-AI
 * gap (1), English visitors the EU-customer question (2). 18 September 2026:
 * Turkish moved to the EU-customer variant (2) to match the one-pager.
 */
export const DEFAULT_HERO_VARIANT: Record<Lang, HeroVariant> = { tr: 2, en: 2 };
export const HERO_STORAGE_KEY = "cynify_hero_variant";

const asVariant = (value: unknown): HeroVariant | null => {
  const n = Number(value);
  return n === 1 || n === 2 || n === 3 ? (n as HeroVariant) : null;
};

/**
 * ?hero=N on the URL wins (review, screenshots, a link in a test campaign);
 * otherwise the build-time flag (a global override for both locales);
 * otherwise the locale default. Anything unrecognised falls through.
 */
export function resolveHeroVariant(search: string, envValue: string | undefined, lang: Lang): HeroVariant {
  const fromQuery = asVariant(new URLSearchParams(search).get("hero"));
  if (fromQuery) return fromQuery;
  return asVariant(envValue?.trim()) ?? DEFAULT_HERO_VARIANT[lang] ?? DEFAULT_HERO_VARIANT.tr;
}

export function rememberHeroVariant(variant: HeroVariant): void {
  try {
    sessionStorage.setItem(HERO_STORAGE_KEY, String(variant));
  } catch {
    /* storage blocked: the event simply carries "none" */
  }
}

/** The variant this visitor saw on the homepage in this session, if any. */
export function readHeroVariant(): HeroVariant | null {
  try {
    return asVariant(sessionStorage.getItem(HERO_STORAGE_KEY));
  } catch {
    return null;
  }
}
