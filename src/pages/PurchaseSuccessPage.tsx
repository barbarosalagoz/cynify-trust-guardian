import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import SiteLayout from "@/components/site/SiteLayout";

/**
 * Post-checkout confirmation.
 *
 * The delivery promise here is deliberately the honest one. Fulfilment is a
 * person writing a report, not an automated download, so this page says three
 * business days and by email — matching the distance-sales agreement §5 and the
 * delivery timeline on /delivery-and-refund, both corrected in 843c0f8. If that
 * SLA ever changes, all three change together.
 */
const copy = {
  tr: {
    title: "Ödemeniz alındı",
    lead: "Raporunuz 3 iş günü içinde e-posta ile teslim edilecek.",
    body: "Siparişiniz bize ulaştı. Raporunuz Cynify'ın denetim motoru tarafından üretilir, uzmanımız tarafından gözden geçirilir ve satın alma sırasında verdiğiniz e-posta adresine PDF olarak gönderilir. Teslimat anlık değildir: gözden geçirme nedeniyle 3 iş günü içinde ulaşır.",
    invoiceTitle: "Faturanız",
    invoice: "Faturanız tarafımızca düzenlenir ve satın alma sırasında verdiğiniz e-posta adresine gönderilir.",
    refTitle: "Sipariş referansı",
    noRef: "Sipariş referansı görüntülenemiyor. Sorunuz olursa aşağıdaki adresten yazın.",
    contactTitle: "Sorunuz mu var?",
    contact: "hello@cynify.io adresine yazın; sipariş referansınızı eklerseniz daha hızlı yanıt veririz.",
    home: "Ana sayfaya dön",
    contactCta: "Bize yazın",
  },
  en: {
    title: "Payment received",
    lead: "Your report will be delivered by email within 3 business days.",
    body: "We have your order. Your report is produced by Cynify's audit engine, reviewed by a specialist, and sent as a PDF to the email address you used at checkout. Delivery is not instant: the review step is why it takes up to 3 business days.",
    invoiceTitle: "Your invoice",
    invoice: "Your invoice is issued by us and sent to the e-mail address you used at checkout.",
    refTitle: "Order reference",
    noRef: "No order reference to display. Write to us below if you have a question.",
    contactTitle: "Questions?",
    contact: "Write to hello@cynify.io. Quoting your order reference gets you a faster answer.",
    home: "Back to homepage",
    contactCta: "Contact us",
  },
} as const;

const PurchaseSuccessPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const [params] = useSearchParams();
  // Our merchant_ok_url carries ?oid=; PayTR may also append its own
  // merchant_oid on the redirect. The Paddle-era params are kept so an old
  // bookmarked confirmation still shows its reference.
  const txn =
    params.get("oid") ?? params.get("merchant_oid") ?? params.get("txn") ?? params.get("_ptxn");

  return (
    <SiteLayout>
      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cynify-teal/25 bg-cynify-teal/10">
          <CheckCircle2 className="h-6 w-6 text-cynify-teal" aria-hidden="true" />
        </div>

        <h1 className="font-display mt-6 text-3xl font-bold text-foreground sm:text-4xl">{c.title}</h1>
        <p className="mt-3 text-lg font-medium text-foreground">{c.lead}</p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.body}</p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {c.refTitle}
          </p>
          {txn ? (
            <p className="mt-2 break-all font-mono text-sm text-foreground">{txn}</p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{c.noRef}</p>
          )}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-muted/30 p-5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">{c.invoiceTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.invoice}</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-muted/30 p-5">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">{c.contactTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.contact}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-xl">
            <Link to="/">{c.home}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link to="/contact">{c.contactCta}</Link>
          </Button>
        </div>
      </main>
    </SiteLayout>
  );
};

export default PurchaseSuccessPage;
