import type { Language } from "@/contexts/LanguageContext";

/**
 * Single source of truth for the public sample report download.
 * Future updates ship as new versioned filenames (e.g. -v2) — change the href here only.
 */
export const SAMPLE_REPORT_BY_LOCALE: Record<
  Language,
  { href: string; label: string; aria: string; hint: string; footerLink: string; note: string }
> = {
  tr: {
    href: "/samples/cynify-ornek-rapor-tr.pdf",
    label: "Örnek Raporu İndir",
    aria: "Cynify örnek raporunu PDF olarak indir",
    hint: "PDF",
    footerLink: "Yapay Zekâ Yönetişimi Örnek Raporu",
    note: "Satın almadan önce rapor formatını inceleyin. Örnek rapor tamamen kurgusal veriler kullanır.",
  },
  en: {
    href: "/samples/cynify-sample-report-en.pdf",
    label: "Download the sample report",
    aria: "Download the Cynify sample report as a PDF",
    hint: "PDF",
    footerLink: "AI Governance Sample Report",
    note: "See the report format before you buy. The sample uses entirely fictional data.",
  },
  fr: {
    href: "/samples/cynify-rapport-exemple-fr.pdf",
    label: "Télécharger le rapport d'exemple",
    aria: "Télécharger le rapport d'exemple Cynify au format PDF",
    hint: "PDF",
    footerLink: "Rapport d'exemple sur la gouvernance de l'IA",
    note: "Consultez le format du rapport avant l'achat. Cet exemple utilise uniquement des données fictives.",
  },
};

export const sampleReport = (lang: Language) => SAMPLE_REPORT_BY_LOCALE[lang] ?? SAMPLE_REPORT_BY_LOCALE.tr;

/** Filename used for the download attribute. */
export const sampleReportFileName = (lang: Language) => sampleReport(lang).href.split("/").pop() ?? "";

export const sampleReportPath = (lang: Language) => sampleReport(lang).href;
export const sampleReportText = (lang: Language) => {
  const r = sampleReport(lang);
  return { cta: r.label, aria: r.aria, footerLink: r.footerLink, note: r.note };
};
