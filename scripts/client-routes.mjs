// Routed in src/App.tsx but never indexed: auth, purchase results, the hidden
// verification checkout, the signed-in area, the /mini-test alias and the
// client-side <Navigate> redirects that have no edge 301.
//
// scripts/prerender.mjs writes each as an empty-root shell with the homepage
// head, the same thing the Pages SPA fallback served before bodies were
// prerendered; without its own file a visitor would briefly see the homepage
// body. Kept out of seo-routes.mjs on purpose: that file is the indexable list,
// and src/test/paytr.test.ts asserts the verification route never appears in it.
export const clientOnlyRoutes = [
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
];
