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
  it("renders the EU-exporter hero by default in Turkish and remembers it", () => {
    renderHome("tr");
    expect(screen.getByTestId("hero")).toHaveAttribute("data-hero-variant", "2");
    expect(screen.getByText("AB'ye ihracat yapan firmalar için")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO_COPY[2].tr.headline);
    expect(screen.getByText(HERO_COPY[2].tr.subline)).toBeInTheDocument();
    expect(sessionStorage.getItem(HERO_STORAGE_KEY)).toBe("2");
  });

  it("the Turkish default hero has no proof strip, no TÜİK line, and its CTA goes to /tarama", () => {
    renderHome("tr");
    expect(screen.queryByTestId("hero-proof")).toBeNull();
    expect(screen.getByTestId("hero")).not.toHaveTextContent(/TÜİK|59 kontrol|257 test/);
    const cta = screen.getByTestId("hero-cta-primary");
    expect(cta).toHaveAttribute("href", "/tarama");
    expect(cta).toHaveTextContent("Ücretsiz tarama");
    // Secondary CTA: the sample report stays in the hero.
    expect(screen.getByTestId("hero").querySelector("a[download]")).not.toBeNull();
  });

  it("?hero=1 still shows the earlier Turkish hero with its proof strip", () => {
    renderHome("tr", "?hero=1");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO_COPY[1].tr.headline);
    expect(screen.getByTestId("hero-proof")).toHaveTextContent("59 kontrol");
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

  it("the other variants' primary CTA still goes to the free mini test and records the click", () => {
    renderHome("tr", "?hero=3");
    const cta = screen.getByTestId("hero-cta-primary");
    expect(cta).toHaveAttribute("href", "/mini-test");
    expect(cta).toHaveTextContent(HERO_COPY[3].tr.ctaPrimary);
    fireEvent.click(cta);
    const dl = (window as unknown as { dataLayer: Array<Record<string, unknown>> }).dataLayer;
    expect(dl.find((e) => e.event === "hero_cta_click")).toMatchObject({ hero_variant: 3, lang: "tr" });
  });
});

describe("HomePage below the fold (EU-exporter alignment, 18 September 2026)", () => {
  it("the training block is outside the hero and carries no launch price", () => {
    renderHome("tr");
    const hero = screen.getByTestId("hero");
    const teaser = screen.getByTestId("training-teaser");
    expect(hero.contains(teaser)).toBe(false);
    expect(hero.querySelector('a[href="/egitim"]')).toBeNull();
    expect(screen.getByTestId("audience-section").querySelector('a[href="/egitim"]')).not.toBeNull();
    expect(document.body).not.toHaveTextContent(/Lansman|27\.900|Launch price/);
  });

  it("hides the Girişimler card in both languages", () => {
    renderHome("tr");
    expect(screen.getByTestId("audience-section")).not.toHaveTextContent(/Girişim|Founder Diagnostic/);
    expect(document.querySelector('a[href="/founder-diagnostic"]')).toBeNull();
  });

  it("uses the approved frameworks heading", () => {
    renderHome("tr");
    expect(
      screen.getByRole("heading", { name: "Türkiye'den AB'ye iş yapan şirketlerin karşılaştığı kurallar" }),
    ).toBeInTheDocument();
  });
});
