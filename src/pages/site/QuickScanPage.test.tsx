/**
 * Phase 3: starting the mini test records mini_test_started with the hero
 * variant the visitor saw on the homepage (or "none").
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { HERO_STORAGE_KEY } from "@/lib/hero";
import { siteCopy } from "@/i18n/site";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import QuickScanPage from "./QuickScanPage";

type DL = Array<Record<string, unknown>>;
const dataLayer = () => (window as unknown as { dataLayer: DL }).dataLayer;

const start = (lang: "tr" | "en") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <MemoryRouter initialEntries={["/mini-test"]}>
      <LanguageProvider>
        <QuickScanPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: new RegExp(siteCopy[lang].quickScan.start) }));
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  (window as unknown as { dataLayer?: unknown[] }).dataLayer = [];
});

describe("mini_test_started", () => {
  it("carries the hero variant seen this session", () => {
    sessionStorage.setItem(HERO_STORAGE_KEY, "2");
    start("tr");
    expect(dataLayer().find((e) => e.event === "mini_test_started")).toMatchObject({ hero_variant: 2, lang: "tr" });
  });

  it('carries "none" when the visitor never saw the homepage hero', () => {
    start("en");
    expect(dataLayer().find((e) => e.event === "mini_test_started")).toMatchObject({ hero_variant: "none", lang: "en" });
  });
});
