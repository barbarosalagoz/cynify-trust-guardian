/**
 * Phase 2 A4 regression guards.
 *
 * Until 6 September 2026 the signed-in dashboard rendered invented
 * governance figures from demo scaffolding whenever the (never deployed)
 * Rust backend was unreachable. These tests pin the replacement: an honest
 * account page, admin tiles only for superadmins, and no fabricated
 * identities or demo modules anywhere under src/.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { LanguageProvider } from "@/contexts/LanguageContext";

const role = vi.hoisted(() => ({ isSuperadmin: false }));
vi.mock("@/hooks/useUserRole", () => ({
  useUserRole: () => ({
    loading: false,
    roles: role.isSuperadmin ? ["user", "superadmin"] : ["user"],
    isSuperadmin: role.isSuperadmin,
    isAdmin: role.isSuperadmin,
    userId: "u1",
    email: "founder@cynify.io",
  }),
}));
vi.mock("@/contexts/OrganizationContext", () => ({
  useOrganization: () => ({ currentOrganization: { name: "Örnek Teknoloji A.Ş.", slug: "ornek" } }),
}));

import DashboardPage from "./DashboardPage";

const renderPage = (lang: "tr" | "en") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <MemoryRouter>
      <LanguageProvider>
        <DashboardPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  role.isSuperadmin = false;
  localStorage.clear();
});

describe("workspace dashboard tells the truth", () => {
  it("states what the workspace holds and how reports are delivered (EN)", () => {
    renderPage("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your workspace");
    expect(screen.getByText(/holds your account for Örnek Teknoloji A\.Ş\./)).toBeInTheDocument();
    expect(screen.getAllByText(/within 3 business days/).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Article 50 Quick Check/ })).toHaveAttribute(
      "href",
      "/services/article50-quick-check",
    );
    expect(screen.queryByTestId("workspace-admin")).toBeNull();
  });

  it("uses the yapay zekâ spelling and the 3 iş günü promise (TR)", () => {
    renderPage("tr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Çalışma alanınız");
    expect(screen.getByText(/3 iş günü içinde PDF olarak/)).toBeInTheDocument();
    expect(screen.getByText(/yapay zekâ temas noktalarınız/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\bAI'/);
  });

  it("shows the admin tiles to superadmins only", () => {
    role.isSuperadmin = true;
    renderPage("en");
    const admin = screen.getByTestId("workspace-admin");
    expect(admin).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Purchases/ })).toHaveAttribute("href", "/app/admin/purchases");
    expect(screen.getByRole("link", { name: /Leads/ })).toHaveAttribute("href", "/app/admin/leads");
  });

  it("never shows a number it cannot back", () => {
    renderPage("en");
    for (const phrase of ["Active workflows", "Verified evidence", "Open risks", "jobs tracked", "Demo"]) {
      expect(screen.queryByText(new RegExp(phrase))).toBeNull();
    }
  });
});

describe("demo scaffolding is gone from the tree", () => {
  const root = path.resolve(__dirname, "../../..");
  const removed = [
    "src/data/automationDemoData.ts",
    "src/data/governanceDemoData.ts",
    "src/hooks/useAutomationHooks.ts",
    "src/hooks/useApiHooks.ts",
    "src/lib/api.ts",
    "src/types/domain.ts",
    "src/pages/SelfServiceSignUpPage.tsx",
    "src/pages/app/WorkflowsPage.tsx",
    "src/pages/app/JobsPage.tsx",
    "src/pages/app/EvidencePage.tsx",
    "src/pages/app/AuditLogsPage.tsx",
    "src/pages/app/SecurityIncidentsPage.tsx",
  ];

  it("deleted modules stay deleted", () => {
    for (const rel of removed) expect(existsSync(path.join(root, rel)), rel).toBe(false);
  });

  it("no fabricated identity or demo figure survives under src/", () => {
    const banned = [
      "Demo Workspace",
      "dentalexcellence",
      "Deniz Yıldırım",
      "deniz@cynify.io",
      "Istanbul Dental Excellence",
      "Professional Plan",
      "automationDemoData",
      "governanceDemoData",
      "nis2_compliance",
    ];
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) {
          walk(full);
          continue;
        }
        if (!/\.(ts|tsx|json|md)$/.test(entry) || full.endsWith("DashboardPage.test.tsx")) continue;
        const text = readFileSync(full, "utf8");
        for (const b of banned) if (text.includes(b)) hits.push(`${path.relative(root, full)}: ${b}`);
      }
    };
    walk(path.join(root, "src"));
    expect(hits).toEqual([]);
  });
});
