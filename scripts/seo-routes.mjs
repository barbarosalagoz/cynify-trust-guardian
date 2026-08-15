// Crawler-visible metadata for the public routes, emitted as static HTML at build
// time by the prerender plugin in vite.config.ts. Values mirror the default (tr)
// copy in src/pages/site/HomePage.tsx; useSeo() still owns in-browser behaviour.
export const SITE_ORIGIN = "https://cynify.io";
export const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/cynify-brand.png`;

export const seoRoutes = [
  {
    path: "/",
    title: "Kurumsal yapay zekâ okuryazarlığı atölyesi | Cynify",
    description:
      "Yarım günlük kurumsal yapay zekâ okuryazarlığı atölyesi. Yerinde veya uzaktan, 20 kişiye kadar, Türkçe veya İngilizce. 45.000 TL + KDV.",
  },
  {
    path: "/terms",
    title: "Kullanım Koşulları — Cynify",
    description: "Cynify hizmetlerinin kullanım koşulları.",
  },
  {
    path: "/privacy",
    title: "Gizlilik Politikası — Cynify",
    description: "KVKK ve GDPR kapsamında kişisel verilerin işlenmesi.",
  },
  {
    path: "/refunds",
    title: "İade Politikası — Cynify",
    description: "Cayma hakkı ve iade koşulları.",
  },
  {
    path: "/tr/cerez-politikasi",
    title: "Çerez Politikası — Cynify",
    description: "Cynify web sitesinde kullanılan çerezler ve tercih yönetimi.",
  },
  {
    path: "/en/cookie-policy",
    title: "Cookie Policy — Cynify",
    description: "Cookies used on the Cynify website and how to manage them.",
  },
  {
    path: "/tr/gizlilik-ve-kvkk-aydinlatma-metni",
    title: "Gizlilik ve KVKK Aydınlatma Metni — Cynify",
    description: "KVKK kapsamında aydınlatma metni.",
  },
  {
    path: "/en/privacy-notice",
    title: "Privacy Notice — Cynify",
    description: "How Cynify processes personal data under GDPR and KVKK.",
  },
];
