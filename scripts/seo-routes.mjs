// The one list of indexable pages. scripts/prerender.mjs writes, from this
// list and nothing else, each page's crawler-visible <head>, its prerendered
// body and dist/sitemap.xml -- so a page cannot be in the sitemap without a
// head, or have a head without being in the sitemap.
//
// Static pages are listed here by hand; blog articles are generated from
// src/data/articles.ts and long-form co-authored pieces from
// src/data/longform.ts by seoRoutes() below, so publishing either is an edit
// to that file only. Routed pages that must never be indexed (auth,
// purchase results, the signed-in area) are listed in client-routes.mjs, and
// src/test/route-manifest.test.ts fails for any route in src/App.tsx that is in
// neither list.
//
// Titles and descriptions mirror the default (tr) copy in src/i18n/site.ts and
// src/lib/webinar.ts; useSeo() still owns in-browser title/meta for both
// languages.
export const SITE_ORIGIN = "https://cynify.io";
export const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/cynify-brand.png`;

// Long-form co-authored pieces: one URL per language, English original at
// /en/articles/<slug>, Turkish translation at /tr/makaleler/<slug>. The blog
// at /blog/* is a separate, older family (one URL, in-page language toggle)
// and is not touched by any of this. src/data/longform.ts derives each
// version's path from these prefixes, and scripts/parity-check.sh uses them
// to know which sitemap URLs must carry hreflang.
export const LONGFORM_PREFIXES = { en: "/en/articles/", tr: "/tr/makaleler/" };
/** Where scripts/prerender.mjs writes the per-article social image, under dist/. */
export const longformOgPath = (lang, slug) => `/og/articles/${lang}/${slug}.png`;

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
    title: "Ücretsiz AB hazırlık taraması | Cynify",
    description:
      "Sitenize ve satış kanallarınıza AB'deki bir müşterinin gözüyle bakıyoruz. Sonucu 3 iş günü içinde tek sayfalık bir özet olarak gönderiyoruz. Ücret yok, taahhüt yok.",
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
      "Kurum içi yarım günlük yapay zekâ okuryazarlığı eğitimi: ₺34.900 + KDV, 20 kişiye kadar. Madde 4 kayıt paketi dâhil.",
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
      "Girişimler için 90 dakikalık yapılandırılmış teşhis, 8 alanlı yazılı rapor ve 30 günlük deney planı. ₺12.900 + KDV.",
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

/**
 * Every indexable page: the static list, one entry per blog article and one
 * entry per language of each long-form piece. A long-form entry carries
 * `lang`, the hreflang pair, its generated og:image and an `article` object
 * that renderHead turns into article:* meta and the Article JSON-LD.
 */
export function seoRoutes(articles, longform = []) {
  const articleRoutes = articles.map((a) => ({
    path: `/blog/${a.slug}`,
    title: `${a.versions.tr.title} — Cynify`,
    description: a.versions.tr.summary,
    type: "article",
    sitemap: ARTICLE_SITEMAP,
  }));
  const longformRoutes = longform.flatMap((a) => {
    const alternates = { tr: a.versions.tr.path, en: a.versions.en.path };
    return ["en", "tr"].map((lang) => {
      const v = a.versions[lang];
      return {
        path: v.path,
        lang,
        alternates,
        title: `${v.title} — Cynify`,
        description: v.description,
        type: "article",
        image: `${SITE_ORIGIN}${v.ogImage}`,
        sitemap: ARTICLE_SITEMAP,
        article: {
          headline: v.title,
          publishedTime: a.datePublished,
          modifiedTime: a.dateModified,
          authors: a.authors.map((author) => ({ name: author.name, role: author.role[lang], url: author.url })),
        },
      };
    });
  });
  return [...staticRoutes, ...articleRoutes, ...longformRoutes];
}

/**
 * How many hreflang links a route's head carries: three (tr, en, x-default)
 * where the page has a URL per language, none elsewhere. Used by
 * scripts/parity-check.sh, which sees only the deployed sitemap URLs.
 */
export function hreflangLinkCount(path) {
  const entry = staticRoutes.find((r) => r.path === path);
  if (entry) return entry.alternates ? 3 : 0;
  return Object.values(LONGFORM_PREFIXES).some((prefix) => path.startsWith(prefix)) ? 3 : 0;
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

/** The Article JSON-LD for a long-form route: both authors, both dates, from the data. */
export function articleJsonLd(route) {
  const { article } = route;
  const url = `${SITE_ORIGIN}${route.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.headline,
    description: route.description,
    inLanguage: route.lang,
    url,
    mainEntityOfPage: url,
    image: route.image ?? DEFAULT_IMAGE,
    datePublished: article.publishedTime,
    dateModified: article.modifiedTime,
    author: article.authors.map((a) => ({ "@type": "Person", name: a.name, jobTitle: a.role, url: a.url })),
    publisher: {
      "@type": "Organization",
      name: "Cynify",
      url: SITE_ORIGIN,
      logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/brand/cynify-lockup-navy.png` },
    },
  };
}

/**
 * article:published_time, article:modified_time, one article:author per
 * author and the JSON-LD, for a route with an `article` object. Static in the
 * prerendered head only, like canonical and hreflang: the page adds none of
 * it at runtime, so a crawler that renders JavaScript sees one copy.
 */
const articleHead = (route) => {
  if (!route.article) return "";
  const { article } = route;
  const meta = [
    `<meta property="article:published_time" content="${escapeHtml(article.publishedTime)}" />`,
    `<meta property="article:modified_time" content="${escapeHtml(article.modifiedTime)}" />`,
    ...article.authors.map((a) => `<meta property="article:author" content="${escapeHtml(a.url)}" />`),
  ];
  // "<" cannot end the script element early once escaped inside the JSON.
  const ld = JSON.stringify(articleJsonLd(route)).replace(/</g, "\\u003c");
  return `\n    ${meta.join("\n    ")}\n    <script type="application/ld+json">${ld}</script>`;
};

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
      `<link rel="canonical" href="${url}" />${alternateLinks(route.alternates)}${articleHead(route)}`,
    );
}
