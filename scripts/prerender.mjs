#!/usr/bin/env node
/**
 * Build step 3 of 3: put each public route's rendered markup into its HTML.
 *
 *   vite build                                          (client bundle + per-route <head>)
 *   vite build --ssr src/entry-server.tsx --outDir dist-ssr
 *   node scripts/prerender.mjs                          (this file)
 *
 * Before this step every route served `<div id="root"></div>`: the prerender
 * plugin in vite.config.ts wrote crawler-visible <head> tags and nothing else,
 * so crawlers and link unfurlers that do not run JavaScript saw no text at all.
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
 * redirects) get an empty-root copy of the shell. Without their own file the
 * Pages SPA fallback would serve index.html, which now carries the homepage
 * body, and a visitor to /login would see the homepage before the app loaded.
 *
 * Fails the build when a route renders no text or renders the 404 page.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";

import { seoRoutes, SITE_ORIGIN } from "./seo-routes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SSR_ENTRY = path.join(ROOT, "dist-ssr", "entry-server.js");
const EMPTY_ROOT = '<div id="root"></div>';

/** Routed in src/App.tsx, rendered only in the browser, never prerendered. */
const CLIENT_ONLY_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/mini-test",
  "/compliance-programme",
  "/fiyatlandirma",
  "/purchase/success",
  "/purchase/failed",
  "/purchase/verify",
  "/change-password",
  "/organization-setup",
  "/onboarding",
  "/app",
  "/app/settings",
  "/app/superadmin",
  "/app/admin/leads",
  "/app/admin/purchases",
  // Public, but without their own seo-routes entry yet: until they have one
  // they keep today's empty shell rather than inherit the homepage body.
  "/evidence",
  "/services/article50-quick-check",
];

const MIN_WORDS = 10;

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

const { render } = await import(pathToFileURL(SSR_ENTRY).href);

const shell = readFileSync(path.join(DIST, "index.html"), "utf8");
const failures = [];

for (const { path: route, lang = "tr" } of seoRoutes) {
  const file = fileFor(route);
  const html = readFileSync(file, "utf8");
  if (!html.includes(EMPTY_ROOT)) {
    failures.push(`${route}: ${path.relative(ROOT, file)} has no empty root to fill`);
    continue;
  }
  dom.reconfigure({ url: `${SITE_ORIGIN}${route}` });
  window.localStorage.clear();
  window.sessionStorage.clear();
  // The body is rendered in the language the head declares. LanguageProvider
  // reads the stored choice on first render; useAutoLang, which fixes the
  // language of the prefix-based legal pages, is an effect and never runs here.
  window.localStorage.setItem("cynify_lang", lang);

  const markup = render(route);
  const words = visibleText(markup).split(" ").filter(Boolean).length;
  if (words < MIN_WORDS) failures.push(`${route}: rendered ${words} words`);
  if (/Sayfa bulunamadı|Page not found/.test(markup)) failures.push(`${route}: rendered the 404 page`);

  writeFileSync(file, html.replace(EMPTY_ROOT, `<div id="root" data-prerendered>${markup}</div>`));
  console.log(`prerender: ${route.padEnd(44)} ${String(words).padStart(5)} words`);
}

for (const route of CLIENT_ONLY_ROUTES) {
  const file = fileFor(route);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, shell);
}
console.log(`prerender: ${CLIENT_ONLY_ROUTES.length} client-only routes written as empty shells`);

if (failures.length) {
  console.error(`prerender: ${failures.length} failure(s)\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
// The Supabase client starts a session-refresh timer under jsdom; do not wait on it.
process.exit(0);
