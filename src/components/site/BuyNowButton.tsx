import { useCallback, useEffect, useState } from "react";
import { FileText, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { loadPaddle } from "@/lib/paddleClient";
import {
  currencyForLanguage,
  priceIdFor,
  type PaddleSku,
} from "@/lib/paddleCatalog";

const copy = {
  tr: {
    buy: "Hemen satın al",
    opening: "Ödeme açılıyor…",
    unavailable: "Çevrimiçi ödeme şu anda kullanılamıyor",
    unavailableHint: "Satın almak için bize yazın — hello@cynify.io",
    trust: "Güvenli ödeme · Paddle · KDV dahil edilerek hesaplanır",
    taxNote: "Fiyatlar vergiler hariçtir; nihai tutar ödeme adımında teyit edilir.",
    digitalTitle: "Dijital ürün",
    digitalBody:
      "Bu rapor, Cynify'ın denetim motoru tarafından üretilir ve PDF olarak e-postayla teslim edilir. Sabit fiyatlı dijital üründür; fiziksel teslimat yoktur. Rapor, satın alma sonrasında 3 iş günü içinde gönderilir. Abonelik değildir; tek seferlik satın almadır.",
  },
  en: {
    buy: "Buy now",
    opening: "Opening checkout…",
    unavailable: "Online payment is unavailable right now",
    unavailableHint: "Write to us to purchase — hello@cynify.io",
    trust: "Secure payment · Paddle · VAT calculated at checkout",
    taxNote: "Prices exclude tax; the final amount is confirmed at checkout.",
    digitalTitle: "Digital product",
    digitalBody:
      "This report is produced by Cynify's audit engine and delivered as a PDF by email. It is a fixed-price digital product; there is no physical delivery. The report is sent within 3 business days of purchase. This is a one-time purchase, not a subscription.",
  },
} as const;

interface Props {
  sku: PaddleSku;
  /** Rendered under the button. Approved trust-signal placement #1. */
  showTrustLine?: boolean;
  className?: string;
}

/**
 * Opens a Paddle overlay checkout for one product.
 *
 * Degrades rather than breaking: if Paddle is unconfigured, unreachable, or has
 * no price for this locale's currency, the button is replaced by an honest
 * message pointing at email. A marketing page must never white-screen because a
 * payment provider is misconfigured.
 */
export function BuyNowButton({ sku, showTrustLine = true, className }: Props) {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const { user } = useAuth();

  const [available, setAvailable] = useState<boolean | null>(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let live = true;
    void loadPaddle().then((p) => {
      if (!live) return;
      const priceId = p.environment ? priceIdFor(p.environment, sku, currencyForLanguage(lang)) : null;
      setAvailable(Boolean(p.paddle) && Boolean(priceId));
    });
    return () => {
      live = false;
    };
  }, [sku, lang]);

  const openCheckout = useCallback(async () => {
    if (opening) return;
    setOpening(true);
    try {
      const p = await loadPaddle();
      if (!p.paddle || !p.environment) {
        setAvailable(false);
        return;
      }
      const priceId = priceIdFor(p.environment, sku, currencyForLanguage(lang));
      if (!priceId) {
        setAvailable(false);
        return;
      }

      p.paddle.Checkout.open({
        settings: {
          variant: "one-page",
          displayMode: "overlay",
          theme: "light",
          locale: lang === "tr" ? "tr" : "en",
          successUrl: `${window.location.origin}/purchase/success`,
        },
        items: [{ priceId, quantity: 1 }],
        // Email is prefilled only when we actually know it. No country code is
        // ever sent: Paddle detects the buyer's location itself, and guessing
        // would change the tax it charges.
        ...(user?.email ? { customer: { email: user.email } } : {}),
        customData: { sku },
      });
    } finally {
      setOpening(false);
    }
  }, [lang, opening, sku, user?.email]);

  if (available === false) {
    return (
      <div className={className}>
        <p className="text-sm font-medium text-foreground">{c.unavailable}</p>
        <p className="mt-1 text-xs text-muted-foreground">{c.unavailableHint}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/*
        Digital-product statement, immediately above the buy button.
        Paddle's checkout-domain review reads the page around the CTA and has to
        see a fixed-price digital product delivered by email -- not an open-ended
        service engagement. It is placed before the button rather than after so
        it is visible without scrolling past the CTA, and it says the same three
        things the distance-sales agreement and /delivery-and-refund say: digital,
        no physical delivery, three business days, one-time.
      */}
      <div className="mb-4 rounded-xl border border-border bg-muted/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {c.digitalTitle}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{c.digitalBody}</p>
      </div>

      <Button
        size="lg"
        className="h-12 w-full rounded-xl sm:w-auto"
        onClick={() => void openCheckout()}
        disabled={opening || available === null}
        data-testid={`buy-now-${sku}`}
      >
        {opening ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            {c.opening}
          </>
        ) : (
          <>
            <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
            {c.buy}
          </>
        )}
      </Button>

      {showTrustLine && (
        <>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {c.trust}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/80">{c.taxNote}</p>
        </>
      )}
    </div>
  );
}

export default BuyNowButton;
