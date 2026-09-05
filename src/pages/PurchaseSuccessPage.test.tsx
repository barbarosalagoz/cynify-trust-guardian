/**
 * Test payment #2 (5 Sep 2026): the success page showed the previous order's
 * reference. Whatever the redirect carried, the page must display exactly the
 * reference in its own URL — from our ?oid= or from a PayTR-appended
 * merchant_oid — and say so honestly when there is none.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import PurchaseSuccessPage from "./PurchaseSuccessPage";
import PurchaseFailedPage from "./PurchaseFailedPage";

const renderAt = (path: string, Page: () => JSX.Element) => {
  localStorage.setItem("cynify_lang", "tr");
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <Page />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => localStorage.clear());

describe("purchase result pages show the reference from their own URL", () => {
  it("success page reads our ?oid=", () => {
    renderAt("/purchase/success?oid=CYNQCNEW111", PurchaseSuccessPage);
    expect(screen.getByText("CYNQCNEW111")).toBeInTheDocument();
  });

  it("success page falls back to a PayTR-appended merchant_oid", () => {
    renderAt("/purchase/success?merchant_oid=CYNQCNEW222", PurchaseSuccessPage);
    expect(screen.getByText("CYNQCNEW222")).toBeInTheDocument();
  });

  it("success page prefers our oid when both are present and never shows another order", () => {
    renderAt("/purchase/success?oid=CYNQCNEW333&merchant_oid=CYNQCOLD000", PurchaseSuccessPage);
    expect(screen.getByText("CYNQCNEW333")).toBeInTheDocument();
    expect(screen.queryByText("CYNQCOLD000")).not.toBeInTheDocument();
  });

  it("success page says so when the URL carries no reference", () => {
    renderAt("/purchase/success", PurchaseSuccessPage);
    expect(screen.getByText(/Sipariş referansı görüntülenemiyor/)).toBeInTheDocument();
  });

  it("failed page reads oid or merchant_oid", () => {
    renderAt("/purchase/failed?merchant_oid=CYNQCFAIL44", PurchaseFailedPage);
    expect(screen.getByText("CYNQCFAIL44")).toBeInTheDocument();
  });
});
