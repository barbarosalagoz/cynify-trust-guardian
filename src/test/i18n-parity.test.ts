/**
 * TR/EN key parity and dead-key guard (Phase 2 D, 6 September 2026).
 *
 * Both copy modules must carry the same key tree in both languages, and no
 * siteCopy key may exist without a reference anywhere under src/ (18 dead
 * keys were pruned in step A6; this keeps the count at zero).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { siteCopy } from "@/i18n/site";
import { translations } from "@/contexts/LanguageContext";

const leafPaths = (obj: unknown, prefix = ""): string[] => {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => leafPaths(v, prefix ? `${prefix}.${k}` : k));
};

const SRC = resolve(__dirname, "..");
const readCorpus = (): string => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry) && !/[\\/]i18n[\\/]site\.ts$/.test(full) && !/\.test\.tsx?$/.test(entry)) files.push(full);
    }
  };
  walk(SRC);
  return files.map((f) => readFileSync(f, "utf-8")).join("\n");
};

const isIdent = (ch: string | undefined) => /[A-Za-z0-9_$]/.test(ch ?? "");
const referenced = (corpus: string, leaf: string): boolean => {
  let i = -1;
  while ((i = corpus.indexOf(leaf, i + 1)) !== -1) {
    if (!isIdent(corpus[i - 1]) && !isIdent(corpus[i + leaf.length])) return true;
  }
  return false;
};

describe("i18n parity", () => {
  it("siteCopy has identical key trees in tr and en", () => {
    const tr = leafPaths(siteCopy.tr).sort();
    const en = leafPaths(siteCopy.en).sort();
    expect(tr.filter((p) => !en.includes(p)), "tr-only").toEqual([]);
    expect(en.filter((p) => !tr.includes(p)), "en-only").toEqual([]);
    expect(tr.length).toBeGreaterThan(300);
  });

  it("LanguageContext translations (login, delivery, distanceSales) have identical key trees", () => {
    const tr = leafPaths(translations.tr).sort();
    const en = leafPaths(translations.en).sort();
    expect(tr.filter((p) => !en.includes(p)), "tr-only").toEqual([]);
    expect(en.filter((p) => !tr.includes(p)), "en-only").toEqual([]);
  });

  it("every siteCopy key is referenced somewhere under src/", () => {
    const corpus = readCorpus();
    const dead = leafPaths(siteCopy.tr).filter((p) => {
      const parts = p.split(".");
      return parts.length >= 2 && !referenced(corpus, parts[parts.length - 1]);
    });
    expect(dead).toEqual([]);
  });
});
