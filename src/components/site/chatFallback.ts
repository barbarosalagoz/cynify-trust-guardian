// Local, rule-based FAQ used when the assistant backend is unavailable.
// Runs entirely in the browser. No external calls, no storage.

export type FallbackLang = "tr" | "en";

type Entry = { keys: string[]; answer: string };

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/[şŞ]/g, "s")
    .replace(/[ğĞ]/g, "g")
    .replace(/[üÜ]/g, "u")
    .replace(/[öÖ]/g, "o")
    .replace(/[çÇ]/g, "c")
    .replace(/[éèêë]/g, "e")
    .replace(/[àâ]/g, "a");

const DATA: Record<FallbackLang, Entry[]> = {
  tr: [
    {
      keys: ["ne yapiyor", "nedir", "kimsiniz", "cynify", "hakkinda"],
      answer:
        "Cynify, Türkiye ve AB'deki şirketler için yapay zekâ yönetişimi çalışması yürütür: yapay zekâ kullanımınızın yönetişim hazırlığını inceler, öncelikli açıkları ve ilgili mevzuat eşleştirmesini raporlar, iyileştirme yol haritası önerir. Cynify hukuki danışmanlık veya sertifikasyon sunmaz ve resmî bir uyum tespiti yapmaz. Detay: [Yapay zekâ yönetişimi](/ai-governance)",
    },
    {
      keys: ["fiyat", "ucret", "maliyet", "kac para", "paket", "teklif", "merdiven", "adim"],
      answer:
        "Cynify'ın uyum merdiveni beş adımdır:\n\n1. Ücretsiz Mini Risk Testi — Ücretsiz\n2. Madde 50 Hızlı Kontrol — ₺4.900 + KDV / €149\n3. AI Okuryazarlığı Eğitimi — ₺34.900 + KDV (lansman ₺27.900)\n4. Cynify Uyum Programı — ₺59.900/yıl (üyelere ₺44.900)\n5. AI Kullanım Risk Denetimi — €1.490 / ₺74.900\n\nTüm fiyatlar KDV / uygulanabilir vergiler hariçtir. Detay: [Fiyatlandırma](/pricing)",
    },
    {
      keys: ["hizli kontrol", "madde 50", "quick check", "disaridan tarama"],
      answer:
        "Madde 50 Hızlı Kontrol, ₺4.900 + KDV / €149 karşılığında dışarıdan yapılan bir taramadır: sistem erişimi, gizlilik sözleşmesi veya kanıt talebi yoktur — yalnızca herkese açık URL'lerinize bakarız. 1–2 saatlik değerlendirme, 3 iş günü içinde 2–3 sayfalık bulgu notu. Ücret, 90 gün içinde sipariş edilen herhangi bir Cynify hizmetinden düşülür.\n\nBu bir dış taramadır; denetim değildir ve uyumluluk tespiti değildir — kuruluşunuzun uyduğunu ortaya koymaz. Detay: [Madde 50 Hızlı Kontrol](/services/article50-quick-check)",
    },
    {
      keys: ["tanisma", "15 dakika", "ucretsiz gorusme"],
      answer:
        "Ücretsiz 15 dakikalık bir tanışma görüşmesi yapıyoruz. Takvim üzerinden randevu sistemi yok: [iletişim formundan](/contact) veya hello@cynify.io adresinden yazıp mesajınızda tanışma görüşmesini belirtmeniz yeterli.\n\nBu bir sohbettir — mini denetim, değerlendirme veya danışmanlık oturumu değildir. Durumunuzun incelenmesini istiyorsanız Madde 50 Hızlı Kontrol ya da AI Kullanım Risk Denetimi doğru adımdır.",
    },
    {
      keys: ["kanit sayfasi", "nasil kanitl"],
      answer:
        "Savunulabilir bir bulgunun neye benzediğini kendi dosyalarımızdan gerçek örneklerle gösteriyoruz: bildirim karar dosyası, hiçbir madde kurulmamışsa madde numarası uydurmak yerine \"Hukuki inceleme gerektirir\" yazan mevzuat eşleştirmesi ve atıf dayanağı notu. Detay: [Kanıt](/evidence)",
    },
    {
      keys: ["odeme", "fatura", "kredi karti", "paytr", "kart ile"],
      answer:
        "Çevrimiçi ödemeler, satıcı sıfatıyla Cynify tarafından, lisanslı bir ödeme kuruluşu olan PayTR'ın barındırdığı ödeme altyapısı üzerinden tahsil edilir; faturayı Cynify düzenler. Kart bilgileriniz PayTR'ın kendi ödeme sayfasına girilir ve Cynify'a ulaşmaz. Fiyatlar aksi belirtilmedikçe KDV hariç gösterilir; KDV dâhil nihai tutar ödeme adımından önce gösterilir.",
    },
    {
      keys: ["uzman rapor", "rapor", "nasil isliyor", "sure", "kac gun", "kapsam"],
      answer:
        "Uzman Yapay Zekâ Yönetişimi Raporu insan incelemesiyle hazırlanır (anlık, otomatik üretilen bir çıktı değildir). Kapsam: 1 kuruluş, en fazla 3 yapay zekâ sistemi, en fazla 10 kanıt öğesi; yönetişim hazırlığı incelemesi, öncelikli açık analizi, ilgili mevzuat eşleştirmesi, önceliklendirilmiş iyileştirme yol haritası, yönetici raporu, bir sonuç değerlendirme oturumu ve bir revizyon turu. Talep: [Uzman Raporu](/expert-report)",
    },
    {
      keys: ["genisletilmis", "buyuk kurulus", "birden fazla", "atolye", "workshop", "daha fazla sistem"],
      answer:
        "Daha geniş kapsamlar (3'ten fazla yapay zekâ sistemi, birden fazla iş birimi, daha büyük kanıt setleri, derinlemesine tedarikçi incelemesi, ek paydaş oturumları veya yönetişim atölyeleri) için Genişletilmiş Yönetişim İncelemesi €4.900'dan başlar. Nihai kapsam ve fiyat karmaşıklığa göre belirlenir. Detay: [İletişim](/contact)",
    },
    {
      keys: ["ucretsiz", "deneme", "hizli tarama", "quick scan", "dene", "mini test"],
      answer:
        "Ücretsiz Mini Risk Testi: 10 sabit seçenekli soru, hesap gerekmez, belge gerekmez. Yalnızca gösterge niteliğinde bir yönetişim hazırlığı görünümü verir; hukuki danışmanlık veya uyum tespiti değildir. Başlayın: [Mini Risk Testi](/mini-test)",
    },
    {
      keys: ["cerceve", "nis2", "soc 2", "soc2", "uyum", "nist", "hangi mevzuat"],
      answer:
        "Birincil çerçeveler: EU AI Act, KVKK ve GDPR. NIST AI RMF / GenAI Profile gönüllü rehberlik olarak kullanılır. NIS2, DORA ve SOC 2 yalnızca bağlam gerektirdiğinde komşu güvenlik/uyum çerçeveleri olarak ele alınır; Cynify'ın ayrı bir ticari paketi değildir. Detay: [Uyum](/compliance)",
    },
    {
      keys: ["kvkk", "kisisel veri"],
      answer:
        "KVKK yapay zekâdan bahsetmez; ancak bir istem içine kişisel veri girdiğiniz anda veri işliyorsunuz. Hukuki sebep, yurt dışına aktarım, veri güvenliği ve aydınlatma yükümlülükleri aynen geçerlidir. Lütfen kişisel veri, çalışan kaydı, kimlik bilgisi veya gizli sözleşmeleri bu sohbete yazmayın. Detay: [Yapay zekâ yönetişimi](/ai-governance)",
    },
    {
      keys: ["kanit", "belge", "dosya", "yukleme"],
      answer:
        "Hassas kanıtları herkese açık sohbet veya herkese açık formlar üzerinden paylaşmayın. İlk talep aşamasında belge gerekmez; kanıt paylaşımı gerektiğinde uygun kanal birlikte belirlenir. İletişim: [İletişim](/contact)",
    },
    {
      keys: ["gdpr", "ai act", "yapay zeka tuzugu", "ab"],
      answer:
        "EU AI Act, sistemin çıktısı AB'de kullanıldığında Türkiye'deki şirketleri de ilgilendirir; GDPR ise AB'deki kişilerin verisini işlediğinizde uygulanır. Bu konuları yazılarımızda ele alıyoruz: [Blog](/blog)",
    },
    {
      keys: ["blog", "makale", "yazi", "insights"],
      answer: "Yapay zekâ yönetişimi, KVKK ve GDPR üzerine yazılarımızı burada bulabilirsiniz: [Blog](/blog)",
    },
    {
      keys: ["iletisim", "ulas", "gorusme", "randevu", "mail", "e-posta", "telefon", "demo"],
      answer:
        "Bize hello@cynify.io adresinden yazabilir veya formu kullanabilirsiniz: [İletişim](/contact)",
    },
  ],
  en: [
    {
      keys: ["what do you do", "what is cynify", "about", "who are you", "cynify"],
      answer:
        "Cynify works on AI governance for companies in Türkiye and the EU: we review how AI is used, surface priority governance gaps, map them to relevant regulation and propose a remediation roadmap. Cynify does not provide legal advice or certification and does not make a formal regulatory compliance determination. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["price", "pricing", "cost", "how much", "package", "quote", "ladder", "steps"],
      answer:
        "Cynify's compliance ladder has five steps:\n\n1. Free mini risk test — Free\n2. Article 50 Quick Check — ₺4.900 + KDV / €149\n3. AI literacy training — ₺34,900 + VAT (launch ₺27,900)\n4. Cynify Compliance Programme — ₺59,900/year (members ₺44,900)\n5. AI Usage Risk Audit — €1,490 / ₺74,900\n\nAll prices exclude VAT / applicable taxes. More: [Pricing](/pricing)",
    },
    {
      keys: ["quick check", "article 50", "outside-in", "external scan"],
      answer:
        "The Article 50 Quick Check is an outside-in scan for ₺4.900 + KDV / €149: no system access, no NDA, no evidence request — we look only at your public URLs. 1–2 hours of assessment, a 2–3 page findings note within 3 working days. The fee is deducted from any Cynify service commissioned within 90 days.\n\nIt is an external scan, not an audit, and not a compliance determination: it does not establish whether your organisation complies. More: [Article 50 Quick Check](/services/article50-quick-check)",
    },
    {
      keys: ["intro call", "15 minute", "15-minute", "free call"],
      answer:
        "We offer a free 15-minute intro call. There is no booking calendar — write through [our contact page](/contact) or to hello@cynify.io and mention the intro call.\n\nIt is a conversation, not a mini-audit, assessment or advice session. If you want your situation actually assessed, that is the Article 50 Quick Check or the AI Usage Risk Audit.",
    },
    {
      keys: ["how do you evidence", "evidence page", "defensible"],
      answer:
        "We show what a defensible finding looks like using real artefacts from our own files: the disclosure decision file, a regulatory mapping that prints \"Requires legal review\" instead of guessing an article number, and a citation basis note. More: [Evidence](/evidence)",
    },
    {
      keys: ["payment", "invoice", "card", "paytr", "vat"],
      answer:
        "Online payments are collected by Cynify, as the seller, through the hosted payment infrastructure of PayTR, a licensed payment institution; Cynify issues the invoice. Your card details are entered on PayTR's own payment page and never reach Cynify. Prices are shown exclusive of VAT unless stated otherwise, and the VAT-inclusive total is shown before the payment step.",
    },
    {
      keys: ["expert report", "report", "how does it work", "steps", "scope", "included"],
      answer:
        "The Expert AI Governance Report is human-reviewed (not an instant AI-generated output). Scope: 1 organisation, up to 3 AI systems, up to 10 evidence items, a governance readiness review, priority gap analysis, regulatory mapping where relevant, a prioritised remediation roadmap, an executive report, one results review session and one revision round. Request it: [Expert Report](/expert-report)",
    },
    {
      keys: ["extended", "larger", "more ai systems", "workshop", "business units", "broader"],
      answer:
        "For broader scopes — more than 3 AI systems, multiple business units, larger evidence sets, deeper vendor review, extra stakeholder sessions or governance workshops — the Extended Governance Review starts from €4,900. Final scope and price depend on complexity. More: [Contact](/contact)",
    },
    {
      keys: ["free", "try", "quick scan", "free scan", "free assessment", "mini test"],
      answer:
        "The free mini risk test is 10 fixed-choice questions, no account and no documents required. It gives an indicative readiness view only — not legal advice or a compliance determination. Start here: [Mini risk test](/mini-test)",
    },
    {
      keys: ["frameworks", "nis2", "soc 2", "soc2", "nist", "compliance", "which regulations"],
      answer:
        "Primary frameworks are the EU AI Act, KVKK and GDPR. NIST AI RMF / GenAI Profile is used as voluntary guidance. NIS2, DORA and SOC 2 are only referenced as adjacent security and compliance frameworks where contextually relevant — they are not a separate Cynify package. More: [Compliance](/compliance)",
    },
    {
      keys: ["kvkk", "personal data"],
      answer:
        "KVKK never mentions AI, but the moment personal data goes into a prompt you are processing it — lawful basis, cross-border transfer, data security and disclosure duties all apply. Please do not paste personal data, employee records, credentials or confidential contracts into this chat. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["evidence", "upload", "documents", "send files"],
      answer:
        "Sensitive evidence should not be submitted through public chat or public forms. No documents are needed at the request stage; if evidence review is relevant, we agree an appropriate channel first. More: [Contact](/contact)",
    },
    {
      keys: ["gdpr", "ai act", "eu"],
      answer:
        "The EU AI Act reaches Turkish companies when a system's output is used inside the EU, and GDPR applies whenever you process data of people in the EU. We cover both in our articles: [Blog](/blog)",
    },
    { keys: ["blog", "article", "insights", "read"], answer: "Our articles on AI governance, KVKK and GDPR are here: [Blog](/blog)" },
    {
      keys: ["contact", "reach", "call", "email", "meeting", "demo"],
      answer: "Write to hello@cynify.io or use the form: [Contact](/contact)",
    },
  ],
};

const NO_MATCH: Record<FallbackLang, string> = {
  tr: "Şu anda yalnızca temel sorulara yanıt verebiliyorum. Detaylı sorularınız için hello@cynify.io adresine yazabilir veya [iletişim sayfamızı](/contact) kullanabilirsiniz.",
  en: "Right now I can only answer basic questions. For anything more detailed, write to hello@cynify.io or use [our contact page](/contact).",
};

export const DEGRADED_NOTICE: Record<FallbackLang, string> = {
  tr: "Asistan şu anda sınırlı modda.",
  en: "The assistant is currently in limited mode.",
};

export const TOO_LONG: Record<FallbackLang, string> = {
  tr: "Mesajınız biraz uzun. Lütfen 1.500 karakterin altında tutun.",
  en: "That message is a little long. Please keep it under 1,500 characters.",
};

const PERSONAL_DATA: Record<FallbackLang, string> = {
  tr: "Lütfen burada kişisel veri (isim, kimlik, telefon, sağlık bilgisi) paylaşmayın.",
  en: "Please do not share personal data (names, ID numbers, phone numbers, health information) here.",
};

const PERSONAL_DATA_PATTERNS = [/\b\d{11}\b/, /\+?\d[\d\s().-]{8,}\d/, /[\w.+-]+@[\w-]+\.[\w.]+/];

export function fallbackAnswer(question: string, lang: FallbackLang): string {
  const q = norm(question);
  const warn = PERSONAL_DATA_PATTERNS.some((re) => re.test(question))? `${PERSONAL_DATA[lang]}\n\n` : "";
  let best: { entry: Entry; score: number } | null = null;
  for (const entry of DATA[lang]) {
    for (const key of entry.keys) {
      if (q.includes(norm(key)) && (!best || key.length > best.score)) {
        best = { entry, score: key.length };
      }
    }
  }
  return warn + (best? best.entry.answer: NO_MATCH[lang]);
}
