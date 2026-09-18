/**
 * The long-form article page renders each language at its own URL: an equal
 * byline with both authors linked, the translation line on the Turkish page,
 * one of every block type, and nothing added to <head> that the prerendered
 * head already carries (canonical, hreflang, article:*, JSON-LD).
 */
import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { AppShell } from "@/App";
import { longformArticles } from "@/data/longform";

const [piece] = longformArticles;

const renderAt = (path: string) => {
  const Router = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>;
  return render(<AppShell Router={Router} />);
};

beforeEach(() => {
  document.head.innerHTML = "";
  localStorage.clear();
});

describe("long-form article page", () => {
  it("English: the byline links both authors equally, dates come from the data, nothing static is re-added to <head>", () => {
    const { container } = renderAt(piece.versions.en.path);
    const article = container.querySelector("article")!;
    expect(article.getAttribute("lang")).toBe("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(piece.versions.en.title);

    const byline = within(screen.getByTestId("byline"));
    const links = byline.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(piece.authors.map((a) => a.name));
    expect(links.map((l) => l.getAttribute("href"))).toEqual(piece.authors.map((a) => a.url));
    for (const l of links) expect(l.getAttribute("rel")).toContain("author");
    for (const a of piece.authors) expect(byline.getByText(a.role.en)).toBeInTheDocument();

    expect(container.querySelector(`time[datetime="${piece.datePublished}"]`)).not.toBeNull();
    expect(screen.queryByTestId("translation-note")).toBeNull();
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe(`${piece.versions.en.title} — Cynify`);
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe(`https://cynify.io${piece.versions.en.ogImage}`);
    expect(document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"], script[type="application/ld+json"], meta[property^="article:"]')).toHaveLength(0);
  });

  it("Turkish: the translation line sits above the byline and links to the English original", () => {
    renderAt(piece.versions.tr.path);
    expect(document.documentElement.lang).toBe("tr");
    const note = screen.getByTestId("translation-note");
    expect(note).toHaveTextContent(
      `Bu yazının aslı İngilizcedir. Çeviri: ${piece.versions.tr.translation!.translator}. Uyuşmazlık halinde İngilizce metin esas alınır.`,
    );
    expect(within(note).getByRole("link", { name: "İngilizcedir" })).toHaveAttribute("href", piece.versions.en.path);
    // The note precedes the byline in the document.
    const byline = screen.getByTestId("byline");
    expect(note.compareDocumentPosition(byline) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const a of piece.authors) expect(within(byline).getByText(a.role.tr)).toBeInTheDocument();
  });

  it("renders every block type: inline link, ordered and unordered lists, blockquote, table, citation with and without a link", () => {
    const { container } = renderAt(piece.versions.en.path);
    const body = container.querySelector("article")!;
    const headings = [...body.querySelectorAll("h2")].map((h) => h.textContent);
    expect(headings).toEqual([
      "The two clocks",
      "Why this is a 2026 question",
      "The two instruments side by side",
      "Where they genuinely overlap",
      "The timing distinction",
      "What this means for evidence",
      "Open questions",
    ]);
    expect(body.querySelector("p a[href^='https://eur-lex']")).not.toBeNull();
    expect(body.querySelector("ol li")).not.toBeNull();
    expect(body.querySelector("ul li")).not.toBeNull();
    expect(body.querySelector("blockquote")).not.toBeNull();
    expect(body.querySelector("table thead th")).not.toBeNull();
    expect(body.querySelector("table caption")).not.toBeNull();
    const cites = [...body.querySelectorAll("cite")].map((c) => c.textContent);
    expect(cites).toEqual(["Article 27(4), Regulation (EU) 2024/1689", "Article 4, Regulation (EU) 2024/1689"]);
    expect(body.querySelector("a cite")).not.toBeNull();
  });

  it("an unknown slug renders the not-found page rather than a redirect", () => {
    renderAt("/en/articles/no-such-piece");
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });
});
