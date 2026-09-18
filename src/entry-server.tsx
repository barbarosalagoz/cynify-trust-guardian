/**
 * Build-time render of one route to static HTML.
 *
 * Built by `vite build --ssr src/entry-server.tsx --outDir dist-ssr` and called
 * by scripts/prerender.mjs, which writes the result into the route's
 * `<div id="root">`. It never runs in production: Cloudflare Pages serves the
 * files that step produced, and the browser then renders the app itself with
 * createRoot (src/main.tsx), replacing this markup rather than hydrating it.
 *
 * Effects do not run in renderToString, so what lands in the HTML is each
 * page's first render in the default language (Turkish, unless the route
 * fixes its own language, as the /en/ legal pages do).
 */
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppShell } from "./App";

// scripts/prerender.mjs generates the blog's and the long-form pieces' head
// entries, sitemap URLs and social images from the same data the pages render,
// taken from this bundle.
export { articles } from "./data/articles";
export { longformArticles } from "./data/longform";

export function render(url: string): string {
  const Router = ({ children }: { children: ReactNode }) => <StaticRouter location={url}>{children}</StaticRouter>;
  return renderToString(<AppShell Router={Router} prerender />);
}
