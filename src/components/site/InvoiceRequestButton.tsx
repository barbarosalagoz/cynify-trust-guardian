import { useState } from "react";
import { FileText, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import LeadForm from "@/components/site/LeadForm";

/**
 * Invoice-request purchase path for the two fixed-price products.
 *
 * The non-card purchase path: used where the PayTR checkout does not apply
 * (English locale, EUR prices). Instead of opening a payment provider, the
 * button reveals the existing lead form and the submission goes through the
 * existing demo-request pipeline, tagged with product and currency so the
 * notification e-mail identifies exactly what was requested.
 */
export type ProductSku = "quick-check" | "founder-diagnostic";

const products: Record<ProductSku, Record<"tr" | "en", { name: string; price: string }>> = {
  "quick-check": {
    tr: { name: "Madde 50 Hızlı Kontrol", price: "₺4.900 + KDV" },
    en: { name: "Article 50 Quick Check", price: "€149 + VAT" },
  },
  "founder-diagnostic": {
    tr: { name: "Founder Diagnostic", price: "₺12.900 + KDV" },
    en: { name: "Founder Diagnostic", price: "₺12,900 + VAT" },
  },
};

const copy = {
  tr: {
    cta: "Fatura ile satın al",
    digitalTitle: "Dijital ürün",
    digitalBody:
      "Bu rapor, Cynify'ın denetim motoru tarafından üretilir ve PDF olarak e-postayla teslim edilir. Sabit fiyatlı dijital üründür; fiziksel teslimat yoktur. Rapor, ödemenin ardından 3 iş günü içinde gönderilir. Abonelik değildir; tek seferlik satın almadır.",
    formTitle: "Fatura talebi",
    formSub:
      "Bilgilerinizi iletin; 1 iş günü içinde fatura ve ödeme bilgileriyle dönüş yapalım.",
    submit: "Fatura talebini gönder",
  },
  en: {
    cta: "Buy by invoice",
    digitalTitle: "Digital product",
    digitalBody:
      "This report is produced by Cynify's audit engine and delivered as a PDF by email. It is a fixed-price digital product; there is no physical delivery. The report is sent within 3 business days of payment. This is a one-time purchase, not a subscription.",
    formTitle: "Invoice request",
    formSub: "Send your details and we reply within one business day with the invoice and payment details.",
    submit: "Send invoice request",
  },
} as const;

interface Props {
  sku: ProductSku;
  className?: string;
}

export function InvoiceRequestButton({ sku, className }: Props) {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const product = products[sku][lang] ?? products[sku].en;
  const currency = lang === "tr" ? "TRY" : "EUR";
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <div className="mb-4 rounded-xl border border-border bg-muted/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {c.digitalTitle}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{c.digitalBody}</p>
      </div>

      {open ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="font-display text-base font-semibold text-foreground">{c.formTitle}</p>
          <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
            {product.name} — {product.price}. {c.formSub}
          </p>
          <LeadForm
            interest={`invoice-${sku}`}
            serviceInterest="invoice-request"
            subject={`${c.formTitle} — ${product.name} (${currency})`}
            messagePrefix={`[invoice-request] product=${sku} currency=${currency} price=${product.price}`}
            submitLabel={c.submit}
          />
        </div>
      ) : (
        <Button
          size="lg"
          className="h-12 w-full rounded-xl sm:w-auto"
          onClick={() => setOpen(true)}
          data-testid={`invoice-request-${sku}`}
        >
          <Receipt className="mr-2 h-4 w-4" aria-hidden="true" />
          {c.cta}
        </Button>
      )}
    </div>
  );
}

export default InvoiceRequestButton;
