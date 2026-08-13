import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import trMd from "@/content/legal/privacy-tr.md?raw";
import enMd from "@/content/legal/privacy-en.md?raw";

const sources: Record<Language, string> = { tr: trMd, en: enMd };
const alternates: Record<Language, string> = { tr: "/privacy", en: "/privacy" };

const meta: Record<Language, { title: string; description: string; toc: string; crumb: string }> = {
  tr: {
    title: "Gizlilik Politikası | Cynify",
    description:
      "Cynify'ın hangi kişisel verileri işlediği, hukuki sebepler, hizmet sağlayıcılar, saklama süreleri ve KVKK ile GDPR kapsamındaki haklarınız.",
    toc: "İçindekiler",
    crumb: "Gizlilik Politikası",
  },
  en: {
    title: "Privacy Policy | Cynify",
    description:
      "What personal data Cynify collects, the lawful bases, the processors we use, retention periods and your rights under KVKK and the GDPR.",
    toc: "Contents",
    crumb: "Privacy Policy",
  },
};

const PrivacyPage = () => {
  const { lang } = useLanguage();
  const m = meta[lang];

  return (
    <LegalPageLayout
      lang={lang}
      markdown={sources[lang]}
      title={m.title}
      description={m.description}
      path="/privacy"
      alternates={alternates}
      tocLabel={m.toc}
      breadcrumbLabel={m.crumb}
    />
  );
};

export default PrivacyPage;
