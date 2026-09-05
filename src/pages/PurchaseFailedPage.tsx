import { Link, useSearchParams } from "react-router-dom";
import { Mail, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import SiteLayout from "@/components/site/SiteLayout";

/**
 * PayTR merchant_fail_url target. The payment did not complete — no money
 * moved, nothing will be delivered, and the page says exactly that. The
 * order reference is the PayTR merchant_oid so support can find the attempt.
 */
const copy = {
  tr: {
    title: "Ödeme tamamlanamadı",
    lead: "Ödemeniz alınmadı ve hesabınızdan tahsilat yapılmadı.",
    body: "Ödeme adımı tamamlanamadı. Kartınızdan tahsilat yapılmadıysa sipariş de oluşmamıştır. Dilerseniz yeniden deneyebilir veya bize yazabilirsiniz.",
    refTitle: "Sipariş referansı",
    noRef: "Sipariş referansı görüntülenemiyor.",
    contactTitle: "Yardım mı lazım?",
    contact: "hello@cynify.io adresine yazın; varsa sipariş referansınızı ekleyin.",
    retry: "Yeniden dene",
    contactCta: "Bize yazın",
  },
  en: {
    title: "Payment not completed",
    lead: "Your payment was not taken and nothing was charged.",
    body: "The payment step did not complete. If your card was not charged, no order was created. You can try again or write to us.",
    refTitle: "Order reference",
    noRef: "No order reference to display.",
    contactTitle: "Need help?",
    contact: "Write to hello@cynify.io and include your order reference if you have one.",
    retry: "Try again",
    contactCta: "Contact us",
  },
} as const;

const PurchaseFailedPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const [params] = useSearchParams();
  const oid = params.get("oid") ?? params.get("merchant_oid");

  return (
    <SiteLayout>
      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/10">
          <XCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
        </div>

        <h1 className="font-display mt-6 text-3xl font-bold text-foreground sm:text-4xl">{c.title}</h1>
        <p className="mt-3 text-lg font-medium text-foreground">{c.lead}</p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.body}</p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{c.refTitle}</p>
          {oid ? (
            <p className="mt-2 break-all font-mono text-sm text-foreground">{oid}</p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{c.noRef}</p>
          )}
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
            <Link to="/services/article50-quick-check">{c.retry}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link to="/contact">{c.contactCta}</Link>
          </Button>
        </div>
      </main>
    </SiteLayout>
  );
};

export default PurchaseFailedPage;
