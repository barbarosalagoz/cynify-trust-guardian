import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/terms-tr.md?raw";
import enMd from "@/content/legal/terms-en.md?raw";
import frMd from "@/content/legal/terms-fr.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd, fr: frMd };
const alternates: Record<Language, string> = { tr: "/terms", en: "/terms", fr: "/terms" };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "Kullanım Koşulları | Cynify",
    description:
      "Cynify yapay zekâ yönetişimi değerlendirmeleri, üretilen raporlar ve çalışma alanı erişimi için kullanım koşulları, ödeme ve sorumluluk esasları.",
    toc: "İçindekiler",
    crumb: "Kullanım Koşulları",
  },
  en: {
    title: "Terms of Service | Cynify",
    description:
      "Terms for Cynify's AI governance assessments, generated reports and workspace access: accounts, fees, intellectual property, liability and governing law.",
    toc: "Contents",
    crumb: "Terms of Service",
  },
  fr: {
    title: "Conditions d'utilisation | Cynify",
    description:
      "Conditions applicables aux évaluations de gouvernance de l'IA, aux rapports générés et à l'espace de travail Cynify : comptes, tarifs, responsabilité, droit applicable.",
    toc: "Sommaire",
    crumb: "Conditions d'utilisation",
  },
};

const TermsPage = () => {
  const { lang } = useLanguage();
  const m = meta[lang];

  return (
    <LegalPageLayout
      lang={lang}
      markdown={sources[lang]}
      title={m.title}
      description={m.description}
      path="/terms"
      alternates={alternates}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default TermsPage;
