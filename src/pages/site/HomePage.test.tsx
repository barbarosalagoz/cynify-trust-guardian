/**
 * Phase 3: the homepage renders the selected hero variant in the visitor's
 * language, remembers it for the session, and the primary CTA leads to the
 * free mini test.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { HERO_COPY, HERO_STORAGE_KEY } from "@/lib/hero";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/site/WebinarHomeSection", () => ({ default: () => null }));

import HomePage from "./HomePage";

const renderHome = (lang: "tr" | "en", search = "") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <MemoryRouter initialEntries={[`/${search}`]}>
      <LanguageProvider>
        <HomePage />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  (window as unknown as { dataLayer?: unknown[] }).dataLayer = [];
});

describe("HomePage hero", () => {
  it("renders variant 1 by default in Turkish and remembers it", () => {
    renderHome("tr");
    expect(screen.getByTestId("hero")).toHaveAttribute("data-hero-variant", "1");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO_COPY[1].tr.headline);
    expect(screen.getByTestId("hero-proof")).toHaveTextContent("59 kontrol");
    expect(sessionStorage.getItem(HERO_STORAGE_KEY)).toBe("1");
  });

  it("renders variant 2 by default in English", () => {
    renderHome("en");
    expect(screen.getByTestId("hero")).toHaveAttribute("data-hero-variant", "2");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO_COPY[2].en.headline);
    expect(sessionStorage.getItem(HERO_STORAGE_KEY)).toBe("2");
  });

  it("?hero=2 and ?hero=3 switch the variant, in English too", () => {
    renderHome("en", "?hero=2");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO_COPY[2].en.headline);
    expect(screen.getByText(HERO_COPY[2].en.subline)).toBeInTheDocument();
    expect(sessionStorage.getItem(HERO_STORAGE_KEY)).toBe("2");
  });

  it("primary CTA goes to the free mini test and records the click with the variant", () => {
    renderHome("tr", "?hero=3");
    const cta = screen.getByTestId("hero-cta-mini-test");
    expect(cta).toHaveAttribute("href", "/mini-test");
    expect(cta).toHaveTextContent(HERO_COPY[3].tr.ctaPrimary);
    fireEvent.click(cta);
    const dl = (window as unknown as { dataLayer: Array<Record<string, unknown>> }).dataLayer;
    expect(dl.find((e) => e.event === "hero_cta_click")).toMatchObject({ hero_variant: 3, lang: "tr" });
  });
});
