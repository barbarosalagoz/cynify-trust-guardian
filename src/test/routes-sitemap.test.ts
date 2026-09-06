/**
 * Route table, sitemap and prerender list must agree (Phase 2 C/D,
 * 6 September 2026). The legal pages were routed but missing from the
 * sitemap and never prerendered; nothing caught it.
 *
 * Rule: every literal, non-redirect route in src/App.tsx that is public
 * (not auth, not purchase result, not the signed-in area, not the hidden
 * verification page, not the mini-test alias) is in public/sitemap.xml, and
 * nothing is in the sitemap that is not routed. Every prerendered path is in
 * the sitemap.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { articles } from "@/data/articles";
import { seoRoutes } from "../../scripts/seo-routes.mjs";

const ROOT = resolve(__dirname, "../..");
const APP = readFileSync(resolve(ROOT, "src/App.tsx"), "utf-8");
const SITEMAP = readFileSync(resolve(ROOT, "public/sitemap.xml"), "utf-8");

/** Deliberately unlisted routes, each with the reason. */
const NOT_IN_SITEMAP = new Set([
  "/login",
  "/signup",
  "/mini-test", // alias of /quick-scan
  "/purchase/success",
  "/purchase/failed",
  "/purchase/verify", // hidden live verification, noindex
  "/change-password",
  "/organization-setup",
  "/onboarding",
  "/app",
  "*",
]);

const routedPaths = () => {
  const paths = new Set<string>();
  for (const m of APP.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<([A-Za-z]+)/g)) {
    const [, path, element] = m;
    if (element === "Navigate") continue; // client-side redirect, mirrored by _redirects
    if (path.startsWith("/fr")) continue; // retired locale, redirected
    if (path === "/blog/:slug") {
      for (const a of articles) paths.add(`/blog/${a.slug}`);
      continue;
    }
    if (!path.startsWith("/")) continue; // nested /app children
    paths.add(path);
  }
  return paths;
};

const sitemapPaths = () =>
  new Set([...SITEMAP.matchAll(/<loc>https:\/\/cynify\.io([^<]*)<\/loc>/g)].map((m) => m[1] || "/"));

describe("routes <-> sitemap <-> prerender", () => {
  it("every public route is in the sitemap and every sitemap URL is routed", () => {
    const routed = routedPaths();
    const listed = sitemapPaths();
    const missingFromSitemap = [...routed].filter((p) => !listed.has(p) && !NOT_IN_SITEMAP.has(p)).sort();
    const notRouted = [...listed].filter((p) => !routed.has(p)).sort();
    expect(missingFromSitemap, "routed but not in sitemap").toEqual([]);
    expect(notRouted, "in sitemap but not routed").toEqual([]);
  });

  it("every prerendered path is in the sitemap, and the locale-bound legal pages are prerendered", () => {
    const listed = sitemapPaths();
    const notListed = seoRoutes.map((r) => r.path).filter((p) => !listed.has(p));
    expect(notListed).toEqual([]);
    const prerendered = new Set(seoRoutes.map((r) => r.path));
    for (const p of [
      "/tr/cerez-politikasi",
      "/en/cookie-policy",
      "/tr/gizlilik-ve-kvkk-aydinlatma-metni",
      "/en/privacy-notice",
      "/tr/yasal-bilgiler",
      "/en/legal-information",
      "/delivery-and-refund",
      "/distance-sales-agreement",
      "/tr/teslimat-ve-iade-kosullari",
      "/tr/mesafeli-satis-sozlesmesi",
    ]) {
      expect(prerendered.has(p), p).toBe(true);
    }
    for (const r of seoRoutes) {
      if (r.path.startsWith("/en/") || r.path === "/delivery-and-refund" || r.path === "/distance-sales-agreement") {
        expect(r.lang, r.path).toBe("en");
      }
    }
  });

  it("the sitemap has no duplicates and only canonical, non-slash URLs", () => {
    const all = [...SITEMAP.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(new Set(all).size).toBe(all.length);
    for (const u of all) {
      expect(u.startsWith("https://cynify.io/"), u).toBe(true);
      if (u !== "https://cynify.io/") expect(u.endsWith("/"), u).toBe(false);
    }
  });
});
