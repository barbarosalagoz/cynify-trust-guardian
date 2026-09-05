import { useEffect } from "react";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { legalInformationPaths } from "@/lib/legalRoutes";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/legal-information-tr.md?raw";
import enMd from "@/content/legal/legal-information-en.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "Yasal Bilgiler | Cynify",
    description:
      "cynify.io işleticisinin ticaret unvanı, kayıtlı adresi, vergi ve MERSİS bilgileri ile iletişim kanalları.",
    toc: "İçindekiler",
    crumb: "Yasal Bilgiler",
  },
  en: {
    title: "Legal Information | Cynify",
    description:
      "The registered name, address, tax and MERSİS details and contact channels of the operator of cynify.io.",
    toc: "Contents",
    crumb: "Legal Information",
  },
};

const LegalInformationPage = ({ lang }: { lang: Language }) => {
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
      path={legalInformationPaths[lang]}
      alternates={legalInformationPaths}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default LegalInformationPage;
