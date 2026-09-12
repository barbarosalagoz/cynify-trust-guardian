/**
 * NIS2 is not part of Cynify's positioning, not even as an "adjacent
 * framework". The last shipped mentions (the homepage framework note, the
 * /compliance card, both chat-fallback answers and the site-chat knowledge
 * base) were removed on 13 September 2026 and had been in the built bundle and,
 * once pages were prerendered, in the crawler-visible HTML.
 *
 * Scans every non-test source file that can reach the bundle or the chat
 * function. The older, narrower guards stay as they are: site-chat-knowledge
 * for the retired readiness package, and DashboardPage for the old demo
 * scaffolding identifiers.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../..");
const SCAN = ["src", "supabase/functions", "public", "index.html"];

const files = (entry: string): string[] => {
  const full = join(ROOT, entry);
  if (!statSync(full).isDirectory()) return [full];
  return readdirSync(full).flatMap((name) => files(join(entry, name)));
};

describe("no NIS2 in shipped copy", () => {
  it("no source file outside tests mentions NIS2", () => {
    const hits = SCAN.flatMap(files)
      .filter((f) => /\.(ts|tsx|json|md|html|txt)$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.includes("/src/test/"))
      .flatMap((f) =>
        readFileSync(f, "utf-8")
          .split("\n")
          .map((line, i) => [line, i + 1] as const)
          .filter(([line]) => /\bnis[\s-]?2\b/i.test(line))
          .map(([line, n]) => `${relative(ROOT, f)}:${n}: ${line.trim().slice(0, 100)}`),
      );
    expect(hits).toEqual([]);
  });
});
