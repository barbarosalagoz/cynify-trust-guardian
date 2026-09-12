import type { Article } from "../src/data/articles";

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
  sitemap: { changefreq: "weekly" | "monthly" | "yearly"; priority: number };
}
export declare const SITE_ORIGIN: string;
export declare const DEFAULT_IMAGE: string;
export declare const staticRoutes: SeoRoute[];
export declare function seoRoutes(articles: Article[]): SeoRoute[];
export declare function sitemapXml(routes: SeoRoute[]): string;
export declare function renderHead(template: string, route: SeoRoute): string;
export declare function renderNotFoundHead(template: string): string;
