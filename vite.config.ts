import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { seoRoutes, SITE_ORIGIN, DEFAULT_IMAGE } from "./scripts/seo-routes.mjs";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** hreflang links for a route with a separate URL per language; x-default is English. */
const alternateLinks = (alternates?: { tr: string; en: string }) =>
  alternates
    ? (["tr", "en"] as const)
        .map((l) => `\n    <link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}${alternates[l]}" />`)
        .join("") + `\n    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${alternates.en}" />`
    : "";

/**
 * Emits one static HTML file per public route with crawler-visible head tags.
 * Social crawlers do not execute JavaScript, so useSeo() alone is not enough.
 */
const prerenderSeo = () => ({
  name: "cynify-prerender-seo",
  // Client build only. The second, --ssr build (src/entry-server.tsx, used by
  // scripts/prerender.mjs to fill each file's body) must not rewrite dist/.
  apply: (_config: unknown, env: { command: string; isSsrBuild?: boolean }) => env.command === "build" && !env.isSsrBuild,
  closeBundle() {
    const outDir = path.resolve(__dirname, "dist");
    const templatePath = path.join(outDir, "index.html");
    if (!fs.existsSync(templatePath)) return;
    const template = fs.readFileSync(templatePath, "utf8");

    for (const route of seoRoutes) {
      const url = `${SITE_ORIGIN}${route.path === "/" ? "/" : route.path}`;
      const image = route.image ?? DEFAULT_IMAGE;
      const type = route.type ?? "website";
      const title = escapeHtml(route.title);
      const description = escapeHtml(route.description);

      const lang = route.lang ?? "tr";

      const html = template
        .replace(/<html lang="[a-z-]+">/, `<html lang="${lang}">`)
        .replace(/<meta property="og:locale" content="[\s\S]*?" \/>/, `<meta property="og:locale" content="${lang === "en" ? "en_GB" : "tr_TR"}" />`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
        .replace(
          /<meta name="description" content="[\s\S]*?">/,
          `<meta name="description" content="${description}">`,
        )
        .replace(/<meta property="og:type" content="[\s\S]*?" \/>/, `<meta property="og:type" content="${type}" />`)
        .replace(/<meta property="og:url" content="[\s\S]*?" \/>/, `<meta property="og:url" content="${url}" />`)
        .replace(/<meta property="og:image" content="[\s\S]*?" \/>/, `<meta property="og:image" content="${image}" />`)
        .replace(/<meta property="og:title" content="[\s\S]*?">/, `<meta property="og:title" content="${title}">`)
        .replace(
          /<meta property="og:description" content="[\s\S]*?">/,
          `<meta property="og:description" content="${description}">`,
        )
        .replace(/<meta name="twitter:image" content="[\s\S]*?" \/>/, `<meta name="twitter:image" content="${image}" />`)
        .replace(/<meta name="twitter:title" content="[\s\S]*?">/, `<meta name="twitter:title" content="${title}">`)
        .replace(
          /<meta name="twitter:description" content="[\s\S]*?">/,
          `<meta name="twitter:description" content="${description}">`,
        )
        .replace(
          /<link rel="canonical" href="[\s\S]*?" \/>/,
          `<link rel="canonical" href="${url}" />${alternateLinks(route.alternates)}`,
        );

      if (route.path === "/") {
        fs.writeFileSync(templatePath, html);
        continue;
      }

      // Flat `<route>.html`, NOT `<route>/index.html`.
      //
      // Cloudflare Pages derives the canonical URL from the file layout:
      // `/about.html` is served at `/about`, while `/about/index.html` is served
      // at `/about/` and 308-redirects `/about` to it. Every canonical tag this
      // plugin writes, and every URL in public/sitemap.xml, is the non-slash
      // form -- so the directory layout made all 20 prerendered routes redirect
      // away from their own canonical. Measured on the Pages preview before the
      // cutover: 20 x 308.
      const filePath = path.join(outDir, `${route.path.replace(/^\//, "")}.html`);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, html);
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), prerenderSeo()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
