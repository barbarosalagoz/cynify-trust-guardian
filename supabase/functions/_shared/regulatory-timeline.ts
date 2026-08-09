/**
 * Single source of truth for EU AI Act regulatory dates.
 * Version 2026-08-09. No EU AI Act date may be hardcoded anywhere else in the
 * site, the blog, the FAQ or the assistant prompt — import it from here.
 * Dependency-free on purpose: it is also imported by the site-chat edge function.
 */

export const REGULATORY_TIMELINE_VERSION = "2026-08-09";

export type TimelineLang = "tr" | "en" | "fr";
export type MilestoneStatus = "in-force" | "upcoming" | "deferred";
export type Localized = Record<TimelineLang, string>;

export interface RegulatoryMilestone {
  id: string;
  /** ISO date the obligation applies from. */
  date: string;
  /** Previous applicability date, for obligations that were deferred. */
  previousDate?: string;
  status: MilestoneStatus;
  label: Localized;
  note?: Localized;
}

export const regulatoryTimeline: readonly RegulatoryMilestone[] = [
  {
    id: "entry-into-force",
    date: "2024-08-01",
    status: "in-force",
    label: {
      tr: "AB Yapay Zekâ Yasası yürürlüğe girdi",
      en: "EU AI Act entry into force",
      fr: "Entrée en vigueur du règlement européen sur l'IA",
    },
  },
  {
    id: "prohibitions",
    date: "2025-02-02",
    status: "in-force",
    label: {
      tr: "Yasaklı uygulamalar (Madde 5) uygulanmaya başladı",
      en: "Prohibited practices (Article 5) apply",
      fr: "Pratiques interdites (article 5) applicables",
    },
  },
  {
    id: "ai-literacy",
    date: "2025-02-02",
    status: "in-force",
    label: {
      tr: "Yapay zekâ okuryazarlığı yükümlülüğü (Madde 4)",
      en: "AI literacy obligation (Article 4)",
      fr: "Obligation de maîtrise de l'IA (article 4)",
    },
  },
  {
    id: "gpai",
    date: "2025-08-02",
    status: "in-force",
    label: {
      tr: "Genel amaçlı yapay zekâ (GPAI) yükümlülükleri",
      en: "General-purpose AI (GPAI) obligations",
      fr: "Obligations relatives aux modèles d'IA à usage général (GPAI)",
    },
  },
  {
    id: "article-50",
    date: "2026-08-02",
    status: "in-force",
    label: {
      tr: "Madde 50 şeffaflık yükümlülükleri ve yaptırım yetkileri",
      en: "Article 50 transparency obligations and enforcement powers",
      fr: "Obligations de transparence de l'article 50 et pouvoirs de sanction",
    },
    note: {
      tr: "YZ Omnibus'u ile ertelenmedi; yürürlüktedir.",
      en: "Not deferred by the AI Omnibus; in force.",
      fr: "Non reportées par l'Omnibus IA ; en vigueur.",
    },
  },
  {
    id: "article-50-2-marking",
    date: "2026-12-02",
    status: "upcoming",
    label: {
      tr: "Madde 50(2): 2 Ağustos 2026 öncesinde piyasada olan sistemler için makine tarafından okunabilir işaretleme son tarihi",
      en: "Article 50(2): machine-readable marking deadline for systems placed on the market before 2 August 2026",
      fr: "Article 50(2) : échéance de marquage lisible par machine pour les systèmes mis sur le marché avant le 2 août 2026",
    },
  },
  {
    id: "new-article-5-prohibition",
    date: "2026-12-02",
    status: "upcoming",
    label: {
      tr: "Yeni Madde 5 yasağı: rıza dışı mahrem görüntüler ve çocukların cinsel istismarı materyali üreten yapay zekâ",
      en: "New Article 5 prohibition: AI-generated non-consensual intimate imagery and CSAM",
      fr: "Nouvelle interdiction de l'article 5: images intimes non consenties et matériel pédocriminel générés par IA",
    },
  },
  {
    id: "sandboxes",
    date: "2027-08-02",
    status: "upcoming",
    label: {
      tr: "Üye devletlerde yapay zekâ düzenleyici kum havuzlarının kurulması",
      en: "Member state AI regulatory sandboxes",
      fr: "Bacs à sable réglementaires nationaux pour l'IA",
    },
  },
  {
    id: "annex-iii-high-risk",
    date: "2027-12-02",
    previousDate: "2026-08-02",
    status: "deferred",
    label: {
      tr: "Ek III kapsamındaki bağımsız yüksek riskli sistem yükümlülükleri",
      en: "Annex III standalone high-risk system obligations",
      fr: "Obligations pour les systèmes à haut risque autonomes de l'annexe III",
    },
  },
  {
    id: "annex-i-high-risk",
    date: "2028-08-02",
    previousDate: "2027-08-02",
    status: "deferred",
    label: {
      tr: "Ek I kapsamındaki ürünlere gömülü yüksek riskli sistem yükümlülükleri",
      en: "Annex I embedded high-risk system obligations",
      fr: "Obligations pour les systèmes à haut risque intégrés de l'annexe I",
    },
  },
] as const;

export interface OmnibusEvent {
  id: string;
  date: string;
  label: Localized;
}

/** Legislative record of the Digital Omnibus that deferred the high-risk dates. */
export const digitalOmnibusRecord: readonly OmnibusEvent[] = [
  {
    id: "provisional-agreement",
    date: "2026-05-07",
    label: { tr: "Geçici siyasi uzlaşı", en: "Provisional agreement", fr: "Accord provisoire" },
  },
  {
    id: "parliament-approval",
    date: "2026-06-16",
    label: { tr: "Avrupa Parlamentosu onayı", en: "Parliament approval", fr: "Approbation du Parlement" },
  },
  {
    id: "council-adoption",
    date: "2026-06-29",
    label: { tr: "Konsey kabulü", en: "Council adoption", fr: "Adoption par le Conseil" },
  },
  {
    id: "signed",
    date: "2026-07-08",
    label: { tr: "İmzalandı", en: "Signed", fr: "Signature" },
  },
  {
    id: "in-force",
    date: "2026-07-27",
    label: { tr: "Yürürlüğe girdi", en: "In force", fr: "Entrée en vigueur" },
  },
] as const;

export const penalties: Localized = {
  tr: "Madde 50 dâhil sağlayıcı ve uygulayıcı yükümlülüklerinin ihlalinde idari para cezası 15 milyon avroya veya dünya genelindeki yıllık toplam cironun %3'üne kadar çıkabilir; hangisi yüksekse o uygulanır.",
  en: "Breaches of provider and deployer obligations, including Article 50, can be fined up to €15 million or 3% of total worldwide annual turnover, whichever is higher.",
  fr: "Les manquements aux obligations des fournisseurs et déployeurs, y compris l'article 50, peuvent être sanctionnés jusqu'à 15 millions d'euros ou 3 % du chiffre d'affaires annuel mondial total, le montant le plus élevé étant retenu.",
};

export const statusLabels: Record<MilestoneStatus, Localized> = {
  "in-force": { tr: "Yürürlükte", en: "In force", fr: "En vigueur" },
  upcoming: { tr: "Yaklaşan", en: "Upcoming", fr: "À venir" },
  deferred: { tr: "Ertelendi", en: "Deferred", fr: "Reporté" },
};

export const timelineCopy: Record<TimelineLang, {
  title: string;
  intro: string;
  previousLabel: string;
  penaltiesTitle: string;
  omnibusTitle: string;
  omnibusBody: string;
  omnibusRecordTitle: string;
  versionLabel: string;
}> = {
  tr: {
    title: "Düzenleyici takvim",
    intro: "AB Yapay Zekâ Yasası'nın yürürlükteki, yaklaşan ve ertelenen yükümlülükleri.",
    previousLabel: "Önceki tarih",
    penaltiesTitle: "Yaptırımlar",
    omnibusTitle: "Yapay Zekâ Omnibus'u neyi değiştirdi — neyi değiştirmedi",
    omnibusBody:
      "Yapay Zekâ Omnibus'u ((AB) 2026/1744 sayılı Tüzük), yüksek riskli sistem yükümlülüklerini erteledi: Ek III kapsamındaki bağımsız sistemler Aralık 2027'ye, Ek I kapsamındaki gömülü sistemler Ağustos 2028'e taşındı. Madde 50 şeffaflık yükümlülükleri değiştirilmedi ve 2 Ağustos 2026'dan bu yana uygulanmaktadır.",
    omnibusRecordTitle: "Yasama kaydı",
    versionLabel: "Takvim sürümü",
  },
  en: {
    title: "Regulatory timeline",
    intro: "EU AI Act obligations that are in force, upcoming or deferred.",
    previousLabel: "Previous date",
    penaltiesTitle: "Penalties",
    omnibusTitle: "What the AI Omnibus changed — and what it did not",
    omnibusBody:
      "The Digital Omnibus on AI (Regulation (EU) 2026/1744) deferred the high-risk obligations: Annex III standalone systems moved to December 2027 and Annex I embedded systems to August 2028. The Article 50 transparency obligations were not amended and have applied since 2 August 2026.",
    omnibusRecordTitle: "Legislative record",
    versionLabel: "Timeline version",
  },
  fr: {
    title: "Calendrier réglementaire",
    intro: "Obligations du règlement européen sur l'IA en vigueur, à venir ou reportées.",
    previousLabel: "Date précédente",
    penaltiesTitle: "Sanctions",
    omnibusTitle: "Ce que l'Omnibus IA a changé — et ce qu'il n'a pas changé",
    omnibusBody:
      "L'Omnibus numérique sur l'IA (règlement (UE) 2026/1744) a reporté les obligations relatives aux systèmes à haut risque : les systèmes autonomes de l'annexe III passent à décembre 2027 et les systèmes intégrés de l'annexe I à août 2028. Les obligations de transparence de l'article 50 n'ont pas été modifiées et s'appliquent depuis le 2 août 2026.",
    omnibusRecordTitle: "Parcours législatif",
    versionLabel: "Version du calendrier",
  },
};

const LOCALES: Record<TimelineLang, string> = { tr: "tr-TR", en: "en-GB", fr: "fr-FR" };

/** Formats an ISO date from the timeline for display, without inventing dates. */
export function formatMilestoneDate(iso: string, lang: TimelineLang): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOCALES[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function milestone(id: string): RegulatoryMilestone {
  const found = regulatoryTimeline.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown regulatory milestone: ${id}`);
  return found;
}

/** FAQ answer about EU AI Act applicability, sourced from the timeline above. */
export const aiActApplicabilityFaq: Localized = {
  tr: `Yasa, çıktısı AB'de kullanılan sistemler için sınır ötesi etki doğurur. AB'de müşteriniz, kullanıcınız veya iştirakiniz varsa yükümlülükler sizi de ilgilendirir. Bugün itibarıyla yasaklı uygulamalar ve Madde 4 yapay zekâ okuryazarlığı ${formatMilestoneDate(milestone("prohibitions").date, "tr")} tarihinden, GPAI yükümlülükleri ${formatMilestoneDate(milestone("gpai").date, "tr")} tarihinden, Madde 50 şeffaflık yükümlülükleri ve yaptırım yetkileri ise ${formatMilestoneDate(milestone("article-50").date, "tr")} tarihinden bu yana yürürlüktedir. YZ Omnibus'u yalnızca yüksek riskli sistem yükümlülüklerini erteledi (Ek III: ${formatMilestoneDate(milestone("annex-iii-high-risk").date, "tr")}, Ek I: ${formatMilestoneDate(milestone("annex-i-high-risk").date, "tr")}); Madde 50 değiştirilmedi.`,
  en: `It reaches beyond the EU when the output of a system is used inside the EU. If you have EU customers, users or a subsidiary, the obligations concern you. Today, the prohibitions and the Article 4 AI literacy duty have applied since ${formatMilestoneDate(milestone("prohibitions").date, "en")}, GPAI obligations since ${formatMilestoneDate(milestone("gpai").date, "en")}, and the Article 50 transparency obligations and enforcement powers since ${formatMilestoneDate(milestone("article-50").date, "en")}. The AI Omnibus deferred only the high-risk obligations (Annex III: ${formatMilestoneDate(milestone("annex-iii-high-risk").date, "en")}, Annex I: ${formatMilestoneDate(milestone("annex-i-high-risk").date, "en")}); Article 50 was not amended.`,
  fr: `Sa portée dépasse l'Union européenne dès lors que le résultat d'un système est utilisé sur son territoire. Si vous avez des clients, des utilisateurs ou une filiale dans l'UE, les obligations vous concernent. À ce jour, les interdictions et l'obligation de maîtrise de l'IA (article 4) s'appliquent depuis le ${formatMilestoneDate(milestone("prohibitions").date, "fr")}, les obligations GPAI depuis le ${formatMilestoneDate(milestone("gpai").date, "fr")}, et les obligations de transparence de l'article 50 ainsi que les pouvoirs de sanction depuis le ${formatMilestoneDate(milestone("article-50").date, "fr")}. L'Omnibus IA n'a reporté que les obligations relatives aux systèmes à haut risque (annexe III : ${formatMilestoneDate(milestone("annex-iii-high-risk").date, "fr")}, annexe I : ${formatMilestoneDate(milestone("annex-i-high-risk").date, "fr")}) ; l'article 50 n'a pas été modifié.`,
};

/** Plain-text rendering of the timeline for the assistant system prompt. */
export function timelineKnowledge(): string {
  const rows = regulatoryTimeline
    .map((m) => {
      const status =
        m.status === "in-force"? "IN FORCE": m.status === "upcoming"? "UPCOMING": "DEFERRED";
      const prev = m.previousDate? ` (deferred from ${m.previousDate})` : "";
      const note = m.note? ` — ${m.note.en}` : "";
      return `- ${m.date} — ${m.label.en} — ${status}${prev}${note}`;
    })
    .join("\n");

  const omnibus = digitalOmnibusRecord.map((e) => `${e.label.en} ${e.date}`).join(", ");

  return `## EU AI ACT TIMELINE (version ${REGULATORY_TIMELINE_VERSION} — the ONLY permitted dates)
${rows}

AI Omnibus legislative record: ${omnibus}.
${timelineCopy.en.omnibusTitle}: ${timelineCopy.en.omnibusBody}
Penalties: ${penalties.en}`;
}
