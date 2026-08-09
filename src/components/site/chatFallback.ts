// Local, rule-based FAQ used when the assistant backend is unavailable.
// Runs entirely in the browser. No external calls, no storage.

export type FallbackLang = "tr" | "en" | "fr";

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
        "Cynify, Türkiye ve AB'deki şirketler için AI yönetişimi çalışması yürütür: yapay zekâ kullanımınızın yönetişim hazırlığını inceler, öncelikli açıkları ve ilgili mevzuat eşleştirmesini raporlar, iyileştirme yol haritası önerir. Cynify hukuki danışmanlık veya sertifikasyon sunmaz ve resmî bir uyum tespiti yapmaz. Detay: [AI Governance](/ai-governance)",
    },
    {
      keys: ["fiyat", "ucret", "maliyet", "kac para", "paket", "teklif"],
      answer:
        "Cynify'ın üç ana başlangıç seçeneği var:\n\n• Yapay Zekâ Yönetişimi Hızlı Taraması — Ücretsiz\n• Uzman Yapay Zekâ Yönetişimi Raporu — Erken Erişim €1.490; standart fiyat €2.490\n• Genişletilmiş Yönetişim İncelemesi — €4.900'dan başlayan\n\nUzman Raporu insan incelemesiyle hazırlanır; 1 kuruluş, en fazla 3 yapay zekâ sistemi ve en fazla 10 kanıt öğesini kapsar. İlk talep aşamasında belge yüklemeniz gerekmez. Detay: [AI Governance](/ai-governance)",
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
      keys: ["ucretsiz", "deneme", "hizli tarama", "quick scan", "dene"],
      answer:
        "Yapay Zekâ Yönetişimi Hızlı Taraması ücretsizdir: 10 sabit seçenekli soru, hesap gerekmez, belge gerekmez. Yalnızca gösterge niteliğinde bir yönetişim hazırlığı görünümü verir; hukuki danışmanlık veya uyum tespiti değildir. Başlayın: [Hızlı Tarama](/quick-scan)",
    },
    {
      keys: ["cerceve", "nis2", "soc 2", "soc2", "uyum", "nist", "hangi mevzuat"],
      answer:
        "Birincil çerçeveler: EU AI Act, KVKK ve GDPR. NIST AI RMF / GenAI Profile gönüllü rehberlik olarak kullanılır. NIS2, DORA ve SOC 2 yalnızca bağlam gerektirdiğinde komşu güvenlik/uyum çerçeveleri olarak ele alınır; Cynify'ın ayrı bir ticari paketi değildir. Detay: [Uyum](/compliance)",
    },
    {
      keys: ["kvkk", "kisisel veri"],
      answer:
        "KVKK yapay zekâdan bahsetmez; ancak bir istem içine kişisel veri girdiğiniz anda veri işliyorsunuz. Hukuki sebep, yurt dışına aktarım, veri güvenliği ve aydınlatma yükümlülükleri aynen geçerlidir. Lütfen kişisel veri, çalışan kaydı, kimlik bilgisi veya gizli sözleşmeleri bu sohbete yazmayın. Detay: [AI Governance](/ai-governance)",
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
      keys: ["price", "pricing", "cost", "how much", "package", "quote"],
      answer:
        "Cynify has three public entry points:\n\n• AI Governance Quick Scan — Free\n• Expert AI Governance Report — Early Access €1,490; standard price €2,490\n• Extended Governance Review — from €4,900\n\nThe Expert Report is human-reviewed and covers one organisation, up to 3 AI systems and up to 10 evidence items, plus governance readiness review, priority gaps, regulatory mapping and a remediation roadmap. The public request form does not require document uploads. More: [AI Governance](/ai-governance)",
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
      keys: ["free", "try", "quick scan", "free scan", "free assessment"],
      answer:
        "The AI Governance Quick Scan is free: 10 fixed-choice questions, no account and no documents required. It gives an indicative readiness view only — not legal advice or a compliance determination. Start here: [Quick Scan](/quick-scan)",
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
  fr: [
    {
      keys: ["que faites", "qui etes", "c'est quoi", "cynify", "a propos"],
      answer:
        "Cynify accompagne la gouvernance de l'IA des entreprises en Turquie et dans l'UE : nous examinons la maturité de vos usages de l'IA, identifions les lacunes prioritaires, les rattachons aux réglementations pertinentes et proposons une feuille de route de remédiation. Cynify ne fournit ni conseil juridique ni certification et n'établit aucune détermination formelle de conformité. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["prix", "tarif", "cout", "combien", "devis", "offre"],
      answer:
        "Cynify propose trois points d'entrée :\n\n• Diagnostic rapide de gouvernance de l'IA — Gratuit\n• Rapport expert en gouvernance de l'IA — Early Access €1490 ; prix standard €2490\n• Revue étendue de gouvernance — à partir de €4900\n\nLe Rapport expert est examiné par un humain et couvre une organisation, jusqu'à 3 systèmes d'IA et jusqu'à 10 éléments de preuve, avec analyse de maturité, lacunes prioritaires, cartographie réglementaire et feuille de route de remédiation. Aucun document n'est requis dans le formulaire public initial. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["rapport expert", "rapport", "comment", "etapes", "perimetre", "contenu"],
      answer:
        "Le Rapport expert en gouvernance de l'IA est examiné par un humain (ce n'est pas une production instantanée par IA). Périmètre : 1 organisation, jusqu'à 3 systèmes d'IA, jusqu'à 10 éléments de preuve, revue de maturité de gouvernance, analyse des lacunes prioritaires, cartographie réglementaire pertinente, feuille de route de remédiation priorisée, rapport pour la direction, une séance de restitution et un cycle de révision. Demande : [Rapport expert](/expert-report)",
    },
    {
      keys: ["etendue", "plus de systemes", "atelier", "grande organisation", "unites"],
      answer:
        "Pour des périmètres plus larges — plus de 3 systèmes d'IA, plusieurs unités opérationnelles, ensembles de preuves plus volumineux, revue approfondie des prestataires, séances supplémentaires ou ateliers de gouvernance — la Revue étendue de gouvernance démarre à €4900. Le périmètre et le prix final dépendent de la complexité. En savoir plus : [Contact](/contact)",
    },
    {
      keys: ["gratuit", "essayer", "diagnostic rapide", "diagnostic gratuit"],
      answer:
        "Le Diagnostic rapide de gouvernance de l'IA est gratuit : 10 questions à choix fixes, sans compte et sans document. Il donne uniquement une vision indicative de la maturité — ce n'est ni un conseil juridique ni une détermination de conformité. Commencer : [Diagnostic rapide](/quick-scan)",
    },
    {
      keys: ["cadres", "nis2", "soc 2", "soc2", "nist", "conformite", "reglementations"],
      answer:
        "Cadres principaux : règlement IA de l'UE, KVKK et RGPD. Le NIST AI RMF / GenAI Profile sert de référentiel volontaire. NIS2, DORA et SOC 2 ne sont évoqués que comme cadres de sécurité et de conformité adjacents, selon le contexte — ce n'est pas une offre commerciale distincte de Cynify. En savoir plus : [Conformité](/compliance)",
    },
    {
      keys: ["kvkk", "donnees personnelles"],
      answer:
        "La loi turque KVKK ne parle jamais d'IA, mais dès qu'une donnée personnelle entre dans un prompt, vous la traitez : base légale, transfert hors du pays, sécurité et information s'appliquent. Merci de ne pas saisir ici de données personnelles, de dossiers salariés, d'identifiants ou de contrats confidentiels. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["preuve", "document", "fichier", "televerser"],
      answer:
        "Les preuves sensibles ne doivent pas être transmises via le chat public ni des formulaires publics. Aucun document n'est requis au stade de la demande ; si une revue de preuves est pertinente, nous convenons d'abord d'un canal approprié. En savoir plus : [Contact](/contact)",
    },
    {
      keys: ["gdpr", "rgpd", "ai act", "reglement ia", "ue"],
      answer:
        "Le règlement IA s'applique aux entreprises turques dès que la sortie d'un système est utilisée dans l'UE, et le RGPD dès que vous traitez les données de personnes situées dans l'UE. Nous détaillons les deux dans nos articles : [Blog](/blog)",
    },
    { keys: ["blog", "article", "actualite"], answer: "Nos articles sur la gouvernance de l'IA, la KVKK et le RGPD : [Blog](/blog)" },
    {
      keys: ["contact", "joindre", "rendez-vous", "email", "e-mail", "demo"],
      answer: "Écrivez à hello@cynify.io ou utilisez le formulaire: [Contact](/contact)",
    },
  ],
};

const NO_MATCH: Record<FallbackLang, string> = {
  tr: "Şu anda yalnızca temel sorulara yanıt verebiliyorum. Detaylı sorularınız için hello@cynify.io adresine yazabilir veya [iletişim sayfamızı](/contact) kullanabilirsiniz.",
  en: "Right now I can only answer basic questions. For anything more detailed, write to hello@cynify.io or use [our contact page](/contact).",
  fr: "Pour le moment, je ne peux répondre qu'aux questions de base. Pour toute demande détaillée, écrivez à hello@cynify.io ou utilisez [notre page de contact](/contact).",
};

export const DEGRADED_NOTICE: Record<FallbackLang, string> = {
  tr: "Asistan şu anda sınırlı modda.",
  en: "The assistant is currently in limited mode.",
  fr: "L'assistant fonctionne actuellement en mode limité.",
};

export const TOO_LONG: Record<FallbackLang, string> = {
  tr: "Mesajınız biraz uzun. Lütfen 1.500 karakterin altında tutun.",
  en: "That message is a little long. Please keep it under 1,500 characters.",
  fr: "Votre message est un peu long. Merci de le limiter à 1 500 caractères.",
};

const PERSONAL_DATA: Record<FallbackLang, string> = {
  tr: "Lütfen burada kişisel veri (isim, kimlik, telefon, sağlık bilgisi) paylaşmayın.",
  en: "Please do not share personal data (names, ID numbers, phone numbers, health information) here.",
  fr: "Merci de ne pas partager de données personnelles (noms, numéros d'identité, téléphone, santé) ici.",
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
