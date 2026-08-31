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
  "quick-check": "Article 50 Hızlı Kontrol",
  "founder-diagnostic": "Kurucu Teşhisi",
};

/**
 * Minor units to a human figure.
 *
 * Both currencies we sell in are two-decimal — verified against Paddle's own
 * formatted output when the catalog was created, not assumed. If a zero-decimal
 * currency is ever added this must learn about it; until then, dividing by 100
 * is correct and honest about its scope.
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
  return `🔔 Yeni Satın Alma — ${label}`;
}

export function bodyFor(r: PurchaseRecord): string {
  const label = SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "—";
  const lines = [
    "Yeni bir satın alma kaydedildi.",
    "",
    `Ürün          : ${label} (${r.product_sku ?? "—"})`,
    `Tutar         : ${formatAmount(r.amount_minor, r.currency_code)}`,
    `Alıcı e-posta : ${r.customer_email ?? "—"}`,
    `Alıcı adı     : ${r.customer_name ?? "—"}`,
    `Paddle işlem  : ${r.paddle_transaction_id ?? "—"}`,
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
