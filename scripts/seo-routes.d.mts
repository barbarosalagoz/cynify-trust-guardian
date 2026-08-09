export interface SeoRoute {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: string;
}
export declare const SITE_ORIGIN: string;
export declare const DEFAULT_IMAGE: string;
export declare const seoRoutes: SeoRoute[];
