import { useEffect } from "react";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { cookiePolicyPaths } from "@/lib/legalRoutes";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/cookie-policy-tr.md?raw";
import enMd from "@/content/legal/cookie-policy-en.md?raw";
import frMd from "@/content/legal/cookie-policy-fr.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd, fr: frMd };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "Çerez Politikası | Cynify",
    description:
      "Cynify’ın çerez ve benzeri teknolojileri nasıl kullandığını, hukuki dayanakları, çerez kategorilerini ve tercihlerinizi nasıl yönetebileceğinizi öğrenin.",
    toc: "İçindekiler",
    crumb: "Çerez Politikası",
  },
  en: {
    title: "Cookie Policy | Cynify",
    description:
      "How Cynify uses cookies and similar technologies, the legal bases, the cookie categories in use and how you can manage or withdraw your choices.",
    toc: "Contents",
    crumb: "Cookie Policy",
  },
  fr: {
    title: "Politique de cookies | Cynify",
    description:
      "Comment Cynify utilise les cookies et technologies similaires, les bases juridiques, les catégories de cookies et la gestion ou le retrait de vos choix.",
    toc: "Sommaire",
    crumb: "Politique de cookies",
  },
};

const CookiePolicyPage = ({ lang }: { lang: Language }) => {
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
      path={cookiePolicyPaths[lang]}
      alternates={cookiePolicyPaths}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default CookiePolicyPage;