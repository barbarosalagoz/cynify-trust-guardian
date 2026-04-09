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
    return stored === "tr" ? "tr" : "en";
  });

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    localStorage.setItem("cynify_lang", l);
  }, []);

  const t = useCallback((key: string): string => {
    const parts = key.split(".");
    let val: unknown = translations[lang];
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

const translations: Record<Language, Record<string, unknown>> = {
  en: {
    nav: {
      features: "Features",
      howItWorks: "How It Works",
      modules: "Modules",
      contact: "Contact",
      signIn: "Sign In",
      requestDemo: "Request Demo",
    },
    footer: {
      corporate: "Corporate",
      aboutUs: "About Us",
      contact: "Contact",
      legal: "Legal",
      privacyPolicy: "Privacy Policy",
      deliveryRefund: "Delivery and Refund Terms",
      distanceSales: "Distance Sales Agreement",
      payments: "Payments",
      blockforgeNote: "Cynify is a brand operating under Blockforge. Payments made through this website are processed by Blockforge.",
      copyright: "© {year} Cynify. Patient Data Trust.",
      securePayments: "Secure Payments",
    },
    about: {
      title: "About Cynify",
      metaDesc: "Learn about Cynify, a Blockforge brand providing compliance infrastructure for health tourism.",
      intro: "Cynify is a digital compliance and operational infrastructure platform designed specifically for health tourism providers, clinics, and patient coordination teams.",
      blockforge: "Cynify operates under Blockforge, a technology company focused on building secure, scalable digital infrastructure for regulated industries.",
      servicesTitle: "Our Services",
      servicesDesc: "Cynify provides a comprehensive suite of digital tools designed to help healthcare organizations manage patient data securely, maintain regulatory compliance, and streamline operational workflows.",
      servicesList: [
        "Secure patient data management and document handling",
        "GDPR, KVKK, and NIS2 compliance workflow automation",
        "Audit trail generation and governance reporting",
        "Digital consent management and tracking",
        "Security incident monitoring and response",
        "Appointment and treatment coordination tools",
      ],
      companyInfoTitle: "Company Information",
      companyName: "Legal Company Name",
      companyNameVal: "Blockforge Teknoloji A.Ş.",
      address: "Address",
      addressVal: "Istanbul, Turkey (Full address to be provided)",
      email: "Email",
      emailVal: "info@cynify.io",
      phone: "Phone",
      phoneVal: "+90 (XXX) XXX XX XX",
      taxInfo: "Tax / VAT Number",
      taxInfoVal: "To be provided",
    },
    privacy: {
      title: "Privacy Policy",
      metaDesc: "Cynify Privacy Policy — learn how we collect, use, and protect your personal data.",
      lastUpdated: "Last Updated: April 2026",
      intro: "At Cynify (operated by Blockforge), we are committed to protecting your privacy and ensuring the security of your personal data. This Privacy Policy explains how we collect, use, store, and protect information when you use our platform and services.",
      dataCollectedTitle: "1. Data We Collect",
      dataCollectedDesc: "We may collect the following categories of personal data:",
      dataCollectedList: [
        "Identity information: name, surname, email address, phone number",
        "Account information: login credentials, organization details, user role",
        "Usage data: pages visited, features used, session duration, IP address",
        "Payment information: billing details processed securely through our payment infrastructure",
        "Communication data: messages sent through our contact forms or support channels",
      ],
      whyCollectTitle: "2. Why We Collect Data",
      whyCollectDesc: "We collect personal data for the following purposes:",
      whyCollectList: [
        "To provide, maintain, and improve our services",
        "To process transactions and send related information",
        "To communicate with you about your account, updates, and support requests",
        "To ensure platform security and prevent fraud",
        "To comply with legal obligations, including GDPR and KVKK requirements",
      ],
      cookiesTitle: "3. Cookies",
      cookiesDesc: "We use essential cookies to maintain your session and preferences. We may also use analytics cookies to understand how our platform is used. You can manage your cookie preferences through your browser settings.",
      thirdPartyTitle: "4. Third-Party Services",
      thirdPartyDesc: "We may share limited data with trusted third-party service providers who assist us in operating our platform, including:",
      thirdPartyList: [
        "Payment processors (e.g., iyzico) for secure payment handling",
        "Analytics providers for platform usage insights",
        "Cloud infrastructure providers for data hosting and processing",
      ],
      paymentTitle: "5. Payment Processing",
      paymentDesc: "Payments on this platform are processed securely through iyzico and related payment infrastructure. We do not store your full credit card details on our servers. All payment data is handled in compliance with PCI-DSS standards.",
      retentionTitle: "6. Data Retention",
      retentionDesc: "We retain your personal data only for as long as necessary to fulfill the purposes outlined in this policy, or as required by applicable law. When data is no longer needed, it is securely deleted or anonymized.",
      rightsTitle: "7. Your Rights",
      rightsDesc: "Under GDPR and KVKK, you have the right to:",
      rightsList: [
        "Access your personal data and request a copy",
        "Request correction of inaccurate data",
        "Request deletion of your personal data",
        "Object to or restrict certain data processing activities",
        "Data portability",
        "Withdraw consent at any time",
      ],
      contactTitle: "8. Contact Us",
      contactDesc: "For privacy-related requests, questions, or concerns, please contact us at:",
      contactEmail: "privacy@cynify.io",
    },
    delivery: {
      title: "Delivery and Refund Terms",
      metaDesc: "Cynify delivery and refund policy for digital services.",
      lastUpdated: "Last Updated: April 2026",
      intro: "Cynify provides digital services and software solutions. No physical products are shipped as part of our service offering.",
      noShippingTitle: "1. Digital Delivery",
      noShippingDesc: "All services provided by Cynify are delivered digitally. This includes:",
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
      lastUpdated: "Last Updated: April 2026",
      intro: "This Distance Sales Agreement (the \"Agreement\") is entered into between the Seller and the Buyer for the purchase of digital services through the Cynify platform.",
      sellerTitle: "1. Seller Information",
      sellerName: "Company Name: Blockforge Teknoloji A.Ş.",
      sellerAddress: "Address: Istanbul, Turkey",
      sellerEmail: "Email: info@cynify.io",
      sellerPhone: "Phone: +90 (XXX) XXX XX XX",
      buyerTitle: "2. Buyer Information",
      buyerDesc: "The Buyer's identity and contact information are recorded during the registration and payment process on the Cynify platform.",
      subjectTitle: "3. Subject of the Agreement",
      subjectDesc: "This Agreement governs the terms and conditions of the digital services purchased by the Buyer through the Cynify platform, operated by Blockforge Teknoloji A.Ş.",
      serviceTitle: "4. Service and Payment Details",
      serviceDesc: "The specific service package, pricing, and payment terms are presented to the Buyer prior to purchase confirmation. All prices are inclusive of applicable taxes unless otherwise stated. Payments are processed securely through iyzico payment infrastructure.",
      deliveryTitle: "5. Digital Delivery",
      deliveryDesc: "Services are delivered digitally through account activation, email communication, and online platform access. No physical delivery is performed. Access is typically granted within 24 hours of successful payment.",
      cancellationTitle: "6. Right of Withdrawal",
      cancellationDesc: "In accordance with applicable consumer protection regulations, the Buyer acknowledges that:",
      cancellationList: [
        "Digital services that have been fully delivered and activated may not be subject to the right of withdrawal",
        "The Buyer may request cancellation before the service is activated",
        "Refund requests after service activation are handled according to our Delivery and Refund Terms",
      ],
      disputeTitle: "7. Dispute Resolution",
      disputeDesc: "Any disputes arising from this Agreement shall be resolved in accordance with the laws of the Republic of Turkey. The competent courts and consumer arbitration committees of Istanbul shall have jurisdiction.",
      generalTitle: "8. General Provisions",
      generalDesc: "By completing a purchase on the Cynify platform, the Buyer confirms that they have read, understood, and accepted all terms of this Agreement. This Agreement is governed by Turkish consumer protection law and related regulations.",
    },
    contact: {
      title: "Contact Us",
      metaDesc: "Get in touch with the Cynify team.",
      intro: "We'd love to hear from you. Whether you have questions about our services, need technical support, or want to explore partnership opportunities, our team is here to help.",
      emailLabel: "Email",
      emailVal: "info@cynify.io",
      phoneLabel: "Phone",
      phoneVal: "+90 (XXX) XXX XX XX",
      addressLabel: "Address",
      addressVal: "Istanbul, Turkey",
      supportText: "Our support team typically responds within 24 hours on business days. For urgent matters, please include \"URGENT\" in your email subject line.",
      formName: "Full Name",
      formEmail: "Email Address",
      formSubject: "Subject",
      formMessage: "Message",
      formSubmit: "Send Message",
      formPlaceholderName: "Your full name",
      formPlaceholderEmail: "you@example.com",
      formPlaceholderSubject: "How can we help?",
      formPlaceholderMessage: "Tell us more about your inquiry...",
    },
  },
  tr: {
    nav: {
      features: "Özellikler",
      howItWorks: "Nasıl Çalışır",
      modules: "Modüller",
      contact: "İletişim",
      signIn: "Giriş Yap",
      requestDemo: "Demo Talep Et",
    },
    footer: {
      corporate: "Kurumsal",
      aboutUs: "Hakkımızda",
      contact: "İletişim",
      legal: "Yasal",
      privacyPolicy: "Gizlilik Politikası",
      deliveryRefund: "Teslimat ve İade Koşulları",
      distanceSales: "Mesafeli Satış Sözleşmesi",
      payments: "Ödeme",
      blockforgeNote: "Cynify, Blockforge bünyesinde faaliyet gösteren bir markadır. Bu web sitesi üzerinden yapılan ödemeler Blockforge tarafından tahsil edilmektedir.",
      copyright: "© {year} Cynify. Hasta Veri Güvence Platformu.",
      securePayments: "Güvenli Ödeme",
    },
    about: {
      title: "Hakkımızda",
      metaDesc: "Cynify hakkında bilgi edinin. Sağlık turizmi için uyumluluk altyapısı sunan bir Blockforge markası.",
      intro: "Cynify, sağlık turizmi sağlayıcıları, klinikler ve hasta koordinasyon ekipleri için özel olarak tasarlanmış dijital uyumluluk ve operasyonel altyapı platformudur.",
      blockforge: "Cynify, düzenlemeye tabi sektörler için güvenli ve ölçeklenebilir dijital altyapı inşa etmeye odaklanan bir teknoloji şirketi olan Blockforge bünyesinde faaliyet göstermektedir.",
      servicesTitle: "Hizmetlerimiz",
      servicesDesc: "Cynify, sağlık kuruluşlarının hasta verilerini güvenli bir şekilde yönetmelerine, yasal düzenlemelere uyum sağlamalarına ve operasyonel iş akışlarını kolaylaştırmalarına yardımcı olmak üzere tasarlanmış kapsamlı bir dijital araç paketi sunmaktadır.",
      servicesList: [
        "Güvenli hasta verisi yönetimi ve belge işleme",
        "GDPR, KVKK ve NIS2 uyumluluk iş akışı otomasyonu",
        "Denetim izi oluşturma ve yönetişim raporlama",
        "Dijital onam yönetimi ve takibi",
        "Güvenlik olayları izleme ve müdahale",
        "Randevu ve tedavi koordinasyon araçları",
      ],
      companyInfoTitle: "Şirket Bilgileri",
      companyName: "Ticari Unvan",
      companyNameVal: "Blockforge Teknoloji A.Ş.",
      address: "Adres",
      addressVal: "İstanbul, Türkiye (Tam adres eklenecektir)",
      email: "E-posta",
      emailVal: "info@cynify.io",
      phone: "Telefon",
      phoneVal: "+90 (XXX) XXX XX XX",
      taxInfo: "Vergi / KDV Numarası",
      taxInfoVal: "Eklenecektir",
    },
    privacy: {
      title: "Gizlilik Politikası",
      metaDesc: "Cynify Gizlilik Politikası — kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu hakkında bilgi edinin.",
      lastUpdated: "Son Güncelleme: Nisan 2026",
      intro: "Cynify (Blockforge tarafından işletilmektedir) olarak, gizliliğinizi korumayı ve kişisel verilerinizin güvenliğini sağlamayı taahhüt ediyoruz. Bu Gizlilik Politikası, platformumuzu ve hizmetlerimizi kullandığınızda bilgilerinizi nasıl topladığımızı, kullandığımızı, sakladığımızı ve koruduğumuzu açıklamaktadır.",
      dataCollectedTitle: "1. Topladığımız Veriler",
      dataCollectedDesc: "Aşağıdaki kişisel veri kategorilerini toplayabiliriz:",
      dataCollectedList: [
        "Kimlik bilgileri: ad, soyad, e-posta adresi, telefon numarası",
        "Hesap bilgileri: giriş kimlik bilgileri, kuruluş detayları, kullanıcı rolü",
        "Kullanım verileri: ziyaret edilen sayfalar, kullanılan özellikler, oturum süresi, IP adresi",
        "Ödeme bilgileri: ödeme altyapımız aracılığıyla güvenli şekilde işlenen fatura detayları",
        "İletişim verileri: iletişim formlarımız veya destek kanallarımız üzerinden gönderilen mesajlar",
      ],
      whyCollectTitle: "2. Verileri Neden Topluyoruz",
      whyCollectDesc: "Kişisel verileri aşağıdaki amaçlarla topluyoruz:",
      whyCollectList: [
        "Hizmetlerimizi sağlamak, sürdürmek ve iyileştirmek",
        "İşlemleri gerçekleştirmek ve ilgili bilgileri göndermek",
        "Hesabınız, güncellemeler ve destek talepleri hakkında sizinle iletişim kurmak",
        "Platform güvenliğini sağlamak ve dolandırıcılığı önlemek",
        "GDPR ve KVKK gereklilikleri dahil yasal yükümlülüklere uymak",
      ],
      cookiesTitle: "3. Çerezler",
      cookiesDesc: "Oturumunuzu ve tercihlerinizi sürdürmek için temel çerezler kullanıyoruz. Platformumuzun nasıl kullanıldığını anlamak için analiz çerezleri de kullanabiliriz. Çerez tercihlerinizi tarayıcı ayarlarınız üzerinden yönetebilirsiniz.",
      thirdPartyTitle: "4. Üçüncü Taraf Hizmetleri",
      thirdPartyDesc: "Platformumuzun işletilmesinde bize yardımcı olan güvenilir üçüncü taraf hizmet sağlayıcılarla sınırlı veri paylaşımında bulunabiliriz:",
      thirdPartyList: [
        "Güvenli ödeme işleme için ödeme işlemcileri (ör. iyzico)",
        "Platform kullanım analizleri için analitik sağlayıcılar",
        "Veri barındırma ve işleme için bulut altyapı sağlayıcıları",
      ],
      paymentTitle: "5. Ödeme İşleme",
      paymentDesc: "Bu platformdaki ödemeler, iyzico ve ilgili ödeme altyapısı aracılığıyla güvenli bir şekilde işlenmektedir. Tam kredi kartı bilgileriniz sunucularımızda saklanmamaktadır. Tüm ödeme verileri PCI-DSS standartlarına uygun olarak işlenmektedir.",
      retentionTitle: "6. Veri Saklama",
      retentionDesc: "Kişisel verilerinizi yalnızca bu politikada belirtilen amaçları yerine getirmek için gerekli olan süre boyunca veya yürürlükteki yasaların gerektirdiği süre boyunca saklıyoruz. Verilere artık ihtiyaç duyulmadığında, güvenli bir şekilde silinir veya anonimleştirilir.",
      rightsTitle: "7. Haklarınız",
      rightsDesc: "GDPR ve KVKK kapsamında aşağıdaki haklara sahipsiniz:",
      rightsList: [
        "Kişisel verilerinize erişim ve kopya talep etme",
        "Hatalı verilerin düzeltilmesini talep etme",
        "Kişisel verilerinizin silinmesini talep etme",
        "Belirli veri işleme faaliyetlerine itiraz etme veya kısıtlama",
        "Veri taşınabilirliği",
        "Onayınızı istediğiniz zaman geri çekme",
      ],
      contactTitle: "8. İletişim",
      contactDesc: "Gizlilikle ilgili talepler, sorular veya endişeler için lütfen aşağıdaki adresten bizimle iletişime geçin:",
      contactEmail: "privacy@cynify.io",
    },
    delivery: {
      title: "Teslimat ve İade Koşulları",
      metaDesc: "Cynify dijital hizmetler için teslimat ve iade politikası.",
      lastUpdated: "Son Güncelleme: Nisan 2026",
      intro: "Cynify dijital hizmetler ve yazılım çözümleri sunmaktadır. Hizmet kapsamımızda herhangi bir fiziksel ürün gönderimi yapılmamaktadır.",
      noShippingTitle: "1. Dijital Teslimat",
      noShippingDesc: "Cynify tarafından sunulan tüm hizmetler dijital olarak teslim edilmektedir. Bu kapsamda:",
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
      lastUpdated: "Son Güncelleme: Nisan 2026",
      intro: "İşbu Mesafeli Satış Sözleşmesi (\"Sözleşme\"), Satıcı ile Alıcı arasında Cynify platformu üzerinden dijital hizmetlerin satın alınması amacıyla akdedilmiştir.",
      sellerTitle: "1. Satıcı Bilgileri",
      sellerName: "Ticari Unvan: Blockforge Teknoloji A.Ş.",
      sellerAddress: "Adres: İstanbul, Türkiye",
      sellerEmail: "E-posta: info@cynify.io",
      sellerPhone: "Telefon: +90 (XXX) XXX XX XX",
      buyerTitle: "2. Alıcı Bilgileri",
      buyerDesc: "Alıcının kimlik ve iletişim bilgileri, Cynify platformundaki kayıt ve ödeme sürecinde kaydedilmektedir.",
      subjectTitle: "3. Sözleşmenin Konusu",
      subjectDesc: "İşbu Sözleşme, Alıcının Blockforge Teknoloji A.Ş. tarafından işletilen Cynify platformu üzerinden satın aldığı dijital hizmetlerin şart ve koşullarını düzenlemektedir.",
      serviceTitle: "4. Hizmet ve Ödeme Detayları",
      serviceDesc: "Belirli hizmet paketi, fiyatlandırma ve ödeme koşulları, satın alma onayından önce Alıcıya sunulmaktadır. Aksi belirtilmedikçe tüm fiyatlar geçerli vergileri içermektedir. Ödemeler, iyzico ödeme altyapısı aracılığıyla güvenli bir şekilde işlenmektedir.",
      deliveryTitle: "5. Dijital Teslimat",
      deliveryDesc: "Hizmetler, hesap aktivasyonu, e-posta iletişimi ve çevrimiçi platform erişimi aracılığıyla dijital olarak teslim edilmektedir. Fiziksel teslimat yapılmamaktadır. Erişim, başarılı ödemenin ardından genellikle 24 saat içinde sağlanmaktadır.",
      cancellationTitle: "6. Cayma Hakkı",
      cancellationDesc: "Yürürlükteki tüketici koruma mevzuatı uyarınca Alıcı aşağıdaki hususları kabul eder:",
      cancellationList: [
        "Tamamen teslim edilmiş ve aktive edilmiş dijital hizmetler cayma hakkı kapsamında olmayabilir",
        "Alıcı, hizmet aktive edilmeden önce iptal talebinde bulunabilir",
        "Hizmet aktivasyonu sonrasındaki iade talepleri, Teslimat ve İade Koşullarımıza göre değerlendirilir",
      ],
      disputeTitle: "7. Uyuşmazlık Çözümü",
      disputeDesc: "İşbu Sözleşme'den doğan her türlü uyuşmazlık, Türkiye Cumhuriyeti kanunlarına göre çözümlenecektir. İstanbul mahkemeleri ve tüketici hakem heyetleri yetkili olacaktır.",
      generalTitle: "8. Genel Hükümler",
      generalDesc: "Cynify platformu üzerinden satın alma işlemini tamamlayarak Alıcı, işbu Sözleşme'nin tüm şartlarını okuduğunu, anladığını ve kabul ettiğini onaylar. İşbu Sözleşme, Türk tüketici koruma kanunu ve ilgili mevzuat hükümlerine tabidir.",
    },
    contact: {
      title: "İletişim",
      metaDesc: "Cynify ekibiyle iletişime geçin.",
      intro: "Sizden haber almaktan memnuniyet duyarız. Hizmetlerimiz hakkında sorularınız olsun, teknik desteğe ihtiyaç duyun ya da iş birliği fırsatlarını keşfetmek isteyin — ekibimiz size yardımcı olmak için burada.",
      emailLabel: "E-posta",
      emailVal: "info@cynify.io",
      phoneLabel: "Telefon",
      phoneVal: "+90 (XXX) XXX XX XX",
      addressLabel: "Adres",
      addressVal: "İstanbul, Türkiye",
      supportText: "Destek ekibimiz iş günlerinde genellikle 24 saat içinde yanıt vermektedir. Acil konular için lütfen e-posta konu satırına \"ACİL\" yazın.",
      formName: "Ad Soyad",
      formEmail: "E-posta Adresi",
      formSubject: "Konu",
      formMessage: "Mesaj",
      formSubmit: "Mesaj Gönder",
      formPlaceholderName: "Adınız ve soyadınız",
      formPlaceholderEmail: "ornek@email.com",
      formPlaceholderSubject: "Size nasıl yardımcı olabiliriz?",
      formPlaceholderMessage: "Talebiniz hakkında daha fazla bilgi verin...",
    },
  },
};
