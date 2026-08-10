import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/refunds-tr.md?raw";
import enMd from "@/content/legal/refunds-en.md?raw";
import frMd from "@/content/legal/refunds-fr.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd, fr: frMd };
const alternates: Record<Language, string> = { tr: "/refunds", en: "/refunds", fr: "/refunds" };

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
  fr: {
    title: "Politique de remboursement | Cynify",
    description:
      "Droit de rétractation de 14 jours pour les produits numériques, exception liée au début d'exécution, abonnements, achats professionnels et demande de remboursement.",
    toc: "Sommaire",
    crumb: "Politique de remboursement",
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
