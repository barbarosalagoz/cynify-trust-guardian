import type { Language } from "@/contexts/LanguageContext";

export const SITE_ORIGIN = "https://cynify.io";

export const cookiePolicyPaths: Record<Language, string> = {
  tr: "/tr/cerez-politikasi",
  en: "/en/cookie-policy",
  fr: "/fr/politique-de-cookies",
};

export const privacyNoticePaths: Record<Language, string> = {
  tr: "/tr/gizlilik-ve-kvkk-aydinlatma-metni",
  en: "/en/privacy-notice",
  fr: "/fr/politique-de-confidentialite",
};

export const cookiePolicyPath = (lang: Language) => cookiePolicyPaths[lang] ?? cookiePolicyPaths.en;
export const privacyNoticePath = (lang: Language) => privacyNoticePaths[lang] ?? privacyNoticePaths.en;

export const legalFooterLabels: Record<Language, { cookiePolicy: string; privacyNotice: string; cookieSettings: string }> = {
  tr: {
    cookiePolicy: "Çerez Politikası",
    privacyNotice: "Gizlilik ve KVKK Aydınlatma Metni",
    cookieSettings: "Çerez Ayarları",
  },
  en: {
    cookiePolicy: "Cookie Policy",
    privacyNotice: "Privacy Notice",
    cookieSettings: "Cookie Settings",
  },
  fr: {
    cookiePolicy: "Politique de cookies",
    privacyNotice: "Politique de confidentialité",
    cookieSettings: "Paramètres des cookies",
  },
};