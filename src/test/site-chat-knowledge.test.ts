/**
 * Consistency guards for the site assistant's knowledge.
 *
 * The assistant lives in a Supabase edge function that deploys on its own,
 * separately from the site. That is exactly how it went stale: the repo moved
 * to a five-step ladder with the Article 50 Quick Check on it, and the
 * assistant carried an older service list with prices that no longer existed.
 * Nothing failed, because nothing was checking.
 *
 * So these bind the assistant to the shipped site rather than to a copy of it.
 * A future pricing change fails the build here until the assistant learns it.
 *
 * `knowledge.ts` is plain TypeScript and imports cleanly. `index.ts` uses Deno
 * globals and npm: specifiers, so its system prompt is read as text — the
 * grep-guard style used elsewhere in this repo.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { KNOWLEDGE, KNOWLEDGE_VERSION } from "../../supabase/functions/site-chat/knowledge";

const ROOT = resolve(__dirname, "../..");
const PROMPT = readFileSync(resolve(ROOT, "supabase/functions/site-chat/index.ts"), "utf-8");
const PRICING = readFileSync(resolve(ROOT, "src/pages/site/PricingPage.tsx"), "utf-8");
const FALLBACK = readFileSync(resolve(ROOT, "src/components/site/chatFallback.ts"), "utf-8");

/**
 * Both files are hard-wrapped prose, so any phrase long enough to be worth
 * asserting on is split across a line break at whatever column it lands on.
 * Matching the raw text would make every guard hostage to a reflow.
 */
const flat = (s: string) => s.replace(/\s+/g, " ");
const KB = flat(KNOWLEDGE);
const SYS = flat(PROMPT);

/** Every step `name:` in the pricing page's ladder, in source order, per locale. */
const ladderNames = (locale: "tr" | "en"): string[] => {
  const block = locale === "tr"
    ? PRICING.slice(PRICING.indexOf("  tr: {"), PRICING.indexOf("  en: {"))
    : PRICING.slice(PRICING.indexOf("  en: {"), PRICING.indexOf("] as Step[]", PRICING.indexOf("  en: {")));
  const steps = block.slice(block.indexOf("steps: ["), block.indexOf("] as Step[]"));
  return [...steps.matchAll(/name:\s*"([^"]+)"/g)].map((m) => m[1]);
};

describe("assistant knowledge tracks the pricing page", () => {
  it("the pricing page still has exactly five ladder steps in both locales", () => {
    // If this fails the ladder itself changed shape; the assertions below are
    // then telling you the assistant needs rewriting, not that they are wrong.
    expect(ladderNames("tr")).toHaveLength(5);
    expect(ladderNames("en")).toHaveLength(5);
  });

  it.each(["tr", "en"] as const)("carries all five step names verbatim (%s)", (locale) => {
    for (const name of ladderNames(locale)) {
      expect(KB, `assistant does not know the step "${name}"`).toContain(name);
    }
  });

  it("carries the Quick Check price in both currencies, as the site writes them", () => {
    expect(KB).toContain("₺4.900 + KDV");
    expect(KB).toContain("€149");
  });

  it("states the deduction against ANY Cynify service, not just the Expert Report", () => {
    expect(KB).toContain("herhangi bir Cynify hizmetinden");
    expect(KB).toContain("any Cynify service commissioned within 90 days");
    expect(KB).toMatch(/any service, not only the Expert Report/i);
  });

  it("routes the Quick Check to its real path", () => {
    expect(KNOWLEDGE).toContain("/services/article50-quick-check");
    expect(PROMPT).toContain("/services/article50-quick-check");
  });
});

describe("assistant knowledge matches the rest of the site", () => {
  it("names Paddle as merchant of record", () => {
    expect(KNOWLEDGE).toContain("Paddle.com Market Limited");
    expect(KB.toLowerCase()).toContain("merchant of record");
  });

  it("uses the canonical /privacy route", () => {
    expect(KNOWLEDGE).toContain("/privacy");
    expect(KNOWLEDGE).not.toContain("/privacy-policy");
    expect(KNOWLEDGE).not.toContain("/tr/gizlilik-politikasi");
  });

  it("knows the evidence page and the sample report routes", () => {
    expect(KNOWLEDGE).toContain("/evidence");
    expect(KNOWLEDGE).toContain("/samples/cynify-ornek-rapor-tr.pdf");
    expect(KNOWLEDGE).toContain("/samples/cynify-sample-report-en.pdf");
  });

  it("describes the sample report's format without describing its contents", () => {
    // The sample is regenerated; any detail here would go stale silently.
    expect(KB).toMatch(/Describe the FORMAT only/i);
    expect(KB).toMatch(/Do not describe its findings, scores, page count or/i);
  });

  it("is stamped with a version so a deployed function can be identified", () => {
    expect(KNOWLEDGE_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PROMPT).toContain("KNOWLEDGE_VERSION");
  });
});

describe("strings that must never come back", () => {
  const FORBIDDEN: Array<[string, RegExp]> = [
    ["iyzico", /iyzico/i],
    ["four-step process", /\bfour[- ]step\b/i],
    ["four steps", /\bfour steps\b/i],
    ["dört adım", /d[öo]rt ad[ıi]m/i],
    ["French on offer", /\bFrench\b/],
    ["French reply language", /reply in French|r[ée]pondre en fran[çc]ais/i],
  ];

  it.each(FORBIDDEN)("the knowledge base does not mention %s", (_label, pattern) => {
    expect(KB).not.toMatch(pattern);
  });

  it.each(FORBIDDEN)("the system prompt does not mention %s", (_label, pattern) => {
    expect(SYS).not.toMatch(pattern);
  });

  it("neither surface still lists the retired services", () => {
    for (const [name, text] of [["knowledge", KNOWLEDGE], ["fallback", FALLBACK]] as const) {
      expect(text, `${name} still lists Executive Workshop`).not.toMatch(/Executive Workshop/i);
      expect(text, `${name} still lists the NIS2 / SOC 2 package`).not.toMatch(/NIS2 \/ SOC 2 Readiness/i);
      expect(text, `${name} still lists monthly advisory`).not.toMatch(/€650/);
      expect(text, `${name} still quotes the old audit price`).not.toMatch(/€1,500|€1\.500/);
    }
  });

  it("does not advertise the webinar as upcoming", () => {
    expect(KB).not.toMatch(/UPCOMING FREE WEBINAR/i);
    expect(KNOWLEDGE).not.toContain("luma.com");
    expect(PROMPT).not.toContain("luma.com");
  });
});

describe("guardrails in the system prompt", () => {
  it("mirrors the user's language and defaults to English", () => {
    expect(SYS).toMatch(/Mirror the user/i);
    expect(SYS).toMatch(/regardless of which locale the page is set to/i);
    expect(SYS).toMatch(/neither Turkish nor English, reply in English/i);
  });

  it("keeps regulatory depth shallow with a hand-off", () => {
    expect(SYS).toMatch(/receptionist, not a consultant/i);
    expect(SYS).toMatch(/Keep regulatory depth shallow/i);
    expect(SYS).toMatch(/talk to us/i);
  });

  it("uses the consult-counsel pattern for interpretation", () => {
    expect(SYS).toMatch(/recommend consulting legal counsel/i);
    expect(SYS).toMatch(/turns on interpretation/i);
  });

  it("forbids compliance guarantees", () => {
    expect(SYS).toMatch(/never state or imply that anything Cynify does proves, confirms, certifies or guarantees compliance/i);
    expect(KB).toMatch(/not a compliance determination/i);
    expect(KB).toMatch(/Never say or imply that a clean Quick Check proves/i);
  });

  it("forbids fine-amount scare framing and enforcement claims", () => {
    expect(SYS).toMatch(/Never lead with fine amounts/i);
    expect(SYS).toMatch(/never use penalties as a scare tactic/i);
    expect(SYS).toMatch(/Never claim that any enforcement action, investigation or fine has taken place/i);
    expect(SYS).toMatch(/several widely circulated ones are fabricated/i);
  });

  it("gates the carve-out detail behind the user actually asking", () => {
    expect(KB).toMatch(/Use this ONLY if the person asks about editorial responsibility/i);
    expect(KB).toMatch(/Do not volunteer it/i);
    // The two-question test is present, but only as far as the hand-off.
    expect(KB).toMatch(/authority to stop publication/i);
    expect(KB).toMatch(/That is as far as you go/i);
  });

  it("keeps the intro call honest and un-upgraded", () => {
    expect(KB).toContain("ücretsiz 15 dakikalık tanışma görüşmesi");
    expect(KB).toMatch(/there is no calendar booking system/i);
    expect(KB).toMatch(/mention the intro call/i);
    expect(KB).toMatch(/never present it as any of these: a mini-audit/i);
    expect(SYS).toMatch(/never imply there is one/i);
    expect(SYS).toMatch(/Never present the call as a mini-audit/i);
  });

  it("allows only internal paths that actually exist in the router", () => {
    const app = readFileSync(resolve(ROOT, "src/App.tsx"), "utf-8");
    const allowlist = PROMPT.slice(PROMPT.indexOf("- Links: only internal Cynify paths"));
    const paths = [...allowlist.slice(0, allowlist.indexOf("\n")).matchAll(/\s(\/[a-z0-9/-]+)/g)]
      .map((m) => m[1])
      .filter((p) => !p.startsWith("/samples/"));
    expect(paths.length).toBeGreaterThan(10);
    for (const path of paths) {
      expect(app, `system prompt allows ${path}, which has no route`).toContain(`path="${path}"`);
    }
  });
});
