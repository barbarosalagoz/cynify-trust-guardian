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
        "Cynify, Türkiye ve AB'deki şirketler için yapay zekâ yönetişimi ve uyum danışmanlığı yapar. Yapay zekâ kullanımınızı ölçer, eksikleri raporlar ve politika ile eğitim adımlarını kurgular. Detay: [AI Governance](/ai-governance)",
    },
    {
      keys: ["fiyat", "ucret", "maliyet", "kac para", "paket", "teklif"],
      answer:
        "Fiyatlar: AI Kullanım Risk Denetimi 1.500 € (tek seferlik), Yönetici Atölyesi 900 € (yarım gün), AI Okuryazarlığı Eğitim Programı özel fiyatlı. NIS2 / SOC 2 Hazırlık kontrolü 1.500 €, sürekli danışmanlık aylık 650 €. Detay: [AI Governance](/ai-governance)",
    },
    {
      keys: ["denetim", "audit", "rapor", "nasil isliyor", "sure", "kac gun"],
      answer:
        "Denetim dört adımda ilerler: anket (ekibinizden yaklaşık 90 dakika), 5 iş günü içinde puanlı rapor, ertesi hafta danışmanlık oturumu, ardından politika ve eğitim uygulaması. Detay: [AI Governance](/ai-governance)",
    },
    {
      keys: ["egitim", "atolye", "workshop", "okuryazarlik"],
      answer:
        "Yönetici Atölyesi 900 € (yarım gün), AI Okuryazarlığı Eğitim Programı ise özel fiyatlıdır ve AI Act Madde 4 kapsamındaki eğitim yükümlülüğünü karşılar; Türkçe, İngilizce ve Fransızca verilir. Detay: [AI Governance](/ai-governance)",
    },
    {
      keys: ["nis2", "soc 2", "soc2", "uyum", "hazirlik"],
      answer:
        "NIS2 / SOC 2 Hazırlık kontrolü 1.500 € (tek seferlik): kontrol bazlı boşluk analizi, kanıt envanteri ve önceliklendirilmiş yol haritası. Sürekli danışmanlık aylık 650 €. Detay: [Uyum](/compliance)",
    },
    {
      keys: ["kvkk", "kisisel veri"],
      answer:
        "KVKK yapay zekâdan bahsetmez; ancak bir istem içine kişisel veri girdiğiniz anda veri işliyorsunuz. Hukuki sebep, yurt dışına aktarım, veri güvenliği ve aydınlatma yükümlülükleri aynen geçerlidir. Detay: [AI Governance](/ai-governance)",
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
        "Cynify is an AI governance and compliance consultancy for companies in Türkiye and the EU. We measure how AI is used in your company, report the gaps and set up the policy and training steps. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["price", "pricing", "cost", "how much", "package", "quote"],
      answer:
        "Pricing: AI Usage Risk Audit EUR 1,500 one-time, Executive Workshop EUR 900 half-day, AI Literacy Training Program custom. NIS2 / SOC 2 Readiness check EUR 1,500, ongoing advisory EUR 650 per month. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["audit", "report", "how does it work", "how long", "steps", "timeline"],
      answer:
        "The audit runs in four steps: questionnaire (about 90 minutes of your team's time), a scored report within 5 working days, an advisory session the following week, then policy and training rollout. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["training", "workshop", "literacy", "course"],
      answer:
        "The Executive Workshop is EUR 900 for a half-day; the AI Literacy Training Program is custom priced, satisfies EU AI Act Article 4 and is delivered in Turkish, English and French. More: [AI Governance](/ai-governance)",
    },
    {
      keys: ["nis2", "soc 2", "soc2", "readiness", "compliance"],
      answer:
        "The NIS2 / SOC 2 Readiness check is EUR 1,500 one-time: gap analysis against the controls, an evidence inventory and a prioritised roadmap. Ongoing advisory is EUR 650 per month. More: [Compliance](/compliance)",
    },
    {
      keys: ["kvkk", "personal data"],
      answer:
        "KVKK never mentions AI, but the moment personal data goes into a prompt you are processing it — lawful basis, cross-border transfer, data security and disclosure duties all apply. More: [AI Governance](/ai-governance)",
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
        "Cynify est un cabinet de conseil en gouvernance et conformité de l'IA pour les entreprises en Turquie et dans l'UE. Nous mesurons vos usages de l'IA, documentons les écarts et mettons en place les politiques et les formations. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["prix", "tarif", "cout", "combien", "devis", "offre"],
      answer:
        "Tarifs : Audit des risques IA 1 500 € (unique), Atelier dirigeants 900 € (demi-journée), Programme de formation à la littératie IA sur devis. Diagnostic NIS2 / SOC 2 1 500 €, accompagnement continu 650 € par mois. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["audit", "rapport", "comment", "delai", "etapes", "duree"],
      answer:
        "L'audit se déroule en quatre étapes : questionnaire (environ 90 minutes pour vos équipes), rapport noté sous 5 jours ouvrés, séance de conseil la semaine suivante, puis déploiement des politiques et des formations. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["formation", "atelier", "litteratie"],
      answer:
        "L'Atelier dirigeants coûte 900 € (demi-journée) ; le Programme de formation à la littératie IA est sur devis, répond à l'article 4 du règlement IA et est dispensé en turc, en anglais et en français. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["nis2", "soc 2", "soc2", "conformite", "diagnostic"],
      answer:
        "Le diagnostic NIS2 / SOC 2 coûte 1 500 € (unique) : analyse des écarts, inventaire des preuves et feuille de route priorisée. L'accompagnement continu est de 650 € par mois. En savoir plus : [Conformité](/compliance)",
    },
    {
      keys: ["kvkk", "donnees personnelles"],
      answer:
        "La loi turque KVKK ne parle jamais d'IA, mais dès qu'une donnée personnelle entre dans un prompt, vous la traitez : base légale, transfert hors du pays, sécurité et information s'appliquent. En savoir plus : [Gouvernance IA](/ai-governance)",
    },
    {
      keys: ["gdpr", "rgpd", "ai act", "reglement ia", "ue"],
      answer:
        "Le règlement IA s'applique aux entreprises turques dès que la sortie d'un système est utilisée dans l'UE, et le RGPD dès que vous traitez les données de personnes situées dans l'UE. Nous détaillons les deux dans nos articles : [Blog](/blog)",
    },
    { keys: ["blog", "article", "actualite"], answer: "Nos articles sur la gouvernance de l'IA, la KVKK et le RGPD : [Blog](/blog)" },
    {
      keys: ["contact", "joindre", "rendez-vous", "email", "e-mail", "demo"],
      answer: "Écrivez à hello@cynify.io ou utilisez le formulaire : [Contact](/contact)",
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
  const warn = PERSONAL_DATA_PATTERNS.some((re) => re.test(question)) ? `${PERSONAL_DATA[lang]}\n\n` : "";
  let best: { entry: Entry; score: number } | null = null;
  for (const entry of DATA[lang]) {
    for (const key of entry.keys) {
      if (q.includes(norm(key)) && (!best || key.length > best.score)) {
        best = { entry, score: key.length };
      }
    }
  }
  return warn + (best ? best.entry.answer : NO_MATCH[lang]);
}
