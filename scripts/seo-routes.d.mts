export interface SeoRoute {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: string;
  /** <html lang> of the prerendered file; defaults to "tr". */
  lang?: "tr" | "en";
}
export declare const SITE_ORIGIN: string;
export declare const DEFAULT_IMAGE: string;
export declare const seoRoutes: SeoRoute[];
