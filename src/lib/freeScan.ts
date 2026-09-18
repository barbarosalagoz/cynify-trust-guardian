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

export const SALES_CHANNELS = [
  { value: "own-site", label: "Kendi sitemden satıyorum" },
  { value: "marketplace", label: "Pazaryerinden satıyorum (Etsy, Amazon vb.)" },
  { value: "eu-supplier", label: "AB'li bir firmaya tedarikçiyim" },
  { value: "several", label: "Birden fazlası" },
] as const;
export type SalesChannel = (typeof SALES_CHANNELS)[number]["value"];

/**
 * Turkish only for now; the English page comes with the rewrite.
 *
 * DRAFT COPY. The DM template this page was meant to be copied from is not in
 * the repository. The three questions and the intake fields below are derived
 * from the one-pager (Cynify_Urun_Tanitimi_v2.pdf: "Kimi ilgilendiriyor" and
 * "Ne yapıyoruz") and need the Founder's wording before this is merged.
 */
export const FREE_SCAN_COPY = {
  seoTitle: "Ücretsiz tarama: AB yapay zekâ kuralları karşısında nerede duruyorsunuz | Cynify",
  seoDesc:
    "AB'ye satış yapan firmalar için ücretsiz tarama. Sitenize ve satış kanallarınıza üç soruyla bakıyor, üç iş günü içinde bir sayfalık özet gönderiyoruz. İlk 10 firma için.",
  label: "AB'ye ihracat yapan firmalar için",
  title: "Ücretsiz tarama",
  lead:
    "Sitenize ve satış kanallarınıza dışarıdan bakıyoruz. Madde 50 karşısında nerede durduğunuzu üç iş günü içinde bir sayfada gösteriyoruz.",
  lookTitle: "Neye bakıyoruz",
  questions: [
    {
      title: "AB kullanıcısına ulaşan yapay zekâ var mı?",
      body: "Sohbet botu, yapay zekâyla yazılmış ürün açıklaması, üretilmiş görsel. Sitenizde ve pazaryeri sayfalarınızda.",
    },
    {
      title: "Bildirim doğru yerde mi?",
      body: "Madde 50 bildirimi ilk temasta ve ekranda olmalı. Kullanım koşullarının içinde olması yetmiyor.",
    },
    {
      title: "KVKK ve GDPR metinleriniz bu kullanımı kapsıyor mu?",
      body: "Aydınlatma ve gizlilik metinlerinde yapay zekâ kullanımının yeri var mı, yok mu.",
    },
  ],
  backTitle: "Size ne dönüyor",
  backBody:
    "Üç iş günü içinde e-postanıza bir sayfalık özet: üç sorunun cevabı, gördüğümüz eksikler ve ilk yapılacak iş. Ücretsiz. Devamı için bir yükümlülük doğmuyor.",
  backNote: "Tarama dışarıdan görülebilen sayfalara bakar; sistemlerinize erişim istemez. Hukuki görüş yerine geçmez.",
  formTitle: "Tarama için beş bilgi",
  fields: {
    fullName: "Ad soyad",
    workEmail: "İş e-postası",
    company: "Firma",
    site: "Web sitesi ya da mağaza adresi",
    sitePlaceholder: "ornek.com ya da etsy.com/shop/…",
    channel: "AB'ye nasıl satıyorsunuz?",
    channelPlaceholder: "Seçin",
  },
  errors: {
    site: "Web sitesi ya da mağaza adresini yazın.",
    channel: "AB'ye nasıl sattığınızı seçin.",
  },
  submit: "Taramayı isteyin",
  waitlistSubmit: "Sıraya yazılın",
  success: "Talebiniz alındı. Üç iş günü içinde bir sayfalık özeti e-postanıza gönderiyoruz.",
  waitlistSuccess: "Sıraya yazıldınız. Yer açıldığında size yazacağız.",
  counterOpen: (left: number) => `İlk ${FREE_SCAN_CAPACITY} firma için ücretsiz. Kalan yer: ${left}.`,
  counterFull: `İlk ${FREE_SCAN_CAPACITY} firmalık yer doldu. Formu bırakırsanız sıraya yazıyoruz.`,
  subject: "Ücretsiz tarama",
} as const;

/** The message stored with the lead: the two extra intake answers, then the campaign. */
export function buildFreeScanMessage(input: { site: string; channelLabel: string; utm: string; waitlist: boolean }): string {
  return [
    "[free-scan]",
    input.waitlist ? "[waitlist]" : "",
    `Site: ${input.site}`,
    `Kanal: ${input.channelLabel}`,
    input.utm ? `UTM: ${input.utm}` : "UTM: yok",
  ]
    .filter(Boolean)
    .join("\n");
}
