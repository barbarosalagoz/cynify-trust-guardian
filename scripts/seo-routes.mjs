// Crawler-visible metadata for the public routes, emitted as static HTML at build
// time by the prerender plugin in vite.config.ts. Values mirror the default (tr)
// copy in src/i18n/site.ts, src/data/articles.ts and src/lib/webinar.ts; useSeo()
// still owns in-browser title/meta behaviour for both languages.
export const SITE_ORIGIN = "https://cynify.io";
export const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/cynify-brand.png`;

export const seoRoutes = [
  {
    path: "/",
    title: "Cynify | Yapay zekâ yönetişimi, kanıt ve düzenleyici hazırlık",
    description:
      "Yapay zekâ kullanımınızın oluşturduğu kontrol boşluklarını, eksik kanıtları ve öncelikli adımları gösteren atıflı yönetişim raporları. AB Yapay Zekâ Yasası hazırlığı, Madde 4 okuryazarlık, Madde 50 şeffaflık, KVKK ve GDPR.",
  },
  {
    path: "/ai-governance",
    title: "Yapay Zekâ Yönetişimi Değerlendirmesi — Cynify",
    description:
      "Kanıta dayalı değerlendirme, atıflı bulgular ve SHA-256 ile doğrulanabilir Türkçe/İngilizce yönetişim raporları. AB Yapay Zekâ Yasası, KVKK ve GDPR ekseninde hazırlık desteği.",
  },
  {
    path: "/compliance",
    title: "Çerçeveler: AB Yapay Zekâ Yasası, KVKK ve GDPR — Cynify",
    description:
      "Cynify; kontrolleri ve bulguları AB Yapay Zekâ Yasası, KVKK ve GDPR ile ilişkilendirir; neyin yürürlükte, neyin yaklaşan yükümlülük olduğunu ayırt eder.",
  },
  {
    path: "/about",
    title: "Hakkımızda — Cynify",
    description:
      "Eğitimcilikten teknolojiye geçen bir kurucunun hikâyesi: iki çalışma dili, BT altyapısı geçmişi ve kendi araçlarını yapay zekâ ile geliştiren bir yaklaşım.",
  },
  {
    path: "/contact",
    title: "İletişim — Cynify",
    description: "Yapay zekâ yönetişimi, denetim ve eğitim hakkında konuşalım. hello@cynify.io",
  },
  {
    path: "/blog",
    title: "Blog — Yapay zekâ yönetişimi ve uyumluluk yazıları | Cynify",
    description:
      "AB Yapay Zekâ Yasası, KVKK ve GDPR'ın Türkiye'deki şirketler için ne anlama geldiğini anlatan kısa, uygulamaya dönük yazılar.",
  },
  {
    path: "/webinar",
    title: "Webinar: Şirketinizin Yapay Zekâ Riski | Cynify",
    description:
      "19 Ağustos 2026 oturumu tamamlandı. Yönetim, IT ve İnsan Kaynakları ekipleri için şirket içi yapay zekâ riski oturumu — kaydı talep edebilir veya bir sonraki oturumdan haberdar olabilirsiniz.",
    image: `${SITE_ORIGIN}/webinar/luma_cover_square.png`,
  },
  {
    path: "/egitim",
    title: "Yapay Zekâ Okuryazarlığı Eğitimi | Cynify",
    description:
      "Kurum içi yarım günlük yapay zekâ okuryazarlığı eğitimi: ₺34.900 + KDV, 20 kişiye kadar. Lansman fiyatı ₺27.900 — ilk 5 kurumsal müşteri veya 30 Eylül 2026'ya kadar. Madde 4 kayıt paketi dâhil.",
  },
  {
    path: "/uyum-programi",
    title: "Cynify Uyum Programı — yıllık yapay zekâ uyum üyeliği | Cynify",
    description:
      "Yılda 2 tazeleme oturumu, çeyreklik online onboarding, mevzuat bültenleri ve doğrulama kodlu sertifikalar. ₺59.900/yıl + KDV; ilk yıl ₺44.900.",
  },
  {
    path: "/founder-diagnostic",
    title: "Founder Diagnostic — önce AI değil, darboğaz | Cynify",
    description:
      "Girişimler için 90 dakikalık yapılandırılmış teşhis, 8 alanlı yazılı rapor ve 30 günlük deney planı. ₺12.900 + KDV lansman fiyatı.",
  },
  {
    path: "/workflow-sprint",
    title: "Workflow Sprint — tek iş akışını uçtan uca kurun | Cynify",
    description:
      "Tek iş akışı tetikleyiciden metriğe tasarlanır; prompt kütüphanesi, SOP ve 2 iterasyonla devredilir. ₺29.900 + KDV.",
  },
  {
    path: "/ai-enablement",
    title: "AI Enablement — girişim ve kurum atölyeleri | Cynify",
    description:
      "Uygulamalı atölye: ekibiniz kendi iş akışını tasarlar. Kurumsal yarım gün ₺39.900, tam gün ₺69.900 + KDV.",
  },

  {
    path: "/pricing",
    title: "Fiyatlandırma — Eğitimden denetime yapay zekâ uyum yolu | Cynify",
    description:
      "Ücretsiz mini risk testinden AI okuryazarlığı eğitimine, yıllık Cynify Uyum Programı'na ve AI Kullanım Risk Denetimi'ne kadar dört adımlı uyum yolu ve güncel fiyatlar.",
  },
  {
    path: "/quick-scan",
    title: "Ücretsiz AI Yönetişimi Hızlı Tarama | Cynify",
    description:
      "10 soruda kuruluşunuzun yapay zekâ yönetişimi hazırlığını ölçün; sonuçları anında görün ve öncelikli adımları öğrenin.",
  },
  {
    path: "/expert-report",
    title: "Uzman AI Yönetişimi Raporu | Cynify",
    description:
      "Yapay zekâ yönetişimi açıklarınızı kanıta dayalı, savunulabilir bir aksiyon planına dönüştüren uzman inceleme raporu.",
  },
  {
    path: "/blog/eu-ai-act-turkish-companies",
    title: "EU AI Act Türk Şirketlerini Neden İlgilendiriyor? — Cynify",
    description:
      "\"Biz Türkiye'deyiz, AB kanunu bizi bağlamaz.\" Bu cümleyi çok duyuyoruz — ve çoğu zaman yanlış.",
    type: "article",
  },
  {
    path: "/blog/kvkk-ai-every-prompt-data-processing",
    title: "KVKK ve Yapay Zekâ: Her Prompt Bir Veri İşleme Faaliyetidir — Cynify",
    description:
      "Bir çalışanınız müşteri şikâyetini ChatGPT'ye yapıştırıp \"buna kibar bir cevap yaz\" dediğinde, hukuken ne olur?",
    type: "article",
  },
  {
    path: "/blog/gdpr-turkish-companies-eu",
    title: "GDPR ve Türk Şirketleri: AB'ye Dokunan Herkesin Bilmesi Gerekenler — Cynify",
    description: "GDPR bir AB tüzüğü — ama uygulama alanı AB'de kurulu şirketlerle sınırlı değil.",
    type: "article",
  },
  {
    path: "/terms",
    title: "Kullanım Koşulları | Cynify",
    description:
      "Cynify yapay zekâ yönetişimi değerlendirmeleri, üretilen raporlar ve çalışma alanı erişimi için kullanım koşulları, ödeme ve sorumluluk esasları.",
  },
  {
    path: "/privacy",
    title: "Gizlilik Politikası | Cynify",
    description:
      "Cynify'ın hangi kişisel verileri işlediği, hukuki sebepler, hizmet sağlayıcılar, saklama süreleri ve KVKK ile GDPR kapsamındaki haklarınız.",
  },
  {
    path: "/refunds",
    title: "İade Politikası | Cynify",
    description:
      "Dijital ürünlerde 14 günlük cayma hakkı, ifanın başlamasıyla oluşan istisna, abonelikler, kurumsal satın almalar ve iade talebi süreci.",
  },
];
