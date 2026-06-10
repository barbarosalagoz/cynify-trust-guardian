// Blog content for Cynify.
// NOTE: Source folders provided by stakeholder (not directly accessible by Lovable):
//   https://drive.google.com/drive/folders/1vOeTmlGHAXbedzPhnxpEuLxNwvycDgj4
//   https://drive.google.com/drive/folders/152EVmenCNk4nflP_v1j3sNY0HVJgciv7
// Replace the placeholder posts below with real content as it becomes available.

export type Lang = "en" | "tr";

export interface BlogPost {
  slug: string;
  category: { en: string; tr: string };
  title: { en: string; tr: string };
  excerpt: { en: string; tr: string };
  publishedAt: string; // ISO date
  readMinutes: number;
  externalUrl?: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "patient-data-trust-health-tourism",
    category: { en: "Patient Data Security", tr: "Hasta Verisi Güvenliği" },
    title: {
      en: "Why Patient Data Trust is the New Competitive Edge in Health Tourism",
      tr: "Sağlık Turizminde Yeni Rekabet Avantajı: Hasta Verisi Güveni",
    },
    excerpt: {
      en: "International patients increasingly choose providers that can demonstrably protect their personal and medical data. Here is how to make trust operational.",
      tr: "Uluslararası hastalar, kişisel ve tıbbi verilerini kanıtlanabilir şekilde koruyan sağlayıcıları tercih ediyor. Güveni nasıl operasyonel hâle getirebilirsiniz?",
    },
    publishedAt: "2026-05-12",
    readMinutes: 6,
  },
  {
    slug: "kvkk-gdpr-checklist-clinics",
    category: { en: "KVKK / GDPR Compliance", tr: "KVKK / GDPR Uyumluluk" },
    title: {
      en: "KVKK & GDPR Checklist for Clinics Handling Cross-Border Patients",
      tr: "Sınır Ötesi Hasta Yöneten Klinikler için KVKK ve GDPR Kontrol Listesi",
    },
    excerpt: {
      en: "A practical 12-point checklist for clinics, hospitals and coordination teams that share patient data across countries.",
      tr: "Sınır ötesi hasta verisi paylaşan klinikler, hastaneler ve koordinasyon ekipleri için 12 maddelik pratik kontrol listesi.",
    },
    publishedAt: "2026-05-02",
    readMinutes: 8,
  },
  {
    slug: "secure-medical-document-vault",
    category: { en: "Document Management", tr: "Belge Yönetimi" },
    title: {
      en: "From WhatsApp Chaos to a Secure Medical Document Vault",
      tr: "WhatsApp Karmaşasından Güvenli Tıbbi Belge Kasasına",
    },
    excerpt: {
      en: "Passports, reports and treatment plans should not live in chats. Here is how a controlled vault reduces risk while speeding coordination.",
      tr: "Pasaport, rapor ve tedavi planları sohbetlerde yaşamamalı. Kontrollü bir kasa hem riski azaltır hem koordinasyonu hızlandırır.",
    },
    publishedAt: "2026-04-20",
    readMinutes: 5,
  },
  {
    slug: "role-based-access-control-rbac",
    category: { en: "Access Control", tr: "Erişim Kontrolü" },
    title: {
      en: "Role-Based Access Control (RBAC) for Health Tourism Teams",
      tr: "Sağlık Turizmi Ekipleri için Rol Tabanlı Erişim Kontrolü (RBAC)",
    },
    excerpt: {
      en: "Coordinators, doctors, hospital partners and auditors should each see only what their role requires. How RBAC keeps trust intact.",
      tr: "Koordinatör, doktor, hastane ortağı ve denetçi yalnızca rolünün gerektirdiğini görmelidir. RBAC güveni nasıl korur?",
    },
    publishedAt: "2026-04-08",
    readMinutes: 6,
  },
  {
    slug: "digital-consent-management",
    category: { en: "Digital Consent", tr: "Dijital Onam" },
    title: {
      en: "Digital Consent Management: A Foundation for Patient Trust",
      tr: "Dijital Onam Yönetimi: Hasta Güveninin Temeli",
    },
    excerpt: {
      en: "Versioned, revocable, time-stamped patient consents — the legal basis for everything you do with patient data.",
      tr: "Versiyonlanabilen, geri çekilebilen ve zaman damgalı hasta onamları — hasta verisiyle yaptığınız her şeyin hukuki dayanağı.",
    },
    publishedAt: "2026-03-26",
    readMinutes: 5,
  },
  {
    slug: "audit-ready-evidence-center",
    category: { en: "Audit Readiness", tr: "Denetim Hazırlığı" },
    title: {
      en: "Building an Audit-Ready Evidence Center for Healthcare Compliance",
      tr: "Sağlık Uyumluluğu için Denetime Hazır Kanıt Merkezi Kurmak",
    },
    excerpt: {
      en: "What evidence to collect, how to store it, and how to retrieve it in minutes when an auditor or partner asks.",
      tr: "Hangi kanıtları toplamalı, nasıl saklamalı ve denetçi ya da ortak sorduğunda dakikalar içinde nasıl ulaşmalısınız?",
    },
    publishedAt: "2026-03-14",
    readMinutes: 7,
  },
  {
    slug: "nis2-readiness-healthcare",
    category: { en: "NIS2 Readiness", tr: "NIS2 Hazırlığı" },
    title: {
      en: "NIS2 for Healthcare and Health Tourism: What to Do This Quarter",
      tr: "Sağlık ve Sağlık Turizmi için NIS2: Bu Çeyrekte Ne Yapmalı?",
    },
    excerpt: {
      en: "A pragmatic, 90-day plan to move from awareness to demonstrable NIS2 readiness for healthcare operators.",
      tr: "Sağlık operatörleri için farkındalıktan kanıtlanabilir NIS2 hazırlığına geçişin 90 günlük pratik planı.",
    },
    publishedAt: "2026-02-28",
    readMinutes: 9,
  },
  {
    slug: "international-patient-data-transfer",
    category: { en: "Medical Tourism Data Privacy", tr: "Medikal Turizm Veri Gizliliği" },
    title: {
      en: "Securing International Patient Data Transfers Across Partners",
      tr: "Ortaklar Arasında Uluslararası Hasta Verisi Transferini Güvenceye Almak",
    },
    excerpt: {
      en: "Time-bound permissions, encrypted channels and a complete audit trail — the operational backbone of cross-border patient coordination.",
      tr: "Süreli yetkiler, şifreli kanallar ve eksiksiz denetim izi — sınır ötesi hasta koordinasyonunun operasyonel omurgası.",
    },
    publishedAt: "2026-02-10",
    readMinutes: 6,
  },
];