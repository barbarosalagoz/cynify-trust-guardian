/**
 * Canonical Cynify brand assets.
 * Dark backgrounds -> *White, light backgrounds -> *Navy.
 * Never recolour, stretch, rotate or wrap these files.
 */
import lockupWhite from "./cynify-lockup-white.svg";
import lockupNavy from "./cynify-lockup-navy.svg";
import markWhite from "./cynify-mark-white.svg";
import markNavy from "./cynify-mark-navy.svg";

export { lockupWhite, lockupNavy, markWhite, markNavy };

/**
 * Served brand files (absolute URLs required, so they live in /public):
 *  - /favicon.png          64x64  mark-white on #0B1437
 *  - /app-icon-512.png     512x512 manifest icon, #0B1437 background
 *  - /og/cynify-brand.png  1200x630 social preview
 */
export const servedBrandAssets = {
  favicon: "/favicon.png",
  appIcon: "/app-icon-512.png",
  ogImage: "/og/cynify-brand.png",
} as const;
