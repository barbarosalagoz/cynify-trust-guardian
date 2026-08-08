import type { Language } from "@/contexts/LanguageContext";

/** Static public marketing PDFs served from /public/reports — no auth, no forms. */
export const sampleReportPaths: Record<Language, string> = {
  tr: "/reports/cynify-ai-governance-sample-report-tr.pdf",
  en: "/reports/cynify-ai-governance-sample-report-en.pdf",
  fr: "/reports/cynify-ai-governance-sample-report-en.pdf",
};

export const sampleReportPath = (lang: Language) => sampleReportPaths[lang] ?? sampleReportPaths.en;

export const sampleReportCopy: Record<
  Language,
  { cta: string; aria: string; footerLink: string; note: string }
> = {
  tr: {
    cta: "Örnek Raporu İndir",
    aria: "Cynify Yapay Zekâ Yönetişimi Örnek Raporunu PDF olarak indir",
    footerLink: "AI Yönetişim Örnek Raporu",
    note: "Satın almadan önce rapor formatını inceleyin. Örnek rapor tamamen kurgusal veriler kullanır.",
  },
  en: {
    cta: "Download Sample Report",
    aria: "Download Cynify AI Governance Sample Report PDF",
    footerLink: "AI Governance Sample Report",
    note: "See the report format before you buy. The sample uses entirely fictional data.",
  },
  fr: {
    cta: "Télécharger le rapport d'exemple (EN)",
    aria: "Télécharger le rapport d'exemple Cynify sur la gouvernance de l'IA (PDF, EN)",
    footerLink: "Rapport d'exemple sur la gouvernance de l'IA (EN)",
    note: "Consultez le format du rapport avant l'achat. Cet exemple utilise uniquement des données fictives.",
  },
};

export const sampleReportText = (lang: Language) => sampleReportCopy[lang] ?? sampleReportCopy.en;
