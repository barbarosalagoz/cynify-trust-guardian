/**
 * Phase 2 C (6 September 2026): the delivery/refund and distance-sales pages
 * must carry their own title, description and <html lang>, in the language
 * their path implies. They used to inherit the homepage head.
 */
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import DeliveryRefundPage from "@/pages/DeliveryRefundPage";
import DistanceSalesPage from "@/pages/DistanceSalesPage";

const renderAt = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <Routes>
          <Route path="/delivery-and-refund" element={<DeliveryRefundPage />} />
          <Route path="/tr/teslimat-ve-iade-kosullari" element={<DeliveryRefundPage />} />
          <Route path="/distance-sales-agreement" element={<DistanceSalesPage />} />
          <Route path="/tr/mesafeli-satis-sozlesmesi" element={<DistanceSalesPage />} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  document.title = "Cynify | homepage";
  document.documentElement.lang = "tr";
});

describe("LegalPage head", () => {
  it("English delivery page: English title, description and lang", async () => {
    localStorage.setItem("cynify_lang", "tr"); // stored preference must not win over the path
    renderAt("/delivery-and-refund");
    await waitFor(() => expect(document.title).toBe("Delivery and Refund Terms | Cynify"));
    expect(document.documentElement.lang).toBe("en");
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "Cynify delivery and refund policy for digital services.",
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Delivery and Refund Terms");
  });

  it("Turkish distance-sales page: Turkish title and lang", async () => {
    localStorage.setItem("cynify_lang", "en");
    renderAt("/tr/mesafeli-satis-sozlesmesi");
    await waitFor(() => expect(document.title).toBe("Mesafeli Satış Sözleşmesi | Cynify"));
    expect(document.documentElement.lang).toBe("tr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Mesafeli Satış Sözleşmesi");
  });
});
