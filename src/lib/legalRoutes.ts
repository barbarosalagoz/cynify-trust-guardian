import type { Language } from "@/contexts/LanguageContext";

export const SITE_ORIGIN = "https://cynify.io";

export const cookiePolicyPaths: Record<Language, string> = {
  tr: "/tr/cerez-politikasi",
  en: "/en/cookie-policy",
};

export const privacyNoticePaths: Record<Language, string> = {
  tr: "/tr/gizlilik-ve-kvkk-aydinlatma-metni",
  en: "/en/privacy-notice",
};

export const legalInformationPaths: Record<Language, string> = {
  tr: "/tr/yasal-bilgiler",
  en: "/en/legal-information",
};

export const cookiePolicyPath = (lang: Language) => cookiePolicyPaths[lang] ?? cookiePolicyPaths.en;
export const privacyNoticePath = (lang: Language) => privacyNoticePaths[lang] ?? privacyNoticePaths.en;
export const legalInformationPath = (lang: Language) => legalInformationPaths[lang] ?? legalInformationPaths.en;

export const legalFooterLabels: Record<
  Language,
  { cookiePolicy: string; privacyNotice: string; cookieSettings: string; terms: string; privacy: string; refunds: string; legalInformation: string }
> = {
  tr: {
    cookiePolicy: "Çerez Politikası",
    privacyNotice: "Gizlilik ve KVKK Aydınlatma Metni",
    cookieSettings: "Çerez Ayarları",
    terms: "Kullanım Koşulları",
    privacy: "Gizlilik Politikası",
    refunds: "İade Politikası",
    legalInformation: "Yasal Bilgiler",
  },
  en: {
    cookiePolicy: "Cookie Policy",
    privacyNotice: "Privacy Notice",
    cookieSettings: "Cookie Settings",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    refunds: "Refund Policy",
    legalInformation: "Legal Information",
  },
};