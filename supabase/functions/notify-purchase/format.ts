/**
 * Notification formatting for a purchase.
 *
 * Kept separate from the handler so it can be tested as plain TypeScript,
 * the same split notify-lead uses.
 */

export interface PurchaseRecord {
  id?: string;
  paddle_transaction_id?: string | null;
  product_sku?: string | null;
  amount_minor?: string | null;
  currency_code?: string | null;
  customer_email?: string | null;
  customer_name?: string | null;
  status?: string | null;
  created_at?: string | null;
}

const SKU_LABEL: Record<string, string> = {
  "quick-check": "Madde 50 Hızlı Kontrol",
  "founder-diagnostic": "Founder Diagnostic",
  "live-check": "Canlı doğrulama",
};

/**
 * The hidden ₺10 live-mode verification SKU goes through the same callback
 * and the same two e-mails; the subject says so, so a verification run can
 * never be mistaken for a customer order in the inbox.
 */
const VERIFY_PREFIX: Record<string, string> = { "live-check": "[Canlı doğrulama] " };
const prefixFor = (r: PurchaseRecord): string => VERIFY_PREFIX[r.product_sku ?? ""] ?? "";

/**
 * Minor units to a human figure.
 *
 * Both currencies we sell in are two-decimal. If a zero-decimal currency is
 * ever added this must learn about it; until then, dividing by 100 is correct
 * and honest about its scope.
 */
export function formatAmount(minor: string | null | undefined, currency: string | null | undefined): string {
  if (!minor || !currency) return "—";
  const n = Number(minor);
  if (!Number.isFinite(n)) return `${minor} ${currency}`;
  const major = (n / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2 });
  return `${major} ${currency}`;
}

export function subjectFor(r: PurchaseRecord): string {
  const label = SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "Bilinmeyen ürün";
  return `${prefixFor(r)}🔔 Yeni Satın Alma — ${label}`;
}

export function bodyFor(r: PurchaseRecord): string {
  const label = SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "—";
  const lines = [
    "Yeni bir satın alma kaydedildi.",
    "",
    `Ürün          : ${label} (${r.product_sku ?? "—"})`,
    `Tutar         : ${formatAmount(r.amount_minor, r.currency_code)} (KDV dâhil)`,
    `Alıcı e-posta : ${r.customer_email ?? "—"}`,
    `Alıcı adı     : ${r.customer_name ?? "—"}`,
    `İşlem referansı: ${r.paddle_transaction_id ?? "—"}`,
    `Ödeme durumu  : ${r.status ?? "—"}`,
    `Tarih         : ${r.created_at ?? "—"}`,
    "",
    "— Teslimat —",
    "Bu hizmet ELLE teslim edilir. Rapor 3 iş günü içinde e-posta ile",
    "gönderilmelidir. Alıcıya verilen söz budur.",
    "",
    `Yönetim: https://cynify.io/app/admin/purchases`,
  ];
  return lines.join("\n");
}

/** A purchase is worth notifying only once it is actually paid. */
export function shouldNotify(r: PurchaseRecord): boolean {
  return r.status === "completed";
}

/**
 * Buyer-facing confirmation. Bilingual in one message: the callback that
 * records the payment does not know the buyer's language, and a short TR+EN
 * confirmation beats guessing. The promise matches the delivery terms page:
 * order received, report by e-mail within 3 business days.
 */
export function buyerSubjectFor(r: PurchaseRecord): string {
  const label = SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "Cynify";
  return `${prefixFor(r)}Siparişiniz alındı / Order received — ${label}`;
}

export function buyerBodyFor(r: PurchaseRecord): string {
  const label = SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "—";
  const amount = formatAmount(r.amount_minor, r.currency_code);
  return [
    "Merhaba,",
    "",
    `Siparişiniz alındı: ${label} (${amount} — KDV dâhil).`,
    "Raporunuz bir uzman tarafından hazırlanır ve bu e-posta adresinize",
    "3 iş günü içinde PDF olarak gönderilir. Fiziksel teslimat yoktur.",
    "",
    "Sorunuz olursa bu e-postayı yanıtlamanız yeterli.",
    "",
    "— — —",
    "",
    "Hello,",
    "",
    `We received your order: ${label} (${amount} — VAT included).`,
    "Your report is prepared by a specialist and sent to this e-mail address",
    "as a PDF within 3 business days. There is no physical delivery.",
    "",
    "If you have any questions, just reply to this e-mail.",
    "",
    "Cynify · hello@cynify.io",
  ].join("\n");
}
