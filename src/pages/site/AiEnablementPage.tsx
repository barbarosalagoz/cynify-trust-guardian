import { Lightbulb, Rocket, Target, Users } from "lucide-react";
import OfferPage, { type OfferPageContent } from "@/components/site/OfferPage";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: {
    page: {
      seoTitle: "AI Enablement — girişim ve kurum atölyeleri | Cynify",
      seoDesc:
        "Girişimler için uygulamalı AI Enablement atölyeleri ve kurumsal atölye: yarım gün ₺39.900, tam gün ₺69.900 + KDV. Ekibiniz kendi iş akışını tasarlar.",
      eyebrow: "AI Enablement",
      title: "Ekibiniz kendi iş akışını tasarlar.",
      sub:
        "Dinlenen bir eğitim değil, çalışılan bir atölye. Katılımcılar kendi işlerinden bir darboğaz getirir, atölye sonunda uygulanabilir bir kullanım alanı ve deney planıyla çıkar.",
      priceLabel: "Kurumsal atölye",
      price: "Yarım gün ₺39.900 + KDV",
      priceNote: "20 kişiye kadar; Türkçe veya İngilizce.",
      secondaryPrice: "Tam gün: ₺69.900 + KDV",
      includedTitle: "Girişim atölyesi çıktıları",
      included: [
        { icon: Target, title: "1 darboğaz", body: "Ekibin üzerinde anlaştığı, önceliklendirilmiş tek tıkanma noktası." },
        { icon: Lightbulb, title: "1 kullanım alanı", body: "Bu darboğaza karşılık gelen, hemen denenebilir tek yapay zekâ kullanım alanı." },
        { icon: Rocket, title: "30 günlük deney planı", body: "Ölçütleri ve sorumlusu belli, sıraya konmuş deneyler." },
        { icon: Users, title: "Topluluk iş birliği", body: "Hızlandırıcılar, kuluçka merkezleri ve girişim toplulukları için ortak atölye programı kurgularız." },
      ],
      note: "AI Okuryazarlığı Eğitimi, EU AI Act Madde 4 uyum yükümlülüğünü kapatır; AI Enablement ise ekibinizin kendi iş akışlarını tasarladığı uygulamalı bir atölyedir.",
      cta: "Ön görüşme planla",
      formTitle: "Atölye talebi",
      formSub: "Ekip büyüklüğünü ve hedefinizi yazın; formatı birlikte seçelim.",
      disclaimer: "Cynify eğitim ve yönetişim desteği sunar; hukuki danışmanlık veya sertifikasyon hizmeti vermez.",
    } as OfferPageContent,
  },
  en: {
    page: {
      seoTitle: "AI Enablement — startup and corporate workshops | Cynify",
      seoDesc:
        "Hands-on AI Enablement workshops for startups, plus the corporate workshop: half day ₺39,900, full day ₺69,900 + VAT. Your team designs its own workflow.",
      eyebrow: "AI Enablement",
      title: "Your team designs its own workflow.",
      sub:
        "A workshop you work in, not a training you watch. Participants bring a bottleneck from their own work and leave with a usable use case and an experiment plan.",
      priceLabel: "Corporate workshop",
      price: "Half day ₺39,900 + VAT",
      priceNote: "Up to 20 people; Turkish or English.",
      secondaryPrice: "Full day: ₺69,900 + VAT",
      includedTitle: "Startup workshop outcomes",
      included: [
        { icon: Target, title: "One bottleneck", body: "A single prioritised blocker the team agrees on." },
        { icon: Lightbulb, title: "One use case", body: "One AI use case matched to that bottleneck and testable immediately." },
        { icon: Rocket, title: "30-day experiment plan", body: "Sequenced experiments with owners and success criteria." },
        { icon: Users, title: "Community collaboration", body: "We run joint workshop programmes with accelerators, incubators and startup communities." },
      ],
      note: "The AI Literacy Training covers the EU AI Act Article 4 obligation; AI Enablement is a hands-on workshop where your team designs its own workflows.",
      cta: "Book an intro call",
      formTitle: "Workshop request",
      formSub: "Tell us your team size and goal and we will pick the format together.",
      disclaimer: "Cynify provides training and governance support. It does not provide legal advice or certification.",
    } as OfferPageContent,
  },
};

const AiEnablementPage = () => {
  const { lang } = useLanguage();
  const t = copy[lang] ?? copy.tr;
  return <OfferPage content={t.page} serviceInterest="ai_enablement" messagePrefix="[ai-enablement]" />;
};

export default AiEnablementPage;
