#!/usr/bin/env node
/**
 * Build step 3 of 3: write every public route's HTML and the sitemap.
 *
 *   vite build                                          (client bundle + shell index.html)
 *   vite build --ssr src/entry-server.tsx --outDir dist-ssr
 *   node scripts/prerender.mjs                          (this file)
 *
 * One list drives all of it: seoRoutes(articles, longformArticles) from
 * scripts/seo-routes.mjs. For each entry this writes the crawler-visible
 * <head> and the rendered body into `<route>.html`, and the same list becomes
 * dist/sitemap.xml. Before, the head came from a Vite plugin and the sitemap
 * was a hand-edited public/sitemap.xml, and a page missing from either served
 * the homepage head. Each long-form piece also gets its social image per
 * language, rendered from its title and authors (scripts/og-image.mjs).
 *
 * Approach: renderToString in Node at build time, not a headless-browser
 * snapshot. Cloudflare Pages builds this repository itself with
 * `npm run build`, and its build image has no browser; jsdom (already a dev
 * dependency) supplies the `window`, `document` and storage objects some
 * modules touch while loading. The browser does not hydrate this markup: it
 * renders with createRoot and replaces it, so a visitor whose stored
 * language or state differs from the default never gets a mismatched tree.
 *
 * Client-only routes (auth, purchase results, the signed-in area, client-side
 * redirects) get an empty-root copy of the shell.
 *
 * Every other path is a real 404. The build writes dist/404.html, and a
 * top-level 404.html switches Cloudflare Pages from its SPA fallback (serve
 * index.html with 200 for anything unknown -- once index.html carried the
 * homepage body, an unlimited supply of duplicate homepages) to serving that
 * file with HTTP 404. The flip side: a route in src/App.tsx with no file of its
 * own now returns 404 too, which src/test/route-manifest.test.ts rules out.
 *
 * Fails the build when a route renders no text or renders the 404 page.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";

import { clientOnlyRoutes } from "./client-routes.mjs";
import { renderOgImage } from "./og-image.mjs";
import { renderHead, renderNotFoundHead, seoRoutes, sitemapXml, SITE_ORIGIN } from "./seo-routes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SSR_ENTRY = path.join(ROOT, "dist-ssr", "entry-server.js");
const EMPTY_ROOT = '<div id="root"></div>';

const MIN_WORDS = 10;

// Flat `<route>.html`, NOT `<route>/index.html`. Cloudflare Pages derives the
// canonical URL from the file layout: `/about.html` is served at `/about`,
// while `/about/index.html` is served at `/about/` and 308-redirects `/about`
// to it, away from the non-slash canonical every head and sitemap URL uses.
const fileFor = (route) => path.join(DIST, route === "/" ? "index.html" : `${route.slice(1)}.html`);

const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

for (const required of [path.join(DIST, "index.html"), SSR_ENTRY]) {
  if (!existsSync(required)) {
    console.error(`prerender: missing ${path.relative(ROOT, required)} -- run the two vite builds first`);
    process.exit(1);
  }
}

// Production React for the render: the development build is slower and warns
// about every Radix useLayoutEffect, which does nothing on the server by design.
process.env.NODE_ENV = "production";

// Browser globals, installed before the server bundle is imported: the
// Supabase client reads `localStorage` at module load.
const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
  url: `${SITE_ORIGIN}/`,
  pretendToBeVisual: true,
});
for (const key of ["window", "document", "navigator", "localStorage", "sessionStorage", "location", "history", "HTMLElement", "Element", "Node"]) {
  Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
}

const { render, articles, longformArticles } = await import(pathToFileURL(SSR_ENTRY).href);

const routes = seoRoutes(articles, longformArticles);
const template = readFileSync(path.join(DIST, "index.html"), "utf8");
if (!template.includes(EMPTY_ROOT)) {
  console.error("prerender: dist/index.html has no empty root -- was this step already run on this dist/?");
  process.exit(1);
}
const home = routes.find((r) => r.path === "/");
const shell = renderHead(template, home);
const failures = [];

for (const route of routes) {
  const { path: routePath, lang = "tr" } = route;
  const file = fileFor(routePath);
  const html = renderHead(template, route);
  dom.reconfigure({ url: `${SITE_ORIGIN}${routePath}` });
  window.localStorage.clear();
  window.sessionStorage.clear();
  // The body is rendered in the language the head declares. LanguageProvider
  // reads the stored choice on first render; useAutoLang, which fixes the
  // language of the prefix-based legal pages, is an effect and never runs here.
  window.localStorage.setItem("cynify_lang", lang);

  const markup = render(routePath);
  const words = visibleText(markup).split(" ").filter(Boolean).length;
  if (words < MIN_WORDS) failures.push(`${routePath}: rendered ${words} words`);
  if (/Sayfa bulunamadı|Page not found/.test(markup)) failures.push(`${routePath}: rendered the 404 page`);

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html.replace(EMPTY_ROOT, `<div id="root" data-prerendered>${markup}</div>`));
  console.log(`prerender: ${routePath.padEnd(44)} ${String(words).padStart(5)} words`);
}

for (const route of clientOnlyRoutes) {
  const file = fileFor(route);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, shell);
}
console.log(`prerender: ${clientOnlyRoutes.length} client-only routes written as empty shells`);

// The og:image each long-form head points at, one per language, from the
// same data: title and both author names.
for (const article of longformArticles) {
  for (const lang of ["en", "tr"]) {
    const version = article.versions[lang];
    const file = path.join(DIST, version.ogImage.slice(1));
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, renderOgImage({ title: version.title, authors: article.authors, lang }));
    console.log(`prerender: ${version.ogImage.padEnd(44)} og:image`);
  }
}

// Rendered through the router at a path no route matches, so the body is the
// app's own NotFound page in the default language.
dom.reconfigure({ url: `${SITE_ORIGIN}/404` });
window.localStorage.clear();
window.sessionStorage.clear();
const notFound = render("/404");
if (!/Sayfa bulunamadı/.test(notFound)) failures.push("404.html: did not render the NotFound page");
writeFileSync(path.join(DIST, "404.html"), renderNotFoundHead(template).replace(EMPTY_ROOT, `<div id="root">${notFound}</div>`));
console.log("prerender: dist/404.html (served with HTTP 404 for every path without a file)");

writeFileSync(path.join(DIST, "sitemap.xml"), sitemapXml(routes));
console.log(`prerender: dist/sitemap.xml with ${routes.length} URLs`);

if (failures.length) {
  console.error(`prerender: ${failures.length} failure(s)\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
// The Supabase client starts a session-refresh timer under jsdom; do not wait on it.
process.exit(0);
