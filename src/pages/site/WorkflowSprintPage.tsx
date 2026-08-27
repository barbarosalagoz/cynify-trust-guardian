import { BookOpen, GitBranch, Library, Repeat, Workflow } from "lucide-react";
import OfferPage, { type OfferPageContent } from "@/components/site/OfferPage";
import { useLanguage } from "@/contexts/LanguageContext";

const copy: Record<"tr" | "en", OfferPageContent> = {
  tr: {
    seoTitle: "Workflow Sprint — tek iş akışını uçtan uca kurma | Cynify",
    seoDesc:
      "Tek bir iş akışını tetikleyiciden metriğe kadar tasarlar, prompt kütüphanesi ve SOP ile devrederiz. ₺29.900 + KDV. Founder Pack ile ₺39.900.",
    eyebrow: "Workflow Sprint",
    title: "Tek iş akışı, uçtan uca çalışır hâlde.",
    sub:
      "Genel 'AI stratejisi' değil: seçtiğiniz tek bir iş akışını tetikleyicisinden ölçüm metriğine kadar kurar, ekibinizin devralabileceği belgelerle teslim ederiz.",
    priceLabel: "Sprint bedeli",
    price: "₺29.900 + KDV",
    priceNote: "Tek iş akışı; uzaktan yürütülür.",
    includedTitle: "Dâhil olanlar",
    included: [
      { icon: Workflow, title: "Tek iş akışı", body: "Birlikte seçtiğimiz, ölçülebilir etkisi olan tek bir süreç." },
      { icon: GitBranch, title: "Tetikleyici → metrik tasarımı", body: "Akışın nerede başladığı, kimin onayladığı ve neyle ölçüleceği netleşir." },
      { icon: Library, title: "Prompt kütüphanesi", body: "Kuruma özel, sürümlenmiş ve test edilmiş prompt seti." },
      { icon: BookOpen, title: "SOP", body: "Adım adım standart çalışma prosedürü; yeni çalışan da uygulayabilir." },
      { icon: Repeat, title: "2 iterasyon", body: "Gerçek kullanımdan sonra iki tur ince ayar." },
      { icon: BookOpen, title: "Devir dokümanı", body: "Bakım, sınırlar ve riskler dâhil eksiksiz devir." },
    ],
    excludedTitle: "Hariç olanlar",
    excluded: ["Sistem entegrasyonu", "Özel yazılım geliştirme", "Model eğitimi"],
    calloutTitle: "Founder Pack",
    calloutBody: "Founder Diagnostic + Workflow Sprint birlikte ₺39.900 + KDV (ayrı ayrı ₺42.800).",
    cta: "Ön görüşme planla",
    formTitle: "Sprint talebi",
    formSub: "Hangi iş akışını düşündüğünüzü yazın; kapsamı birlikte netleştirelim.",
    disclaimer: "Cynify araç satıcısı değildir; kullandığınız araçlardan bağımsız çalışır.",
  },
  en: {
    seoTitle: "Workflow Sprint — one workflow, end to end | Cynify",
    seoDesc:
      "We design one workflow from trigger to metric and hand it over with a prompt library and an SOP. ₺29,900 + VAT, or ₺39,900 in the Founder Pack.",
    eyebrow: "Workflow Sprint",
    title: "One workflow, running end to end.",
    sub:
      "Not a general AI strategy: we build one workflow of your choice from its trigger to its metric and hand it over with documentation your team can own.",
    priceLabel: "Sprint fee",
    price: "₺29,900 + VAT",
    priceNote: "One workflow; delivered remotely.",
    includedTitle: "What is included",
    included: [
      { icon: Workflow, title: "One workflow", body: "A single process we choose together, with measurable impact." },
      { icon: GitBranch, title: "Trigger to metric design", body: "Where the flow starts, who approves it and how it is measured." },
      { icon: Library, title: "Prompt library", body: "A versioned, tested prompt set specific to your organisation." },
      { icon: BookOpen, title: "SOP", body: "A step-by-step standard operating procedure a new joiner can follow." },
      { icon: Repeat, title: "Two iterations", body: "Two rounds of tuning after real usage." },
      { icon: BookOpen, title: "Handover document", body: "Maintenance, limits and risks included." },
    ],
    excludedTitle: "Not included",
    excluded: ["System integration", "Custom software development", "Model training"],
    calloutTitle: "Founder Pack",
    calloutBody: "Founder Diagnostic + Workflow Sprint together: ₺39,900 + VAT (₺42,800 separately).",
    cta: "Book an intro call",
    formTitle: "Sprint request",
    formSub: "Tell us which workflow you have in mind and we will scope it together.",
    disclaimer: "Cynify does not resell tools and works independently of your stack.",
  },
};

const WorkflowSprintPage = () => {
  const { lang } = useLanguage();
  return <OfferPage content={copy[lang] ?? copy.tr} serviceInterest="workflow_sprint" messagePrefix="[workflow-sprint]" />;
};

export default WorkflowSprintPage;
