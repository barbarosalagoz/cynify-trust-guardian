/**
 * The build-time render (scripts/prerender.mjs) must produce the page's own
 * content, not an empty root, the 404 page or the consent banner.
 */
import { beforeEach, describe, expect, it } from "vitest";

import { render } from "./entry-server";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("entry-server render", () => {
  it("renders the routed page's heading into static markup", () => {
    expect(text(render("/pricing"))).toContain("Beş adımda yapay zekâ uyumu");
    expect(text(render("/blog/eu-ai-act-turkish-companies"))).toContain("EU AI Act Türk Şirketlerini Neden İlgilendiriyor?");
  });

  it("renders in the stored language, which is how prerender fixes the /en/ and English legal pages", () => {
    localStorage.setItem("cynify_lang", "en");
    expect(text(render("/pricing"))).toContain("AI compliance in five steps");
  });

  it("leaves out the consent banner, which static HTML cannot know to show", () => {
    const html = text(render("/"));
    expect(html).not.toContain("Çerez tercihleriniz");
    expect(html).not.toContain("Your cookie choices");
  });

  it("renders the 404 page for an unknown route, which prerender treats as a failure", () => {
    expect(text(render("/no-such-route"))).toContain("Sayfa bulunamadı");
  });
});
