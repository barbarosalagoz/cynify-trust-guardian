/**
 * Regression for the legal-page lockup (Phase 2 C, 6 September 2026).
 *
 * CRLF input (what a Windows checkout with core.autocrlf feeds the `?raw`
 * imports) made the heading regex miss and the paragraph loop refuse the same
 * line, so the renderer never terminated. The renderer must be line-ending
 * agnostic and must always make progress, whatever the line looks like.
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import Markdown, { extractHeadings, stripTitle } from "./Markdown";

const SAMPLE_LF = [
  "# Gizlilik Politikası",
  "**Sürüm 3 — 6 Eylül 2026**",
  "",
  "## 1. Kapsam",
  "Bu metin **kişisel verilerin** işlenmesini açıklar. Bkz. [İletişim](/contact).",
  "",
  "- birinci madde",
  "- ikinci madde",
  "",
  "| Kategori | Süre |",
  "|---|---|",
  "| Talep | 3 yıl |",
  "",
  "## 2. Haklar",
  "Son paragraf.",
].join("\n");

const renderMd = (source: string) => {
  const started = Date.now();
  render(
    <MemoryRouter>
      <Markdown source={source} />
    </MemoryRouter>,
  );
  return Date.now() - started;
};

describe("Markdown renderer", () => {
  it("renders CRLF input exactly like LF input, and quickly", () => {
    const crlf = SAMPLE_LF.replace(/\n/g, "\r\n");
    const ms = renderMd(crlf);
    expect(ms).toBeLessThan(2000);
    expect(screen.getByRole("heading", { level: 2, name: "1. Kapsam" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "2. Haklar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İletişim" })).toHaveAttribute("href", "/contact");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: "Kategori" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "3 yıl" })).toBeInTheDocument();
  });

  it("extractHeadings and stripTitle see the same document regardless of line endings", () => {
    const crlf = SAMPLE_LF.replace(/\n/g, "\r\n");
    expect(extractHeadings(crlf)).toEqual(extractHeadings(SAMPLE_LF));
    expect(extractHeadings(crlf).map((h) => h.text)).toEqual(["1. Kapsam", "2. Haklar"]);
    expect(stripTitle(crlf).title).toBe("Gizlilik Politikası");
    expect(stripTitle(crlf).body.replace(/\r/g, "")).toBe(stripTitle(SAMPLE_LF).body);
  });

  it("always makes progress on lines that match no block rule", () => {
    // Seven hashes: not a heading (max six) but excluded from paragraphs by
    // the old loop, which then spun forever. Also a bare CR line.
    const ms = renderMd("####### not a heading\r\n\r\n## Real\r\n\rtext after a stray CR");
    expect(ms).toBeLessThan(2000);
    expect(screen.getByText("####### not a heading")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Real" })).toBeInTheDocument();
  });

  it("renders every shipped legal document without stalling", async () => {
    const docs = import.meta.glob("../../content/legal/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    expect(Object.keys(docs).length).toBeGreaterThanOrEqual(12);
    for (const [name, source] of Object.entries(docs)) {
      const crlf = source.replace(/\r?\n/g, "\r\n");
      const started = Date.now();
      const { unmount } = render(
        <MemoryRouter>
          <Markdown source={stripTitle(crlf).body} />
        </MemoryRouter>,
      );
      expect(Date.now() - started, name).toBeLessThan(3000);
      unmount();
    }
  });
});
