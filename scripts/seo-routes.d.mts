import type { Article } from "../src/data/articles";
import type { LongformArticle } from "../src/data/longform";

export interface SeoRoute {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: string;
  /** <html lang> of the prerendered file, and the language its body renders in; defaults to "tr". */
  lang?: "tr" | "en";
  /** The route's own URL per language; emitted as hreflang tr/en (+ x-default = en). */
  alternates?: { tr: string; en: string };
  /** Long-form pieces only: turned into article:* meta and the Article JSON-LD by renderHead. */
  article?: { headline: string; publishedTime: string; modifiedTime: string; authors: { name: string; role: string; url: string }[] };
  sitemap: { changefreq: "weekly" | "monthly" | "yearly"; priority: number };
}
export declare const SITE_ORIGIN: string;
export declare const DEFAULT_IMAGE: string;
export declare const LONGFORM_PREFIXES: { en: string; tr: string };
export declare function longformOgPath(lang: "tr" | "en", slug: string): string;
export declare const staticRoutes: SeoRoute[];
export declare function seoRoutes(articles: Article[], longform?: LongformArticle[]): SeoRoute[];
export declare function hreflangLinkCount(path: string): number;
export declare function articleJsonLd(route: SeoRoute): Record<string, unknown>;
export declare function sitemapXml(routes: SeoRoute[]): string;
export declare function renderHead(template: string, route: SeoRoute): string;
export declare function renderNotFoundHead(template: string): string;
export declare const clientOnlyRoutes: string[];
