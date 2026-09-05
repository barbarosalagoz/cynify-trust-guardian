import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type Language = "en" | "tr";

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const stored = localStorage.getItem("cynify_lang");
    return stored === "en" ? stored : "tr";
  });

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    localStorage.setItem("cynify_lang", l);
  }, []);

  const t = useCallback((key: string): string => {
    const parts = key.split(".");
    let val: unknown = translations[lang] ?? translations.en;
    for (const p of parts) {
      if (val && typeof val === "object") val = (val as Record<string, unknown>)[p];
      else return key;
    }
    return typeof val === "string" ? val : key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

const translations: Partial<Record<Language, Record<string, unknown>>> = {
  en: {
    login: {
      sideText: "Manage AI governance from one secure workspace. Inventory AI systems, support controls with evidence, manage findings and generate versioned governance reports.",
      protectedRecords: "AI Systems Inventory",
      secureAccess: "Evidence-Backed Controls",
      auditReady: "Audit-Ready Reports",
      welcomeBack: "Welcome back",
      signInToWorkspace: "Sign in to your workspace",
      email: "Email",
      password: "Password",
      signingIn: "Signing in...",
      signIn: "Sign In",
      forgotPassword: "Forgot your password?",
      orgCredentials: "Sign in to your Cynify AI Governance Workspace with your organization credentials.",
      newToCynify: "Don't have an account?",
      signUp: "Request access",
      requestAccess: "Request access",
      backToHomepage: "← Back to homepage",
    },
    delivery: {
      title: "Delivery and Refund Terms",
      metaDesc: "Cynify delivery and refund policy for digital services.",
      lastUpdated: "Last Updated: April 2026",
      intro: "Cynify provides digital services and software solutions. No physical products are shipped as part of our service offering.",
      noShippingTitle: "1. Delivery",
      noShippingDesc:
        "All services provided by Cynify are delivered digitally, by e-mail and through online access; no physical shipping is performed. Services that include an expert-prepared report are delivered by e-mail within 3 business days of payment. Digital delivery includes:",
      noShippingList: [
        "Account activation and access to the Cynify platform",
        "Access credentials delivered via email",
        "Panel and dashboard access through web browsers",
        "Digital documents, reports, and compliance tools",
        "Online support and consultation services",
      ],
      timelineTitle: "2. Delivery Timeline",
      timelineDesc: "Upon successful payment, access to Cynify services is typically activated within:",
      timelineList: [
        "Within 3 business days, by email, for expert-prepared reports such as the Article 50 Quick Check and the Founder Diagnostic",
        "Instant access for standard platform subscriptions",
        "Up to 24 hours for custom configurations or enterprise setups",
        "Up to 48 hours for onboarding packages requiring manual setup",
      ],
      refundTitle: "3. Refund and Cancellation Policy",
      refundDesc: "Refund requests are evaluated on a case-by-case basis. The following conditions apply:",
      refundList: [
        "Refund requests must be submitted within 14 days of purchase",
        "Services that have been fully activated and used are generally not eligible for refund",
        "If a service cannot be delivered due to technical issues on our end, a full refund will be issued",
        "Subscription cancellations take effect at the end of the current billing period",
      ],
      supportTitle: "4. Technical Support",
      supportDesc: "If you experience any technical issues with accessing or using our services, please contact our support team at support@cynify.io. We are committed to resolving any delivery or access issues promptly.",
    },
    distanceSales: {
      title: "Distance Sales Agreement",
      metaDesc: "Cynify Distance Sales Agreement for digital services.",
      lastUpdated: "Last Updated: September 2026",
      intro: "This Distance Sales Agreement (the \"Agreement\") is entered into between the Seller and the Buyer for the purchase of digital services through the Cynify platform.",
      sellerTitle: "1. Seller Information",
      sellerName: "Company Name: BlockForge Akademi Eğitim Danışmanlık Limited Şirketi",
      sellerAddress: "Address: Kızılırmak Mahallesi, 1443. Cadde No: 25, 06530 Çankaya/Ankara, Türkiye",
      sellerEmail: "Email: hello@cynify.io",
      sellerPhone: "Phone: +90 533 817 70 01",
      buyerTitle: "2. Buyer Information",
      buyerDesc: "The Buyer's identity and contact information are recorded during the registration and payment process on the Cynify platform.",
      subjectTitle: "3. Subject of the Agreement",
      subjectDesc: "This Agreement governs the terms and conditions of the digital services purchased by the Buyer through the Cynify platform, operated by BlockForge Akademi Eğitim Danışmanlık Limited Şirketi.",
      serviceTitle: "4. Service and Payment Details",
      serviceDesc: "The specific service package, pricing, and payment terms are presented to the Buyer prior to purchase confirmation. Payments are collected by the Seller through its payment institution infrastructure, and the invoice is issued by the Seller. Prices are shown exclusive of VAT and other applicable taxes unless otherwise stated, and the final amount is presented to the Buyer before payment is confirmed.",
      deliveryTitle: "5. Digital Delivery",
      deliveryDesc: "Services are delivered digitally through account activation, email communication, and online platform access. No physical delivery is performed. Platform access is granted on successful payment. Services that include an expert-prepared report — such as the Article 50 Quick Check and the Founder Diagnostic — are prepared by a specialist and delivered by email within 3 business days.",
      cancellationTitle: "6. Right of Withdrawal",
      cancellationDesc: "In accordance with applicable consumer protection regulations, the Buyer acknowledges that:",
      cancellationList: [
        "Digital services that have been fully delivered and activated may not be subject to the right of withdrawal",
        "The Buyer may request cancellation before the service is activated",
        "Refund requests after service activation are handled according to our Delivery and Refund Terms",
      ],
      disputeTitle: "7. Dispute Resolution",
      disputeDesc: "Any disputes arising from this Agreement shall be resolved in accordance with the laws of the Republic of Türkiye. The courts and enforcement offices of Ankara shall have jurisdiction. If the Buyer acts as a consumer, the Buyer keeps the right to apply to the consumer arbitration committees and courts of the Buyer's place of residence.",
      generalTitle: "8. General Provisions",
      generalDesc: "By completing a purchase on the Cynify platform, the Buyer confirms that they have read, understood, and accepted all terms of this Agreement. This Agreement is governed by Turkish consumer protection law and related regulations.",
    },
  },
  tr: {
    login: {
      sideText: "AI yönetişiminizi tek güvenli çalışma alanında yönetin. AI sistemlerinizi envanterleyin, kontrollerinizi kanıtlarla destekleyin, bulguları yönetin ve sürümlenmiş yönetişim raporları oluşturun.",
      protectedRecords: "AI Sistem Envanteri",
      secureAccess: "Kanıt Destekli Kontroller",
      auditReady: "Denetime Hazır Raporlar",
      welcomeBack: "Tekrar hoş geldiniz",
      signInToWorkspace: "Çalışma alanınıza giriş yapın",
      email: "E-posta",
      password: "Şifre",
      signingIn: "Giriş yapılıyor...",
      signIn: "Giriş Yap",
      forgotPassword: "Şifrenizi mi unuttunuz?",
      orgCredentials: "Cynify AI Governance Workspace çalışma alanınıza kuruluş kimlik bilgilerinizle giriş yapın.",
      newToCynify: "Hesabınız yok mu?",
      signUp: "Erişim talep edin",
      requestAccess: "Erişim talep edin",
      backToHomepage: "← Ana sayfaya dön",
    },
    delivery: {
      title: "Teslimat ve İade Koşulları",
      metaDesc: "Cynify dijital hizmetler için teslimat ve iade politikası.",
      lastUpdated: "Son Güncelleme: Nisan 2026",
      intro: "Cynify dijital hizmetler ve yazılım çözümleri sunmaktadır. Hizmet kapsamımızda herhangi bir fiziksel ürün gönderimi yapılmamaktadır.",
      noShippingTitle: "1. Teslimat",
      noShippingDesc:
        "Cynify tarafından sunulan tüm hizmetler dijital olarak, e-posta ve çevrimiçi erişim yoluyla teslim edilir; fiziksel gönderim yapılmaz. Uzman tarafından hazırlanan rapor içeren hizmetler, ödemenin ardından 3 iş günü içinde e-posta ile teslim edilir. Dijital teslimat şunları kapsar:",
      noShippingList: [
        "Cynify platformuna hesap aktivasyonu ve erişim",
        "E-posta yoluyla gönderilen erişim kimlik bilgileri",
        "Web tarayıcıları aracılığıyla panel ve kontrol paneli erişimi",
        "Dijital belgeler, raporlar ve uyumluluk araçları",
        "Çevrimiçi destek ve danışmanlık hizmetleri",
      ],
      timelineTitle: "2. Teslimat Süresi",
      timelineDesc: "Başarılı ödeme sonrasında Cynify hizmetlerine erişim genellikle aşağıdaki sürelerde sağlanmaktadır:",
      timelineList: [
        "Madde 50 Hızlı Kontrol ve Kurucu Teşhisi gibi uzman tarafından hazırlanan raporlar için 3 iş günü içinde e-posta ile teslim",
        "Standart platform abonelikleri için anında erişim",
        "Özel yapılandırma veya kurumsal kurulumlar için 24 saate kadar",
        "Manuel kurulum gerektiren katılım paketleri için 48 saate kadar",
      ],
      refundTitle: "3. İade ve İptal Politikası",
      refundDesc: "İade talepleri vaka bazında değerlendirilmektedir. Aşağıdaki koşullar geçerlidir:",
      refundList: [
        "İade talepleri satın alma tarihinden itibaren 14 gün içinde yapılmalıdır",
        "Tamamen aktive edilmiş ve kullanılmış hizmetler genellikle iade kapsamında değildir",
        "Tarafımızdaki teknik sorunlar nedeniyle hizmet teslim edilemezse tam iade yapılır",
        "Abonelik iptalleri mevcut fatura döneminin sonunda yürürlüğe girer",
      ],
      supportTitle: "4. Teknik Destek",
      supportDesc: "Hizmetlerimize erişim veya kullanım konusunda herhangi bir teknik sorun yaşarsanız, lütfen support@cynify.io adresinden destek ekibimizle iletişime geçin. Teslimat veya erişim sorunlarını derhal çözmeyi taahhüt ediyoruz.",
    },
    distanceSales: {
      title: "Mesafeli Satış Sözleşmesi",
      metaDesc: "Cynify dijital hizmetler için Mesafeli Satış Sözleşmesi.",
      lastUpdated: "Son Güncelleme: Eylül 2026",
      intro: "İşbu Mesafeli Satış Sözleşmesi (\"Sözleşme\"), Satıcı ile Alıcı arasında Cynify platformu üzerinden dijital hizmetlerin satın alınması amacıyla akdedilmiştir.",
      sellerTitle: "1. Satıcı Bilgileri",
      sellerName: "Ticari Unvan: BlockForge Akademi Eğitim Danışmanlık Limited Şirketi",
      sellerAddress: "Adres: Kızılırmak Mahallesi, 1443. Cadde No: 25, 06530 Çankaya/Ankara, Türkiye",
      sellerEmail: "E-posta: hello@cynify.io",
      sellerPhone: "Telefon: +90 533 817 70 01",
      buyerTitle: "2. Alıcı Bilgileri",
      buyerDesc: "Alıcının kimlik ve iletişim bilgileri, Cynify platformundaki kayıt ve ödeme sürecinde kaydedilmektedir.",
      subjectTitle: "3. Sözleşmenin Konusu",
      subjectDesc: "İşbu Sözleşme, Alıcının BlockForge Akademi Eğitim Danışmanlık Limited Şirketi tarafından işletilen Cynify platformu üzerinden satın aldığı dijital hizmetlerin şart ve koşullarını düzenlemektedir.",
      serviceTitle: "4. Hizmet ve Ödeme Detayları",
      serviceDesc: "Belirli hizmet paketi, fiyatlandırma ve ödeme koşulları, satın alma onayından önce Alıcıya sunulmaktadır. Ödemeler, Satıcı tarafından ödeme kuruluşu altyapısı üzerinden tahsil edilir; faturayı Satıcı düzenler. Aksi belirtilmedikçe fiyatlar KDV ve uygulanabilir diğer vergiler hariç gösterilir ve nihai tutar, ödeme onayından önce Alıcıya sunulur.",
      deliveryTitle: "5. Dijital Teslimat",
      deliveryDesc: "Hizmetler, hesap aktivasyonu, e-posta iletişimi ve çevrimiçi platform erişimi aracılığıyla dijital olarak teslim edilmektedir. Fiziksel teslimat yapılmamaktadır. Platform erişimi, başarılı ödemenin ardından sağlanır. Uzman tarafından hazırlanan rapor içeren hizmetler — Madde 50 Hızlı Kontrol ve Kurucu Teşhisi gibi — bir uzman tarafından hazırlanır ve 3 iş günü içinde e-posta ile teslim edilir.",
      cancellationTitle: "6. Cayma Hakkı",
      cancellationDesc: "Yürürlükteki tüketici koruma mevzuatı uyarınca Alıcı aşağıdaki hususları kabul eder:",
      cancellationList: [
        "Tamamen teslim edilmiş ve aktive edilmiş dijital hizmetler cayma hakkı kapsamında olmayabilir",
        "Alıcı, hizmet aktive edilmeden önce iptal talebinde bulunabilir",
        "Hizmet aktivasyonu sonrasındaki iade talepleri, Teslimat ve İade Koşullarımıza göre değerlendirilir",
      ],
      disputeTitle: "7. Uyuşmazlık Çözümü",
      disputeDesc: "İşbu Sözleşme'den doğan her türlü uyuşmazlık, Türkiye Cumhuriyeti kanunlarına göre çözümlenecektir. Ankara mahkemeleri ve icra daireleri yetkilidir. Alıcı'nın tüketici sıfatıyla hareket etmesi hâlinde, ikametgâhının bulunduğu yerdeki tüketici hakem heyetlerine ve mahkemelere başvurma hakkı saklıdır.",
      generalTitle: "8. Genel Hükümler",
      generalDesc: "Cynify platformu üzerinden satın alma işlemini tamamlayarak Alıcı, işbu Sözleşme'nin tüm şartlarını okuduğunu, anladığını ve kabul ettiğini onaylar. İşbu Sözleşme, Türk tüketici koruma kanunu ve ilgili mevzuat hükümlerine tabidir.",
    },
  },
};
