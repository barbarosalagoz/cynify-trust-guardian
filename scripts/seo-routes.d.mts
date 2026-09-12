export interface SeoRoute {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: string;
  /** <html lang> of the prerendered file; defaults to "tr". */
  lang?: "tr" | "en";
  /** The route's own URL per language; emitted as hreflang tr/en (+ x-default = en). */
  alternates?: { tr: string; en: string };
}
export declare const SITE_ORIGIN: string;
export declare const DEFAULT_IMAGE: string;
export declare const seoRoutes: SeoRoute[];
