/**
 * Phase 2 B3 (M-1): the admin Leads page and the grants must agree.
 *
 * The page selects every column and updates exactly four review fields; the
 * migration grants exactly those. If either side changes, this fails before
 * the live database can drift again.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../..");
const MIGRATION = readFileSync(
  resolve(ROOT, "supabase/migrations/20260906123000_lead_submissions_admin_grants.sql"),
  "utf-8",
).replace(/^\s*--.*$/gm, "");
const PAGE = readFileSync(resolve(ROOT, "src/pages/app/LeadsPage.tsx"), "utf-8");

const REVIEW_COLUMNS = ["lead_status", "reviewed_at", "reviewed_by", "internal_notes"];

describe("lead_submissions admin grants (M-1)", () => {
  it("grants authenticated SELECT plus UPDATE on exactly the review columns", () => {
    expect(MIGRATION).toMatch(/revoke all on table public\.lead_submissions from authenticated/);
    expect(MIGRATION).toMatch(/grant select on table public\.lead_submissions to authenticated/);
    const grant = MIGRATION.match(/grant update \(([^)]+)\)\s+on table public\.lead_submissions to authenticated/);
    expect(grant, "column-scoped update grant").not.toBeNull();
    const cols = grant![1].split(",").map((c) => c.trim()).sort();
    expect(cols).toEqual([...REVIEW_COLUMNS].sort());
    // No table-wide UPDATE for browsers.
    expect(MIGRATION).not.toMatch(/grant (select, )?update on table public\.lead_submissions to authenticated/);
  });

  it("keeps the superadmin RLS policies for select and update", () => {
    for (const policy of ["Superadmins can read lead submissions", "Superadmins can update lead submissions"]) {
      expect(MIGRATION).toContain(`create policy "${policy}"`);
    }
    expect(MIGRATION).toMatch(/enable row level security/);
    expect((MIGRATION.match(/has_role\(auth\.uid\(\), 'superadmin'::app_role\)/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it("the Leads page writes only those columns", () => {
    const patches = [...PAGE.matchAll(/updateLead\([^,]+,\s*\{([^}]+)\}/g)].map((m) => m[1]);
    expect(patches.length).toBeGreaterThan(0);
    const written = new Set<string>();
    for (const p of patches) for (const key of p.matchAll(/([a-z_]+)\s*:/g)) written.add(key[1]);
    for (const col of written) expect(REVIEW_COLUMNS, `page writes ${col}`).toContain(col);
  });
});
