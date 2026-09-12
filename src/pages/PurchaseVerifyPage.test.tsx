/**
 * The hidden live-verification page: key-gated, noindex, unlisted, and
 * nothing more than the ordinary checkout for the ₺10 SKU.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { LanguageProvider } from "@/contexts/LanguageContext";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/integrations/supabase/db", () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock("@/components/security/TurnstileWidget", () => ({ default: () => null }));

import PurchaseVerifyPage from "./PurchaseVerifyPage";
import { articles } from "@/data/articles";
import { seoRoutes, sitemapXml } from "../../scripts/seo-routes.mjs";

const renderAt = (url: string) => {
  localStorage.setItem("cynify_lang", "en"); // the verify page is Turkish regardless of locale
  render(
    <MemoryRouter initialEntries={[url]}>
      <LanguageProvider>
        <PurchaseVerifyPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  document.head.querySelectorAll('meta[name="robots"]').forEach((m) => m.remove());
});

describe("/purchase/verify", () => {
  it("renders the live-check checkout when a key is present and marks itself noindex", () => {
    renderAt("/purchase/verify?key=k-1234567890abcdef");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Canlı doğrulama");
    expect(screen.getByTestId("paytr-buy-live-check")).toBeInTheDocument();
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, nofollow");
  });

  it("renders no checkout without a key", () => {
    renderAt("/purchase/verify");
    expect(screen.getByTestId("verify-missing-key")).toBeInTheDocument();
    expect(screen.queryByTestId("paytr-buy-live-check")).not.toBeInTheDocument();
  });

  it("is routed but unlisted: not in the sitemap, the prerender list or the site copy", () => {
    const root = resolve(__dirname, "../..");
    expect(readFileSync(resolve(root, "src/App.tsx"), "utf-8")).toContain('path="/purchase/verify"');
    expect(sitemapXml(seoRoutes(articles))).not.toContain("purchase/verify"); // generates dist/sitemap.xml
    expect(readFileSync(resolve(root, "scripts/seo-routes.mjs"), "utf-8")).not.toContain("purchase/verify");
    expect(readFileSync(resolve(root, "src/i18n/site.ts"), "utf-8")).not.toContain("purchase/verify");
  });
});
