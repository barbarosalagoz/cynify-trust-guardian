/**
 * /tarama, the free scan (18 September 2026): the Founder's copy, the DM
 * template's five intake fields in order plus name and e-mail, the hand-set
 * "ilk 10 firma" counter, and a submission that reaches the demo-request
 * function with the five answers and the campaign on it.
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
  it("shows the Founder's copy: title, lead, three questions, the output line and the counter, in Turkish even for an EN visitor", () => {
    renderPage("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ücretsiz AB hazırlık taraması");
    expect(screen.getByText("Sitenize ve satış kanallarınıza AB'deki bir müşterinin gözüyle bakıyoruz.")).toBeInTheDocument();
    const questions = screen.getByTestId("free-scan-questions").querySelectorAll("li");
    expect(questions).toHaveLength(3);
    expect(questions[2]).toHaveTextContent("Bir AB alıcısı tedarikçi anketi gönderse elinizde cevap var mı?");
    expect(screen.getByTestId("free-scan-output")).toHaveTextContent(
      "Sonucu 3 iş günü içinde tek sayfalık bir özet olarak gönderiyoruz. Ücret yok, taahhüt yok.",
    );
    expect(screen.getByTestId("free-scan-counter")).toHaveTextContent(`İlk ${FREE_SCAN_CAPACITY} firma`);
    expect(document.body).not.toHaveTextContent(/DRAFT|taslak/i);
  });

  it("asks the template's five fields in order, then name and e-mail; field 5 is an unchecked checkbox", () => {
    renderPage();
    const form = screen.getByTestId("free-scan-form");
    const intake = [...form.querySelectorAll("[data-intake]")];
    expect(intake.map((el) => el.getAttribute("data-intake"))).toEqual(["1", "2", "3", "4", "5"]);
    expect(intake[0]).toHaveTextContent(FREE_SCAN_COPY.fields.site);
    expect(intake[1]).toHaveTextContent(FREE_SCAN_COPY.fields.markets);
    expect(intake[2]).toHaveTextContent(FREE_SCAN_COPY.fields.aiUses);
    expect(intake[3]).toHaveTextContent(FREE_SCAN_COPY.fields.asked);
    const stats = intake[4].querySelector("input") as HTMLInputElement;
    expect(stats.type).toBe("checkbox");
    expect(stats.checked).toBe(false);
    // Name and e-mail come after the five.
    const name = screen.getByLabelText(FREE_SCAN_COPY.fields.fullName);
    expect(intake[4].compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByLabelText(FREE_SCAN_COPY.fields.workEmail)).toBeInTheDocument();
  });

  const fillFive = () => {
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.site), { target: { value: "ornek.com" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.markets), {
      target: { value: "Almanya ve Hollanda;\nkendi sitemiz ve Amazon" },
    });
    fireEvent.click(screen.getByLabelText("Sohbet botu"));
    fireEvent.click(screen.getByLabelText("Görsel"));
    fireEvent.click(screen.getByLabelText(FREE_SCAN_COPY.fields.no));
  };

  it("submits to demo-request as a free-scan lead with the five answers and the first-touch UTM", async () => {
    captureUtm("?utm_source=onepager&utm_campaign=eylul");
    renderPage();
    fillFive();
    fireEvent.click(screen.getByLabelText(FREE_SCAN_COPY.fields.stats));
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.fullName), { target: { value: "Ayşe Yılmaz" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.workEmail), { target: { value: "ayse@ornek.com" } });
    fireEvent.pointerDown(screen.getByTestId("free-scan-form"));
    fireEvent.click(await screen.findByTestId("turnstile"));
    fireEvent.click(screen.getByRole("button", { name: FREE_SCAN_COPY.submit }));

    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    const [fn, { body }] = invoke.mock.calls[0];
    expect(fn).toBe("demo-request");
    expect(body).toMatchObject({
      formType: "contact",
      serviceInterest: "free-scan",
      fullName: "Ayşe Yılmaz",
      workEmail: "ayse@ornek.com",
      company: "ornek.com", // the function requires a company; the template does not ask for one
      consent: true,
      website: "", // the honeypot stays empty; the site address travels as company and in the message
      turnstileToken: "tok",
    });
    expect(body.message).toBe(
      [
        "[free-scan]",
        "1. Site: ornek.com",
        "2. Ülkeler ve kanal: Almanya ve Hollanda; kendi sitemiz ve Amazon",
        "3. Yapay zekâ kullanımı: Sohbet botu, Görsel",
        "4. AB alıcısı ya da pazaryeri sordu mu: hayır",
        "5. Toplu istatistik izni: evet",
        "UTM: utm_source=onepager utm_campaign=eylul",
      ].join("\n"),
    );
    expect(await screen.findByTestId("free-scan-done")).toHaveTextContent("3 iş günü");
  });

  it("records the statistics permission as no when the box is left unchecked", async () => {
    renderPage();
    fillFive();
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.fullName), { target: { value: "Ayşe Yılmaz" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.workEmail), { target: { value: "ayse@ornek.com" } });
    fireEvent.pointerDown(screen.getByTestId("free-scan-form"));
    fireEvent.click(await screen.findByTestId("turnstile"));
    fireEvent.click(screen.getByRole("button", { name: FREE_SCAN_COPY.submit }));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke.mock.calls[0][1].body.message).toContain("5. Toplu istatistik izni: hayır");
    expect(invoke.mock.calls[0][1].body.message).toContain("UTM: yok");
  });

  it("does not submit until the required answers are there", async () => {
    renderPage();
    fireEvent.pointerDown(screen.getByTestId("free-scan-form"));
    fireEvent.click(await screen.findByTestId("turnstile"));
    const submit = screen.getByRole("button", { name: FREE_SCAN_COPY.submit });
    fireEvent.click(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(FREE_SCAN_COPY.errors.site);
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.site), { target: { value: "ornek.com" } });
    fireEvent.change(screen.getByLabelText(FREE_SCAN_COPY.fields.markets), { target: { value: "Almanya, Etsy" } });
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent(FREE_SCAN_COPY.errors.aiUses);
    fireEvent.click(screen.getByLabelText("Çeviri"));
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent(FREE_SCAN_COPY.errors.asked);
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe("free scan lead message", () => {
  it("marks a waiting-list submission", () => {
    expect(
      buildFreeScanMessage({ site: "a.com", markets: "DE", aiUses: ["Reklam"], asked: true, statsConsent: false, utm: "", waitlist: true }),
    ).toContain("[free-scan]\n[waitlist]\n1. Site: a.com");
  });
});
