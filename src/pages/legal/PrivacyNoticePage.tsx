import { useEffect } from "react";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { privacyNoticePaths } from "@/lib/legalRoutes";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/privacy-notice-tr.md?raw";
import enMd from "@/content/legal/privacy-notice-en.md?raw";
import frMd from "@/content/legal/privacy-notice-fr.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd, fr: frMd };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "Gizlilik ve KVKK Aydınlatma Metni | Cynify",
    description:
      "Cynify web sitesinde kişisel verilerin hangi amaçlarla işlendiği, hukuki sebepler, aktarımlar, saklama süreleri ve KVKK kapsamındaki haklarınız.",
    toc: "İçindekiler",
    crumb: "Gizlilik ve KVKK Aydınlatma Metni",
  },
  en: {
    title: "Privacy Notice | Cynify",
    description:
      "How Cynify processes personal data through its website: purposes, legal bases, recipients, international transfers, retention and your GDPR and KVKK rights.",
    toc: "Contents",
    crumb: "Privacy Notice",
  },
  fr: {
    title: "Politique de confidentialité | Cynify",
    description:
      "Comment Cynify traite les données personnelles via son site : finalités, bases légales, destinataires, transferts, conservation et vos droits RGPD et KVKK.",
    toc: "Sommaire",
    crumb: "Politique de confidentialité",
  },
};

const PrivacyNoticePage = ({ lang }: { lang: Language }) => {
  const { lang: activeLang, setLang } = useLanguage();

  useEffect(() => {
    if (activeLang !== lang) setLang(lang);
  }, [activeLang, lang, setLang]);

  const m = meta[lang];

  return (
    <LegalPageLayout
      lang={lang}
      markdown={sources[lang]}
      title={m.title}
      description={m.description}
      path={privacyNoticePaths[lang]}
      alternates={privacyNoticePaths}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default PrivacyNoticePage;
