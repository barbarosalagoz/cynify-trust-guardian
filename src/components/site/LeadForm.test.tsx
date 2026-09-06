/**
 * Phase 2 C (6 September 2026): the lead form loads Turnstile only once the
 * visitor engages with it, and echoes the reply address before submit and on
 * the confirmation.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/db", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));
vi.mock("@/components/security/TurnstileWidget", () => {
  function TurnstileStub({ onTokenChange }: { onTokenChange: (t: string | null) => void }) {
    useEffect(() => onTokenChange("ts_tok"), [onTokenChange]);
    return <div data-testid="turnstile-stub" />;
  }
  return { default: TurnstileStub, getTurnstileMessage: () => "wait" };
});

import LeadForm from "./LeadForm";

const renderForm = (lang: "tr" | "en") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <LanguageProvider>
      <LeadForm interest="General enquiry" withMessage />
    </LanguageProvider>,
  );
};

beforeEach(() => {
  localStorage.clear();
  invoke.mockReset();
});

describe("LeadForm", () => {
  it("does not mount Turnstile until the visitor engages with the form", () => {
    renderForm("tr");
    expect(screen.queryByTestId("turnstile-stub")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { type: "submit" } as never)).toBeDisabled();
    fireEvent.focus(screen.getByLabelText(/E-posta|Email|e-posta/i));
    expect(screen.getByTestId("turnstile-stub")).toBeInTheDocument();
  });

  it("echoes the reply address before submit and on the confirmation (EN)", async () => {
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    renderForm("en");
    const email = screen.getByLabelText(/e-?mail/i);
    fireEvent.focus(email);
    expect(screen.queryByTestId("lead-reply-to")).not.toBeInTheDocument();
    fireEvent.change(email, { target: { value: "lead@example.com" } });
    expect(screen.getByTestId("lead-reply-to")).toHaveTextContent("We will reply to: lead@example.com");

    fireEvent.change(screen.getByLabelText(/name|ad/i), { target: { value: "Test Person" } });
    fireEvent.change(screen.getByLabelText(/company|şirket|kurum/i), { target: { value: "Example Ltd" } });
    fireEvent.click(screen.getByRole("button", { type: "submit" } as never));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke.mock.calls[0][1].body.workEmail).toBe("lead@example.com");
    expect(await screen.findByTestId("lead-reply-to")).toHaveTextContent("lead@example.com");
  });

  it("uses the Turkish echo label in Turkish", () => {
    renderForm("tr");
    const email = screen.getByLabelText(/e-posta/i);
    fireEvent.change(email, { target: { value: "x@y.co" } });
    expect(screen.getByTestId("lead-reply-to")).toHaveTextContent("Yanıtımız şu adrese gidecek: x@y.co");
  });
});
