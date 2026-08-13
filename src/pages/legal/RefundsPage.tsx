import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/refunds-tr.md?raw";
import enMd from "@/content/legal/refunds-en.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd };
const alternates: Record<Language, string> = { tr: "/refunds", en: "/refunds" };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "İade Politikası | Cynify",
    description:
      "Dijital ürünlerde 14 günlük cayma hakkı, ifanın başlamasıyla oluşan istisna, abonelikler, kurumsal satın almalar ve iade talebi süreci.",
    toc: "İçindekiler",
    crumb: "İade Politikası",
  },
  en: {
    title: "Refund Policy | Cynify",
    description:
      "The 14-day right of withdrawal for digital products, the exception once performance has begun, subscriptions, business purchases and how to request a refund.",
    toc: "Contents",
    crumb: "Refund Policy",
  },
};

const RefundsPage = () => {
  const { lang } = useLanguage();
  const m = meta[lang];

  return (
    <LegalPageLayout
      lang={lang}
      markdown={sources[lang]}
      title={m.title}
      description={m.description}
      path="/refunds"
      alternates={alternates}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default RefundsPage;
