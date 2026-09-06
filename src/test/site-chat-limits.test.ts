/**
 * site-chat spend controls (7 September 2026): per-IP short window, per-IP
 * day, and a global daily cap of 600 answered messages, all checked before
 * the model is called, all answered with the degraded fallback the client
 * already handles.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = readFileSync(resolve(__dirname, "../../supabase/functions/site-chat/index.ts"), "utf-8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");

describe("site-chat rate limits", () => {
  it("keeps the per-IP limits (12 per 10 min, 100 per day)", () => {
    expect(SRC).toMatch(/"site-chat:10m",\s*ip,\s*12,\s*10 \* 60/);
    expect(SRC).toMatch(/"site-chat:day",\s*ip,\s*100,\s*24 \* 60 \* 60/);
  });

  it("adds a global daily cap of 600 on a shared bucket, before the model call", () => {
    expect(SRC).toContain("const SITE_CHAT_GLOBAL_DAILY_CAP = 600;");
    expect(SRC).toMatch(/"site-chat:global",\s*"all",\s*SITE_CHAT_GLOBAL_DAILY_CAP,\s*24 \* 60 \* 60/);
    const handler = SRC.indexOf("Deno.serve(");
    const cap = SRC.indexOf('"site-chat:global"', handler);
    const modelCall = SRC.indexOf("await callAnthropic(", handler);
    expect(cap).toBeGreaterThan(handler);
    expect(modelCall).toBeGreaterThan(cap);
  });

  it("answers the cap with the same degraded 429 the client handles", () => {
    const start = SRC.indexOf("const globalAllowed");
    const block = SRC.slice(start, SRC.indexOf("} catch (error)", start));
    expect(block).toContain('error: "rate_limited"');
    expect(block).toContain("degraded: true");
    expect(block).toContain("site_chat_global_daily_cap_reached");
  });
});
