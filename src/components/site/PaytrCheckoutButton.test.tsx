/**
 * Test payment #2 (5 Sep 2026): the buyer typed a gmail address, the browser
 * submitted an autofilled company address, and the confirmation "never
 * arrived". The checkout must echo the address it is about to submit — before
 * the payment step and above the iframe — so a wrong address is visible while
 * it can still be corrected.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/db", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));

import { PaytrCheckoutButton } from "./PaytrCheckoutButton";

const renderTr = () => {
  localStorage.setItem("cynify_lang", "tr");
  render(
    <LanguageProvider>
      <PaytrCheckoutButton sku="quick-check" />
    </LanguageProvider>,
  );
};

beforeEach(() => {
  localStorage.clear();
  invoke.mockReset();
});

describe("PaytrCheckoutButton echoes the delivery address", () => {
  it("shows the typed e-mail before the payment step and sends exactly that address", async () => {
    invoke.mockResolvedValue({ data: { token: "tok_123", merchant_oid: "CYNQCX", test_mode: true }, error: null });
    renderTr();

    fireEvent.click(screen.getByTestId("paytr-buy-quick-check"));
    expect(screen.queryByTestId("paytr-deliver-to")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/E-posta/), { target: { value: "buyer+paytr@example.com" } });
    expect(screen.getByTestId("paytr-deliver-to")).toHaveTextContent("buyer+paytr@example.com");

    fireEvent.click(screen.getByTestId("paytr-start-quick-check"));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke).toHaveBeenCalledWith("paytr-token", {
      body: { sku: "quick-check", email: "buyer+paytr@example.com", name: undefined, lang: "tr" },
    });

    // Above the iframe, the same address is still on screen.
    const frame = await screen.findByTitle("PayTR güvenli ödeme");
    expect(frame).toHaveAttribute("src", "https://www.paytr.com/odeme/guvenli/tok_123");
    expect(screen.getByTestId("paytr-deliver-to")).toHaveTextContent("buyer+paytr@example.com");
    expect(screen.getByText(/Test modu/)).toBeInTheDocument();
  });

  it("shows the VAT-inclusive total before payment", () => {
    renderTr();
    fireEvent.click(screen.getByTestId("paytr-buy-quick-check"));
    expect(screen.getByText(/Toplam: ₺5\.880 \(KDV dâhil\)/)).toBeInTheDocument();
  });
});
