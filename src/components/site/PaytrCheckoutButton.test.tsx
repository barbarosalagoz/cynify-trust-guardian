/**
 * Test payment #2 (5 Sep 2026): the buyer typed a gmail address, the browser
 * submitted an autofilled company address, and the confirmation "never
 * arrived". The checkout must echo the address it is about to submit — before
 * the payment step and above the iframe — so a wrong address is visible while
 * it can still be corrected.
 *
 * Phase 2 B2 (6 Sep 2026): the token request carries a Turnstile token bound
 * to the paytr_checkout action, and the hidden live-check SKU passes its
 * verification key through.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/db", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));

// Stand-in for the Cloudflare widget: hands over a token on mount unless the
// test says otherwise, and records the action it was asked for.
const turnstile = vi.hoisted(() => ({ token: "ts_tok" as string | null, actions: [] as string[] }));
vi.mock("@/components/security/TurnstileWidget", () => {
  function TurnstileStub({ action, onTokenChange }: { action: string; onTokenChange: (t: string | null) => void }) {
    useEffect(() => {
      turnstile.actions.push(action);
      onTokenChange(turnstile.token);
    }, [action, onTokenChange]);
    return <div data-testid="turnstile-stub" />;
  }
  return { default: TurnstileStub };
});

import { PaytrCheckoutButton } from "./PaytrCheckoutButton";

const renderTr = (props: Partial<React.ComponentProps<typeof PaytrCheckoutButton>> = {}) => {
  localStorage.setItem("cynify_lang", "tr");
  render(
    <LanguageProvider>
      <PaytrCheckoutButton sku="quick-check" {...props} />
    </LanguageProvider>,
  );
};

beforeEach(() => {
  localStorage.clear();
  invoke.mockReset();
  turnstile.token = "ts_tok";
  turnstile.actions.length = 0;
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
      body: { sku: "quick-check", email: "buyer+paytr@example.com", name: undefined, lang: "tr", turnstileToken: "ts_tok" },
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

describe("PaytrCheckoutButton and Turnstile (M-2)", () => {
  it("renders the widget only after the buyer opens the form, bound to paytr_checkout", () => {
    renderTr();
    expect(screen.queryByTestId("turnstile-stub")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("paytr-buy-quick-check"));
    expect(screen.getByTestId("turnstile-stub")).toBeInTheDocument();
    expect(turnstile.actions).toEqual(["paytr_checkout"]);
  });

  it("does not let the buyer start without a Turnstile token", () => {
    turnstile.token = null;
    renderTr();
    fireEvent.click(screen.getByTestId("paytr-buy-quick-check"));
    fireEvent.change(screen.getByLabelText(/E-posta/), { target: { value: "buyer@example.com" } });
    expect(screen.getByTestId("paytr-start-quick-check")).toBeDisabled();
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe("hidden live-check SKU", () => {
  it("shows ₺10,00 and passes the verification key with the token request", async () => {
    invoke.mockResolvedValue({ data: { token: "tok_live", merchant_oid: "CYNXXL", test_mode: false }, error: null });
    renderTr({ sku: "live-check", verifyKey: "k-1234567890abcdef" });

    fireEvent.click(screen.getByTestId("paytr-buy-live-check"));
    expect(screen.getByText(/Toplam: ₺10,00 \(KDV dâhil\)/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/E-posta/), { target: { value: "founder@cynify.io" } });
    fireEvent.click(screen.getByTestId("paytr-start-live-check"));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke.mock.calls[0][1]).toEqual({
      body: {
        sku: "live-check",
        email: "founder@cynify.io",
        name: undefined,
        lang: "tr",
        turnstileToken: "ts_tok",
        verifyKey: "k-1234567890abcdef",
      },
    });
    expect(screen.queryByText(/Test modu/)).not.toBeInTheDocument();
  });

  it("never sends a verification key for an ordinary product", async () => {
    invoke.mockResolvedValue({ data: { token: "t", test_mode: true }, error: null });
    renderTr({ verifyKey: "should-not-leak" });
    fireEvent.click(screen.getByTestId("paytr-buy-quick-check"));
    fireEvent.change(screen.getByLabelText(/E-posta/), { target: { value: "buyer@example.com" } });
    fireEvent.click(screen.getByTestId("paytr-start-quick-check"));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke.mock.calls[0][1].body).not.toHaveProperty("verifyKey");
  });
});
