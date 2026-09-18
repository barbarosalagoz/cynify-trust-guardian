// The one list of indexable pages. scripts/prerender.mjs writes, from this
// list and nothing else, each page's crawler-visible <head>, its prerendered
// body and dist/sitemap.xml -- so a page cannot be in the sitemap without a
// head, or have a head without being in the sitemap.
//
// Static pages are listed here by hand; blog articles are generated from
// src/data/articles.ts by seoRoutes() below, so publishing an article is an
// edit to that file only. Routed pages that must never be indexed (auth,
// purchase results, the signed-in area) are listed in client-routes.mjs, and
// src/test/route-manifest.test.ts fails for any route in src/App.tsx that is in
// neither list.
//
// Titles and descriptions mirror the default (tr) copy in src/i18n/site.ts and
// src/lib/webinar.ts; useSeo() still owns in-browser title/meta for both
// languages.
export const SITE_ORIGIN = "https://cynify.io";
export const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/cynify-brand.png`;

export const staticRoutes = [
  {
    path: "/",
    sitemap: { changefreq: "weekly", priority: 1.0 },
    title: "Cynify | AB'ye ihracat yapan firmalar için yapay zekâ hazırlığı",
    description:
      "Avrupa'ya ürün ihraç eden e-ihracat firmaları için AB yapay zekâ hazırlığı. Madde 50 bildirimleri, KVKK metinleri ve AB'li alıcıların tedarikçi anketleri için kanıt raporları.",
  },
  {
    // Turkish only; copy and the hand-set "ilk 10 firma" counter are in
    // src/lib/freeScan.ts. Title and description mirror FREE_SCAN_COPY.
    path: "/tarama",
    sitemap: { changefreq: "weekly", priority: 0.9 },
    title: "Ücretsiz tarama: AB yapay zekâ kuralları karşısında nerede duruyorsunuz | Cynify",
    description:
      "AB'ye satış yapan firmalar için ücretsiz tarama. Sitenize ve satış kanallarınıza üç soruyla bakıyor, üç iş günü içinde bir sayfalık özet gönderiyoruz. İlk 10 firma için.",
  },
  {
    path: "/ai-governance",
    sitemap: { changefreq: "monthly", priority: 0.9 },
    title: "Yapay Zekâ Yönetişimi Değerlendirmesi — Cynify",
    description:
      "Kanıta dayalı değerlendirme, atıflı bulgular ve SHA-256 ile doğrulanabilir Türkçe/İngilizce yönetişim raporları. AB Yapay Zekâ Yasası, KVKK ve GDPR ekseninde hazırlık desteği.",
  },
  {
    path: "/compliance",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "Çerçeveler: AB Yapay Zekâ Yasası, KVKK ve GDPR — Cynify",
    description:
      "Cynify; kontrolleri ve bulguları AB Yapay Zekâ Yasası, KVKK ve GDPR ile ilişkilendirir; neyin yürürlükte, neyin yaklaşan yükümlülük olduğunu ayırt eder.",
  },
  {
    path: "/about",
    sitemap: { changefreq: "monthly", priority: 0.6 },
    title: "Hakkımızda — Cynify",
    description:
      "Eğitimcilikten teknolojiye geçen bir kurucunun hikâyesi: iki çalışma dili, BT altyapısı geçmişi ve kendi araçlarını yapay zekâ ile geliştiren bir yaklaşım.",
  },
  {
    path: "/contact",
    sitemap: { changefreq: "monthly", priority: 0.7 },
    title: "İletişim — Cynify",
    description: "Yapay zekâ yönetişimi, denetim ve eğitim hakkında konuşalım. hello@cynify.io",
  },
  {
    path: "/blog",
    sitemap: { changefreq: "weekly", priority: 0.8 },
    title: "Blog — Yapay zekâ yönetişimi ve uyumluluk yazıları | Cynify",
    description:
      "AB Yapay Zekâ Yasası, KVKK ve GDPR'ın Türkiye'deki şirketler için ne anlama geldiğini anlatan kısa, uygulamaya dönük yazılar.",
  },
  {
    path: "/webinar",
    sitemap: { changefreq: "weekly", priority: 0.9 },
    title: "Webinar: Şirketinizin Yapay Zekâ Riski | Cynify",
    description:
      "19 Ağustos 2026 oturumu tamamlandı. Yönetim, IT ve İnsan Kaynakları ekipleri için şirket içi yapay zekâ riski oturumu — bir sonraki oturumdan haberdar olmak için bize yazın.",
    image: `${SITE_ORIGIN}/webinar/luma_cover_square.png`,
  },
  {
    path: "/egitim",
    sitemap: { changefreq: "monthly", priority: 0.9 },
    title: "Yapay Zekâ Okuryazarlığı Eğitimi | Cynify",
    description:
      "Kurum içi yarım günlük yapay zekâ okuryazarlığı eğitimi: ₺34.900 + KDV, 20 kişiye kadar. Lansman fiyatı ₺27.900 — ilk 5 kurumsal müşteri veya 30 Eylül 2026'ya kadar. Madde 4 kayıt paketi dâhil.",
  },
  {
    path: "/uyum-programi",
    sitemap: { changefreq: "monthly", priority: 0.9 },
    title: "Cynify Uyum Programı — yıllık yapay zekâ uyum üyeliği | Cynify",
    description:
      "Yılda 2 tazeleme oturumu, çeyreklik online onboarding, mevzuat bültenleri ve doğrulama kodlu sertifikalar. ₺59.900/yıl + KDV; ilk yıl ₺44.900.",
  },
  {
    path: "/founder-diagnostic",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "Founder Diagnostic — önce AI değil, darboğaz | Cynify",
    description:
      "Girişimler için 90 dakikalık yapılandırılmış teşhis, 8 alanlı yazılı rapor ve 30 günlük deney planı. ₺12.900 + KDV lansman fiyatı.",
  },
  {
    path: "/workflow-sprint",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "Workflow Sprint — tek iş akışını uçtan uca kurun | Cynify",
    description:
      "Tek iş akışı tetikleyiciden metriğe tasarlanır; prompt kütüphanesi, SOP ve 2 iterasyonla devredilir. ₺29.900 + KDV.",
  },
  {
    path: "/ai-enablement",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "AI Enablement — girişim ve kurum atölyeleri | Cynify",
    description:
      "Uygulamalı atölye: ekibiniz kendi iş akışını tasarlar. Kurumsal yarım gün ₺39.900, tam gün ₺69.900 + KDV.",
  },

  {
    path: "/pricing",
    sitemap: { changefreq: "monthly", priority: 0.9 },
    title: "Fiyatlandırma — Eğitimden denetime yapay zekâ uyum yolu | Cynify",
    description:
      "Ücretsiz mini risk testinden AI okuryazarlığı eğitimine, yıllık Cynify Uyum Programı'na ve AI Kullanım Risk Denetimi'ne kadar dört adımlı uyum yolu ve güncel fiyatlar.",
  },
  {
    path: "/quick-scan",
    sitemap: { changefreq: "monthly", priority: 0.9 },
    title: "Ücretsiz AI Yönetişimi Hızlı Tarama | Cynify",
    description:
      "10 soruda kuruluşunuzun yapay zekâ yönetişimi hazırlığını ölçün; sonuçları anında görün ve öncelikli adımları öğrenin.",
  },
  {
    path: "/expert-report",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "Uzman AI Yönetişimi Raporu | Cynify",
    description:
      "Yapay zekâ yönetişimi açıklarınızı kanıta dayalı, savunulabilir bir aksiyon planına dönüştüren uzman inceleme raporu.",
  },
  {
    path: "/evidence",
    sitemap: { changefreq: "monthly", priority: 0.7 },
    title: "Kanıt — savunulabilir bir bulgu neye benzer | Cynify",
    description:
      "Cynify bulgularının arkasındaki belgeler: bir bildirim karar dosyası, tahmin yürütmek yerine \"hukuki inceleme gerektirir\" diyen bir mevzuat eşlemesi ve bir atıf dayanağı notu. Kendi dosyalarımızdan alınmıştır.",
  },
  {
    path: "/services/article50-quick-check",
    sitemap: { changefreq: "monthly", priority: 0.8 },
    title: "Madde 50 Hızlı Kontrol — dışarıdan şeffaflık taraması | Cynify",
    description:
      "Sitenize ilk kez gelen bir ziyaretçinin fiilen neyle karşılaştığına dair kısa bir dış tarama: yapay zekâ asistanınız ilk mesajdan önce kendisini tanıtıyor mu ve yayımlanan içerik Madde 50'nin beklediği etiketlemeyi taşıyor mu. Sistem erişimi gerekmez.",
  },
  {
    path: "/terms",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    title: "Kullanım Koşulları | Cynify",
    description:
      "Cynify yapay zekâ yönetişimi değerlendirmeleri, üretilen raporlar ve çalışma alanı erişimi için kullanım koşulları, ödeme ve sorumluluk esasları.",
  },
  {
    path: "/privacy",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    title: "Gizlilik Politikası | Cynify",
    description:
      "Cynify'ın hangi kişisel verileri işlediği, hukuki sebepler, hizmet sağlayıcılar, saklama süreleri ve KVKK ile GDPR kapsamındaki haklarınız.",
  },
  {
    path: "/refunds",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    title: "İade Politikası | Cynify",
    description:
      "Dijital ürünlerde 14 günlük cayma hakkı, ifanın başlamasıyla oluşan istisna, abonelikler, kurumsal satın almalar ve iade talebi süreci.",
  },

  // Locale-bound legal pages (Phase 2 C, 6 September 2026). These are the only
  // routes with a separate URL per language, so they are the only ones that
  // carry hreflang `alternates`; everywhere else the language is a client-side
  // toggle on one URL, and hreflang would claim versions that do not exist. Until now these
  // were served as the bare SPA shell -- homepage title, lang="tr" on the
  // English pages -- which is what crawlers and the PayTR reviewer saw. `lang`
  // sets <html lang> in the prerendered file; the values mirror each page's
  // own meta object.
  {
    path: "/tr/cerez-politikasi",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/cerez-politikasi", en: "/en/cookie-policy" },
    lang: "tr",
    title: "Çerez Politikası | Cynify",
    description:
      "Cynify’ın çerez ve benzeri teknolojileri nasıl kullandığını, hukuki dayanakları, çerez kategorilerini ve tercihlerinizi nasıl yönetebileceğinizi öğrenin.",
  },
  {
    path: "/en/cookie-policy",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/cerez-politikasi", en: "/en/cookie-policy" },
    lang: "en",
    title: "Cookie Policy | Cynify",
    description:
      "How Cynify uses cookies and similar technologies, the legal bases, the cookie categories in use and how you can manage or withdraw your choices.",
  },
  {
    path: "/tr/gizlilik-ve-kvkk-aydinlatma-metni",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/gizlilik-ve-kvkk-aydinlatma-metni", en: "/en/privacy-notice" },
    lang: "tr",
    title: "Gizlilik ve KVKK Aydınlatma Metni | Cynify",
    description:
      "Cynify web sitesinde kişisel verilerin hangi amaçlarla işlendiği, hukuki sebepler, aktarımlar, saklama süreleri ve KVKK kapsamındaki haklarınız.",
  },
  {
    path: "/en/privacy-notice",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/gizlilik-ve-kvkk-aydinlatma-metni", en: "/en/privacy-notice" },
    lang: "en",
    title: "Privacy Notice | Cynify",
    description:
      "How Cynify processes personal data through its website: purposes, legal bases, recipients, international transfers, retention and your GDPR and KVKK rights.",
  },
  {
    path: "/tr/yasal-bilgiler",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/yasal-bilgiler", en: "/en/legal-information" },
    lang: "tr",
    title: "Yasal Bilgiler | Cynify",
    description:
      "cynify.io işleticisinin ticaret unvanı, kayıtlı adresi, vergi ve MERSİS bilgileri ile iletişim kanalları.",
  },
  {
    path: "/en/legal-information",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/yasal-bilgiler", en: "/en/legal-information" },
    lang: "en",
    title: "Legal Information | Cynify",
    description:
      "The registered name, address, tax and MERSİS details and contact channels of the operator of cynify.io.",
  },
  {
    path: "/tr/teslimat-ve-iade-kosullari",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/teslimat-ve-iade-kosullari", en: "/delivery-and-refund" },
    lang: "tr",
    title: "Teslimat ve İade Koşulları | Cynify",
    description: "Cynify dijital hizmetler için teslimat ve iade politikası.",
  },
  {
    path: "/delivery-and-refund",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/teslimat-ve-iade-kosullari", en: "/delivery-and-refund" },
    lang: "en",
    title: "Delivery and Refund Terms | Cynify",
    description: "Cynify delivery and refund policy for digital services.",
  },
  {
    path: "/tr/mesafeli-satis-sozlesmesi",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/mesafeli-satis-sozlesmesi", en: "/distance-sales-agreement" },
    lang: "tr",
    title: "Mesafeli Satış Sözleşmesi | Cynify",
    description: "Cynify dijital hizmetler için Mesafeli Satış Sözleşmesi.",
  },
  {
    path: "/distance-sales-agreement",
    sitemap: { changefreq: "yearly", priority: 0.4 },
    alternates: { tr: "/tr/mesafeli-satis-sozlesmesi", en: "/distance-sales-agreement" },
    lang: "en",
    title: "Distance Sales Agreement | Cynify",
    description: "Cynify Distance Sales Agreement for digital services.",
  },
];

const ARTICLE_SITEMAP = { changefreq: "monthly", priority: 0.7 };

/** Every indexable page: the static list plus one entry per blog article. */
export function seoRoutes(articles) {
  const articleRoutes = articles.map((a) => ({
    path: `/blog/${a.slug}`,
    title: `${a.versions.tr.title} — Cynify`,
    description: a.versions.tr.summary,
    type: "article",
    sitemap: ARTICLE_SITEMAP,
  }));
  return [...staticRoutes, ...articleRoutes];
}

export function sitemapXml(routes) {
  const urls = routes.map(
    (r) =>
      `  <url><loc>${SITE_ORIGIN}${r.path}</loc><changefreq>${r.sitemap.changefreq}</changefreq><priority>${r.sitemap.priority.toFixed(1)}</priority></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** hreflang links for a route with a separate URL per language; x-default is English. */
const alternateLinks = (alternates) =>
  alternates
    ? ["tr", "en"].map((l) => `\n    <link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}${alternates[l]}" />`).join("") +
      `\n    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${alternates.en}" />`
    : "";

/**
 * Head of dist/404.html, which Cloudflare Pages serves with HTTP 404 for any
 * path that has no file. No canonical and no og:url: a missing page must not
 * claim to be the homepage, which is what the SPA fallback made every unknown
 * URL do once bodies were prerendered. noindex for crawlers that ignore status.
 */
export function renderNotFoundHead(template) {
  const title = "Sayfa bulunamadı | Cynify";
  const description = "Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.";
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description" content="[\s\S]*?">/,
      `<meta name="description" content="${description}">\n    <meta name="robots" content="noindex">`,
    )
    .replace(/\s*<meta property="og:url" content="[\s\S]*?" \/>/, "")
    .replace(/<meta property="og:title" content="[\s\S]*?">/, `<meta property="og:title" content="${title}">`)
    .replace(/<meta property="og:description" content="[\s\S]*?">/, `<meta property="og:description" content="${description}">`)
    .replace(/<meta name="twitter:title" content="[\s\S]*?">/, `<meta name="twitter:title" content="${title}">`)
    .replace(/<meta name="twitter:description" content="[\s\S]*?">/, `<meta name="twitter:description" content="${description}">`)
    .replace(/\s*<link rel="canonical" href="[\s\S]*?" \/>/, "");
}

/**
 * The shell (dist/index.html as Vite emits it) with this route's head tags.
 * Social crawlers do not execute JavaScript, so useSeo() alone is not enough.
 */
export function renderHead(template, route) {
  const url = `${SITE_ORIGIN}${route.path}`;
  const image = route.image ?? DEFAULT_IMAGE;
  const type = route.type ?? "website";
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const lang = route.lang ?? "tr";

  return template
    .replace(/<html lang="[a-z-]+">/, `<html lang="${lang}">`)
    .replace(/<meta property="og:locale" content="[\s\S]*?" \/>/, `<meta property="og:locale" content="${lang === "en" ? "en_GB" : "tr_TR"}" />`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[\s\S]*?">/, `<meta name="description" content="${description}">`)
    .replace(/<meta property="og:type" content="[\s\S]*?" \/>/, `<meta property="og:type" content="${type}" />`)
    .replace(/<meta property="og:url" content="[\s\S]*?" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta property="og:image" content="[\s\S]*?" \/>/, `<meta property="og:image" content="${image}" />`)
    .replace(/<meta property="og:title" content="[\s\S]*?">/, `<meta property="og:title" content="${title}">`)
    .replace(/<meta property="og:description" content="[\s\S]*?">/, `<meta property="og:description" content="${description}">`)
    .replace(/<meta name="twitter:image" content="[\s\S]*?" \/>/, `<meta name="twitter:image" content="${image}" />`)
    .replace(/<meta name="twitter:title" content="[\s\S]*?">/, `<meta name="twitter:title" content="${title}">`)
    .replace(/<meta name="twitter:description" content="[\s\S]*?">/, `<meta name="twitter:description" content="${description}">`)
    .replace(
      /<link rel="canonical" href="[\s\S]*?" \/>/,
      `<link rel="canonical" href="${url}" />${alternateLinks(route.alternates)}`,
    );
}
