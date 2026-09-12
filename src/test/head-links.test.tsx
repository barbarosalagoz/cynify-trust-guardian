/**
 * Canonical and hreflang live in the prerendered <head> only
 * (scripts/seo-routes.mjs via vite.config.ts). SiteLayout's useHreflang used to
 * append a second canonical plus tr/en/x-default alternates that all pointed at
 * the same URL, and LegalPageLayout appended a third canonical: a crawler that
 * renders JavaScript saw duplicate, and on /evidence conflicting, canonicals.
 */
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { AppShell } from "@/App";

const headLinks = () => document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"]').length;

const renderAt = (path: string) => {
  const Router = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>;
  render(<AppShell Router={Router} />);
};

beforeEach(() => {
  document.head.innerHTML = "";
  localStorage.clear();
});

describe("no canonical or hreflang is added at runtime", () => {
  it("a site page (SiteLayout)", () => {
    renderAt("/pricing");
    expect(headLinks()).toBe(0);
  });

  it("a locale-bound legal page (LegalPageLayout)", () => {
    renderAt("/en/cookie-policy");
    expect(document.title).toContain("Cookie");
    expect(headLinks()).toBe(0);
  });
});
