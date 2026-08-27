import { BadgeCheck, BellRing, RefreshCw, Users } from "lucide-react";
import OfferPage, { type OfferPageContent } from "@/components/site/OfferPage";
import { useLanguage } from "@/contexts/LanguageContext";

const copy: Record<"tr" | "en", OfferPageContent> = {
  tr: {
    seoTitle: "Cynify Uyum Programı — yıllık yapay zekâ uyum üyeliği | Cynify",
    seoDesc:
      "Yılda 2 tazeleme oturumu, çeyreklik online onboarding, mevzuat bültenleri ve doğrulama kodlu sertifikalar. ₺59.900/yıl + KDV, ilk eğitimini alan kurumlara ilk yıl ₺44.900.",
    eyebrow: "Cynify Uyum Programı",
    title: "Tek eğitim yetmez: KVKK, düzenli eğitim ister.",
    sub:
      "KVKK Kişisel Veri Güvenliği Rehberi, çalışanların düzenli olarak eğitilmesini ve mevzuat değiştiğinde eğitimin yenilenmesini bekler. AB Yapay Zekâ Yasası takvimi de sürekli güncellenmektedir. Yıllık üyelik, uyumu tek seferlik bir etkinlik olmaktan çıkarır.",
    priceLabel: "Yıllık üyelik",
    price: "₺59.900/yıl + KDV",
    priceNote: "Kurum başına yıllık üyelik; oturumlar Türkçe veya İngilizce yapılır.",
    badge: "İlk eğitimini alan kurumlara ilk yıl: ₺44.900 + KDV",
    includedTitle: "Programa dâhil olanlar",
    included: [
      { icon: RefreshCw, title: "Yılda 2 tazeleme oturumu", body: "Mevzuat güncellemeleri ve sahadan yeni vakalar üzerine kurgulanır." },
      { icon: Users, title: "Çeyreklik online onboarding", body: "Yeni katılan çalışanlar için üç ayda bir tekrarlanan online oturum." },
      { icon: BellRing, title: "Mevzuat değişikliği bültenleri", body: "Yükümlülük takviminde bir şey değiştiğinde sade ve uygulamaya dönük bilgilendirme." },
      { icon: BadgeCheck, title: "Doğrulama kodlu sertifikalar", body: "Katılım sertifikaları doğrulama kodu taşır; denetimde kanıt niteliğindedir." },
    ],
    note: "Program, AI Okuryazarlığı Eğitimi'nin devamı olarak tasarlanmıştır; eğitimi almamış kurumlar da katılabilir.",
    cta: "Programa katılın",
    formTitle: "Programa katılım talebi",
    formSub: "Kapsam ve takvim için 1 iş günü içinde dönüş yapıyoruz.",
    disclaimer: "Cynify eğitim ve yönetişim desteği sunar; hukuki danışmanlık veya sertifikasyon hizmeti vermez.",
  },
  en: {
    seoTitle: "Cynify Compliance Programme — annual AI compliance membership | Cynify",
    seoDesc:
      "Two refresher sessions a year, quarterly online onboarding, regulatory briefings and verifiable certificates. ₺59,900/year + VAT, first year ₺44,900 after the training.",
    eyebrow: "Cynify Compliance Programme",
    title: "One training is not enough: KVKK expects regular training.",
    sub:
      "The KVKK Personal Data Security Guide expects staff to be trained regularly and re-trained when legislation changes. The EU AI Act timeline keeps moving too. The annual membership turns compliance into a sustained routine.",
    priceLabel: "Annual membership",
    price: "₺59,900/year + VAT",
    priceNote: "Per organisation; sessions delivered in Turkish or English.",
    badge: "First year for organisations that completed the training: ₺44,900 + VAT",
    includedTitle: "What the membership includes",
    included: [
      { icon: RefreshCw, title: "Two refresher sessions a year", body: "Built around regulatory updates and new cases from the field." },
      { icon: Users, title: "Quarterly online onboarding", body: "A recurring online session for employees who joined during the quarter." },
      { icon: BellRing, title: "Regulatory change briefings", body: "Plain, practical notes whenever the obligation calendar shifts." },
      { icon: BadgeCheck, title: "Certificates with verification codes", body: "Attendance certificates carry a verification code and serve as audit evidence." },
    ],
    note: "The programme is designed to follow the AI Literacy Training, but organisations can join without it.",
    cta: "Join the programme",
    formTitle: "Programme membership request",
    formSub: "We reply within one business day with scope and dates.",
    disclaimer: "Cynify provides training and governance support. It does not provide legal advice or certification.",
  },
};

const ComplianceProgrammePage = () => {
  const { lang } = useLanguage();
  return <OfferPage content={copy[lang] ?? copy.tr} serviceInterest="compliance_programme" messagePrefix="[uyum-programi]" />;
};

export default ComplianceProgrammePage;
