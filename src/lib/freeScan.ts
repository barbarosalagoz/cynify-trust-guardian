/**
 * The free scan at /tarama (18 September 2026).
 *
 * THE COUNTER IS SET BY HAND. "İlk 10 firma": when a company takes a place,
 * raise FREE_SCAN_TAKEN by one, commit and deploy. The page is prerendered,
 * so the number a visitor sees is the number in this file at the last build.
 * At FREE_SCAN_TAKEN >= FREE_SCAN_CAPACITY the page says the places are gone
 * and the form becomes a waiting list.
 */
export const FREE_SCAN_CAPACITY = 10;
export const FREE_SCAN_TAKEN = 0;

export const freeScanPlacesLeft = (taken = FREE_SCAN_TAKEN, capacity = FREE_SCAN_CAPACITY): number =>
  Math.max(0, capacity - Math.max(0, Math.floor(taken)));

/** Lead classification in lead_submissions.service_interest. */
export const FREE_SCAN_SERVICE_INTEREST = "free-scan";

/** Where the company uses AI (intake field 3). Stored by label in the lead message. */
export const AI_USES = [
  { value: "chatbot", label: "Sohbet botu" },
  { value: "product-copy", label: "Ürün açıklaması" },
  { value: "translation", label: "Çeviri" },
  { value: "images", label: "Görsel" },
  { value: "ads", label: "Reklam" },
  { value: "unsure", label: "Başka bir yerde ya da emin değilim" },
] as const;
export type AiUse = (typeof AI_USES)[number]["value"];

/**
 * Turkish only for now; the English page comes with the rewrite. The copy is
 * the Founder's, adapted from the DM template (18 September 2026). The five
 * intake fields are in the template's order; name and e-mail follow them.
 */
export const FREE_SCAN_COPY = {
  seoTitle: "Ücretsiz AB hazırlık taraması | Cynify",
  seoDesc:
    "Sitenize ve satış kanallarınıza AB'deki bir müşterinin gözüyle bakıyoruz. Sonucu 3 iş günü içinde tek sayfalık bir özet olarak gönderiyoruz. Ücret yok, taahhüt yok.",
  label: "AB'ye ihracat yapan firmalar için",
  title: "Ücretsiz AB hazırlık taraması",
  lead: "Sitenize ve satış kanallarınıza AB'deki bir müşterinin gözüyle bakıyoruz.",
  lookTitle: "Üç soruya cevap arıyoruz",
  questions: [
    "Yapay zekâ kullandığınız yerlerde AB'nin istediği bildirimler var mı?",
    "KVKK metinleriniz bu kullanımı kapsıyor mu?",
    "Bir AB alıcısı tedarikçi anketi gönderse elinizde cevap var mı?",
  ],
  backTitle: "Çıktı",
  backBody: "Sonucu 3 iş günü içinde tek sayfalık bir özet olarak gönderiyoruz. Ücret yok, taahhüt yok.",
  formTitle: "Tarama için bilgiler",
  fields: {
    site: "Web siteniz ya da mağaza linkiniz",
    sitePlaceholder: "ornek.com ya da etsy.com/shop/…",
    markets: "Hangi AB ülkelerine, hangi kanaldan satıyorsunuz?",
    marketsHint: "Kendi siteniz, Amazon, Etsy vb.",
    aiUses: "Yapay zekâyı nerede kullanıyorsunuz?",
    asked: "Bugüne kadar bir AB alıcısı ya da pazaryeri yapay zekâ kullanımınızı sordu mu?",
    yes: "Evet",
    no: "Hayır",
    stats: "Bulguların firma adı verilmeden toplu istatistikte kullanılmasına izin veriyorum.",
    fullName: "Ad soyad",
    workEmail: "E-posta",
  },
  errors: {
    site: "Web sitenizi ya da mağaza linkinizi yazın.",
    markets: "Hangi ülkelere, hangi kanaldan sattığınızı yazın.",
    aiUses: "Yapay zekâyı nerede kullandığınızı işaretleyin.",
    asked: "Evet ya da hayır seçin.",
  },
  submit: "Taramayı isteyin",
  waitlistSubmit: "Sıraya yazılın",
  success: "Talebiniz alındı. Sonucu 3 iş günü içinde tek sayfalık bir özet olarak gönderiyoruz.",
  waitlistSuccess: "Sıraya yazıldınız. Yer açıldığında size yazacağız.",
  counterOpen: (left: number) => `İlk ${FREE_SCAN_CAPACITY} firma için. Kalan yer: ${left}.`,
  counterFull: `İlk ${FREE_SCAN_CAPACITY} firmalık yer doldu. Formu bırakırsanız sıraya yazıyoruz.`,
  subject: "Ücretsiz AB hazırlık taraması",
} as const;

/** The message stored with the lead: the five intake answers, then the campaign. */
export function buildFreeScanMessage(input: {
  site: string;
  markets: string;
  aiUses: string[];
  asked: boolean;
  statsConsent: boolean;
  utm: string;
  waitlist: boolean;
}): string {
  const oneLine = (v: string) => v.replace(/\s+/g, " ").trim();
  return [
    "[free-scan]",
    input.waitlist ? "[waitlist]" : "",
    `1. Site: ${oneLine(input.site)}`,
    `2. Ülkeler ve kanal: ${oneLine(input.markets)}`,
    `3. Yapay zekâ kullanımı: ${input.aiUses.join(", ")}`,
    `4. AB alıcısı ya da pazaryeri sordu mu: ${input.asked ? "evet" : "hayır"}`,
    `5. Toplu istatistik izni: ${input.statsConsent ? "evet" : "hayır"}`,
    input.utm ? `UTM: ${input.utm}` : "UTM: yok",
  ]
    .filter(Boolean)
    .join("\n");
}
