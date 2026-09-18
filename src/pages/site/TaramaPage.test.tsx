/**
 * /tarama, the free scan (18 September 2026): three questions, what comes
 * back, five intake fields, the hand-set "ilk 10 firma" counter, and a
 * submission that reaches the demo-request function with the campaign on it.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { FREE_SCAN_CAPACITY, FREE_SCAN_COPY, buildFreeScanMessage, freeScanPlacesLeft } from "@/lib/freeScan";
import { captureUtm } from "@/lib/utm";

const invoke = vi.fn(async (_fn: string, _options: { body: Record<string, unknown> }) => ({ error: null }));
vi.mock("@/integrations/supabase/db", () => ({
  supabase: {
    functions: { invoke: (fn: string, options: { body: Record<string, unknown> }) => invoke(fn, options) },
  },
}));
vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/security/TurnstileWidget", () => ({
  default: ({ onTokenChange }: { onTokenChange: (t: string | null) => void }) => (
    <button type="button" data-testid="turnstile" onClick={() => onTokenChange("tok")}>
      verify
    </button>
  ),
  getTurnstileMessage: () => "turnstile",
}));

import TaramaPage from "./TaramaPage";

const renderPage = (lang: "tr" | "en" = "tr") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <MemoryRouter initialEntries={["/tarama"]}>
      <LanguageProvider>
        <TaramaPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  invoke.mockClear();
});

describe("free scan counter", () => {
  it("is arithmetic on two hand-set numbers and never goes below zero", () => {
    expect(FREE_SCAN_CAPACITY).toBe(10);
    expect(freeScanPlacesLeft(0, 10)).toBe(10);
    expect(freeScanPlacesLeft(3, 10)).toBe(7);
    expect(freeScanPlacesLeft(12, 10)).toBe(0);
    expect(freeScanPlacesLeft(-2, 10)).toBe(10);
  });
});

describe("TaramaPage", () => {
  it("shows three questions, the three-business-day summary and the counter, in Turkish even for an EN visitor", () => {
    renderPage("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ücretsiz tarama");
    expect(screen.getByTestId("free-scan-questions").querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByText(FREE_SCAN_COPY.backBody)).toHaveTextContent(/Üç iş günü.*bir sayfalık özet/);
    expect(screen.getByTestId("free-scan-counter")).toHaveTextContent(`İlk ${FREE_SCAN_CAPACITY} firma`);
  });

  it("has exactly five intake fields", () => {
    renderPage();
    const form = screen.getByTestId("free-scan-form");
    expect(form.querySelectorAll('input:not([tabindex="-1"]), select')).toHaveLength(5);
  });

  it("submits to demo-request as a free-scan lead with the site, the channel and the first-touch UTM", async () => {
    captureUtm("?utm_source=onepager&utm_campaign=eylul");
    renderPage();
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.fullName), { target: { value: "Ayşe Yılmaz" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.workEmail), { target: { value: "ayse@ornek.com" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.company), { target: { value: "Örnek Tekstil" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.site), { target: { value: "ornek.com" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.channel), { target: { value: "marketplace" } });
    fireEvent.pointerDown(screen.getByTestId("free-scan-form"));
    fireEvent.click(await screen.findByTestId("turnstile"));
    fireEvent.click(screen.getByRole("button", { name: FREE_SCAN_COPY.submit }));

    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    const [fn, { body }] = invoke.mock.calls[0];
    expect(fn).toBe("demo-request");
    expect(body).toMatchObject({
      formType: "contact",
      serviceInterest: "free-scan",
      organizationType: "marketplace",
      company: "Örnek Tekstil",
      workEmail: "ayse@ornek.com",
      consent: true,
      website: "", // the honeypot stays empty; the site address travels in the message
      turnstileToken: "tok",
    });
    expect(body.message).toContain("Site: ornek.com");
    expect(body.message).toContain("Kanal: Pazaryerinden");
    expect(body.message).toContain("UTM: utm_source=onepager utm_campaign=eylul");
    expect(await screen.findByTestId("free-scan-done")).toHaveTextContent("Üç iş günü");
  });

  it("does not submit without a site address or a channel", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.fullName), { target: { value: "Ayşe Yılmaz" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.workEmail), { target: { value: "ayse@ornek.com" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.company), { target: { value: "Örnek" } });
    fireEvent.pointerDown(screen.getByTestId("free-scan-form"));
    fireEvent.click(await screen.findByTestId("turnstile"));
    fireEvent.click(screen.getByRole("button", { name: FREE_SCAN_COPY.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(FREE_SCAN_COPY.errors.site);
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe("free scan lead message", () => {
  it("marks a waiting-list submission and says when there was no campaign", () => {
    expect(buildFreeScanMessage({ site: "a.com", channelLabel: "K", utm: "", waitlist: true })).toBe(
      "[free-scan]\n[waitlist]\nSite: a.com\nKanal: K\nUTM: yok",
    );
  });
});
