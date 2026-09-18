/**
 * Per-article social image, rendered at build time (scripts/prerender.mjs).
 *
 * 1200x630, navy, the white lockup, the title and both author names -- from
 * the article data, no stock imagery. Drawn as SVG and rasterised with
 * @resvg/resvg-js, which renders text from the font files under
 * scripts/og/fonts/ (Space Grotesk and Inter, the site's own faces, SIL OFL)
 * and never touches system fonts, so the Cloudflare Pages build image and a
 * laptop produce the same pixels.
 *
 * Line breaking is ours: resvg lays out single lines only. Widths are
 * estimated per glyph class, which is enough for the short titles these cards
 * carry; a title that still needs more than three lines is set smaller.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const FONT_DIR = path.join(HERE, "og", "fonts");
const FONT_FILES = ["SpaceGrotesk-SemiBold.ttf", "Inter-Regular.ttf", "Inter-Medium.ttf"].map((f) => path.join(FONT_DIR, f));

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const NAVY = "#0B1437";
const NAVY_LINE = "#243060";
const CYAN = "#38BDF8";
const WHITE = "#FFFFFF";
const MUTED = "#A5B0D0";

const MARGIN = 72;
const TEXT_WIDTH = OG_WIDTH - 2 * MARGIN;

const EYEBROW = { en: "Article", tr: "Makale" };

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Approximate advance of one character as a fraction of the font size. */
const charWidth = (ch) => {
  if (ch === " ") return 0.28;
  if (/[iljtfI.,:;'!|]/.test(ch)) return 0.32;
  if (/[mwMW]/.test(ch)) return 0.9;
  if (/[A-ZÇĞİÖŞÜÉ]/.test(ch)) return 0.68;
  if (/[0-9]/.test(ch)) return 0.6;
  return 0.56;
};
const textWidth = (text, size) => [...text].reduce((w, ch) => w + charWidth(ch) * size, 0);

/** Greedy word wrap to `maxWidth` at `size`; a single over-long word gets its own line. */
export function wrap(text, size, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && textWidth(candidate, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The lockup's own paths, nested so the file in src/assets/brand stays the single source. */
const lockup = (() => {
  const svg = readFileSync(path.join(ROOT, "src/assets/brand/cynify-lockup-white.svg"), "utf8");
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>[\s\S]*?<\/title>/, "");
  return { inner, viewBox: "0 0 760 260", ratio: 760 / 260 };
})();

/** The SVG for one card. Exported so a test can assert on the text without rasterising. */
export function ogImageSvg({ title, authors, lang }) {
  // Two lines at 64px; a longer title steps down until it fits in three.
  let size = 64;
  let lines = wrap(title, size, TEXT_WIDTH);
  while ((lines.length > 2 && size === 64) || (lines.length > 3 && size > 40)) {
    size -= 8;
    lines = wrap(title, size, TEXT_WIDTH);
  }
  const lineHeight = Math.round(size * 1.15);
  const titleTop = 268;
  const titleSpan = lines.length * lineHeight;
  const rule = Math.max(titleTop + titleSpan + 32, 470);
  // Non-breaking spaces: SVG collapses ordinary runs of whitespace.
  const names = authors.map((a) => escapeXml(a.name)).join(`<tspan fill="${CYAN}">\u00a0\u00a0·\u00a0\u00a0</tspan>`);

  const lockupHeight = 60;
  const lockupWidth = Math.round(lockupHeight * lockup.ratio);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${NAVY}"/>
  <path d="M 44 124 L 44 44 L 124 44" fill="none" stroke="${NAVY_LINE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M ${OG_WIDTH - 44} ${OG_HEIGHT - 124} L ${OG_WIDTH - 44} ${OG_HEIGHT - 44} L ${OG_WIDTH - 124} ${OG_HEIGHT - 44}" fill="none" stroke="${NAVY_LINE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <svg x="${MARGIN - 6}" y="64" width="${lockupWidth}" height="${lockupHeight}" viewBox="${lockup.viewBox}">${lockup.inner}</svg>
  <text x="${MARGIN}" y="212" font-family="Inter" font-weight="500" font-size="20" letter-spacing="4" fill="${CYAN}">${escapeXml(EYEBROW[lang] ?? EYEBROW.en).toUpperCase()}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="${MARGIN}" y="${titleTop + size + i * lineHeight}" font-family="Space Grotesk" font-weight="600" font-size="${size}" fill="${WHITE}">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
  <rect x="${MARGIN}" y="${rule}" width="56" height="3" fill="${CYAN}"/>
  <text x="${MARGIN}" y="${rule + 46}" font-family="Inter" font-weight="500" font-size="28" fill="${WHITE}">${names}</text>
  <text x="${OG_WIDTH - MARGIN}" y="${OG_HEIGHT - 52}" text-anchor="end" font-family="Inter" font-weight="400" font-size="22" fill="${MUTED}">cynify.io</text>
</svg>
`;
}

/** PNG bytes for one card. */
export function renderOgImage(card) {
  const resvg = new Resvg(ogImageSvg(card), {
    fitTo: { mode: "width", value: OG_WIDTH },
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: "Inter" },
  });
  return resvg.render().asPng();
}
