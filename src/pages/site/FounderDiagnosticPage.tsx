import { ClipboardList, FileText, LifeBuoy, MessagesSquare, Target } from "lucide-react";
import OfferPage, { type OfferPageContent } from "@/components/site/OfferPage";
import { useLanguage } from "@/contexts/LanguageContext";

const copy: Record<"tr" | "en", OfferPageContent> = {
  tr: {
    seoTitle: "Founder Diagnostic — önce AI değil, darboğaz | Cynify",
    seoDesc:
      "Girişimler için yapılandırılmış teşhis: 90 dakikalık görüşme, 8 alanlı yazılı rapor, 30 günlük deney planı ve 1 hafta asenkron destek. ₺12.900 + KDV lansman fiyatı.",
    eyebrow: "Founder Diagnostic",
    title: "Önce AI değil, darboğaz.",
    sub:
      "Çoğu girişim yanlış soruyla başlar: 'Hangi yapay zekâ aracını kullanmalıyız?' Doğru soru şudur: büyümeyi bugün ne durduruyor? Founder Diagnostic, işinizi sekiz alanda yapılandırılmış biçimde inceler ve önce çözülmesi gereken darboğazı isimlendirir.",
    priceLabel: "Teşhis bedeli",
    price: "₺12.900 + KDV",
    priceNote: "Tek kurucu veya kurucu ekip için; uzaktan yapılır.",
    badge: "Lansman fiyatı",
    includedTitle: "Süreç ve çıktılar",
    included: [
      { icon: ClipboardList, title: "Ön form", body: "Görüşmeden önce iş modelinizi, metriklerinizi ve mevcut tıkanmalarınızı toplarız." },
      { icon: MessagesSquare, title: "90 dakikalık yapılandırılmış görüşme", body: "Sohbet değil; her alanı sırayla açan yapılandırılmış bir teşhis oturumu." },
      { icon: FileText, title: "8 alanlı yazılı rapor", body: "Problem, Kanıt, Müşteri, Pazar, Ürün, Farklılaşma, Değer & Fiyat, GTM." },
      { icon: Target, title: "30 günlük deney planı", body: "Sıraya konmuş, ölçülebilir deneyler — her biri tek bir varsayımı test eder." },
      { icon: LifeBuoy, title: "1 hafta asenkron destek", body: "Rapordan sonraki bir hafta boyunca e-posta üzerinden soru–cevap." },
    ],
    note: "Rapor, kurucunun kendi dilinde yazılır ve yatırımcı sunumu yerine karar almak için tasarlanmıştır.",
    calloutTitle: "Founder Pack",
    calloutBody: "Founder Diagnostic + Workflow Sprint birlikte ₺39.900 + KDV (ayrı ayrı ₺42.800).",
    cta: "Ön görüşme planla",
    formTitle: "Ön görüşme talebi",
    formSub: "Kısa bir mesajla nerede takıldığınızı yazın; 1 iş günü içinde dönüyoruz.",
    disclaimer: "Cynify yatırım, hukuk veya vergi danışmanlığı vermez.",
  },
  en: {
    seoTitle: "Founder Diagnostic — the bottleneck before the AI | Cynify",
    seoDesc:
      "A structured diagnostic for founders: 90-minute session, an eight-part written report, a 30-day experiment plan and one week of async support. ₺12,900 + VAT launch price.",
    eyebrow: "Founder Diagnostic",
    title: "The bottleneck first, the AI second.",
    sub:
      "Most startups start with the wrong question: which AI tool should we use? The right question is what is stopping growth today. The Founder Diagnostic reviews the business across eight areas and names the bottleneck to solve first.",
    priceLabel: "Diagnostic fee",
    price: "₺12,900 + VAT",
    priceNote: "For a founder or founding team; delivered remotely.",
    badge: "Launch price",
    includedTitle: "Process and deliverables",
    included: [
      { icon: ClipboardList, title: "Intake form", body: "We collect your business model, metrics and current blockers before the session." },
      { icon: MessagesSquare, title: "90-minute structured session", body: "Not a chat — a structured diagnostic that opens each area in turn." },
      { icon: FileText, title: "Eight-part written report", body: "Problem, Evidence, Customer, Market, Product, Differentiation, Value & Pricing, GTM." },
      { icon: Target, title: "30-day experiment plan", body: "Sequenced, measurable experiments — each one testing a single assumption." },
      { icon: LifeBuoy, title: "One week of async support", body: "Email question and answer for a week after the report." },
    ],
    note: "The report is written for decisions, not for an investor deck.",
    calloutTitle: "Founder Pack",
    calloutBody: "Founder Diagnostic + Workflow Sprint together: ₺39,900 + VAT (₺42,800 separately).",
    cta: "Book an intro call",
    formTitle: "Intro call request",
    formSub: "Tell us in a line where you are stuck; we reply within one business day.",
    disclaimer: "Cynify does not provide investment, legal or tax advice.",
  },
};

const FounderDiagnosticPage = () => {
  const { lang } = useLanguage();
  return (
    <OfferPage
      content={copy[lang] ?? copy.tr}
      serviceInterest="founder_diagnostic"
      messagePrefix="[founder-diagnostic]"
      buySku="founder-diagnostic"
    />
  );
};

export default FounderDiagnosticPage;
