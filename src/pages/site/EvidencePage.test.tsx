/**
 * The evidence page exists to show artefacts rather than assert a claim
 * (site audit E-2). These tests guard the properties that make it worth
 * having: the three-state mapping is genuinely rendered as three states, the
 * "not established" cell is not dressed up as a citation, both locales carry
 * real content, and the no-legal-advice position stays on the page.
 */
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";
import { siteCopy } from "@/i18n/site";

vi.mock("@/components/site/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import EvidencePage from "./EvidencePage";

const renderPage = (lang: "tr" | "en") => {
  localStorage.setItem("cynify_lang", lang);
  render(
    <MemoryRouter>
      <LanguageProvider>
        <EvidencePage />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
});

describe("Evidence page", () => {
  it.each(["tr", "en"] as const)("renders the page heading and all three artefacts (%s)", (lang) => {
    renderPage(lang);
    const e = siteCopy[lang].evidence;

    expect(screen.getByRole("heading", { level: 1, name: e.title })).toBeInTheDocument();
    for (const label of [e.artefact1Label, e.artefact2Label, e.artefact3Label]) {
      expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    }
  });

  it.each(["tr", "en"] as const)(
    "renders the mapping table with an unresolved cell shown as unresolved (%s)",
    (lang) => {
      renderPage(lang);
      const e = siteCopy[lang].evidence;

      const table = screen.getByRole("table");
      const unresolved = lang === "en" ? "Requires legal review" : "Hukuki inceleme gerektirir";

      // Present, and rendered in the bracketed "no article established" form
      // rather than looking like a citation.
      const cells = within(table).getAllByText(`— ${unresolved} —`);
      expect(cells.length).toBeGreaterThan(0);

      // A real citation in the same table is NOT given that treatment.
      const cited = e.artefact2Rows[0][1];
      expect(within(table).getByText(cited)).toBeInTheDocument();
      expect(within(table).queryByText(`— ${cited} —`)).toBeNull();
    },
  );

  it("keeps the no-legal-advice position on the page, not in a footer", () => {
    renderPage("en");
    const e = siteCopy.en.evidence;

    expect(screen.getByRole("heading", { name: e.honestyTitle })).toBeInTheDocument();
    expect(screen.getByText(e.honestyBody)).toBeInTheDocument();
    const body = e.honestyBody.toLowerCase();
    expect(body).toContain("nothing here is legal advice");
    expect(body).toContain("not an auditor");
    expect(body).toContain("legal counsel");
  });

  it("links onward to the report and to contact", () => {
    renderPage("en");
    const e = siteCopy.en.evidence;

    expect(screen.getByRole("link", { name: e.ctaPrimary })).toHaveAttribute("href", "/expert-report");
    expect(screen.getByRole("link", { name: e.ctaSecondary })).toHaveAttribute("href", "/contact");
  });

  it("carries genuinely distinct copy in each locale", () => {
    // Guards the silent i18n failure: English falling through and shipping as
    // if it were a translation.
    const tr = siteCopy.tr.evidence;
    const en = siteCopy.en.evidence;

    expect(tr.title).not.toEqual(en.title);
    expect(tr.honestyBody).not.toEqual(en.honestyBody);
    expect(tr.principles).toHaveLength(en.principles.length);
    expect(tr.artefact1Items).toHaveLength(en.artefact1Items.length);
    expect(tr.title.toLowerCase()).toContain("savunulabilir");
  });

  it("quotes the citation basis note including its not-a-legal-opinion clause", () => {
    renderPage("en");
    const quote = siteCopy.en.evidence.artefact3Quote;

    expect(screen.getByText(quote)).toBeInTheDocument();
    expect(quote).toContain("C(2026) 5054");
    expect(quote.toLowerCase()).toContain("not a legal opinion");
  });
});
