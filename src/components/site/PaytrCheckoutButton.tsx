import { useState } from "react";
import { CreditCard, FileText, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/db";
import TurnstileWidget from "@/components/security/TurnstileWidget";
import { InvoiceRequestButton, type ProductSku } from "@/components/site/InvoiceRequestButton";

/**
 * PayTR hosted (iFrame) checkout for the fixed-price products.
 *
 * Turkish locale only: PayTR collects the TRY price in TL as a single payment
 * (no installments). The English locale keeps the invoice-request path — the
 * EUR price is invoiced, not charged online. The iframe is PayTR's hosted
 * payment page; card data never touches this site. The amount is decided by
 * the paytr-token edge function's server-side price table, so nothing on this
 * page can change what is charged.
 *
 * The token request carries a Turnstile token (action paytr_checkout); the
 * widget renders only once the buyer opens the payment form, so nothing loads
 * from challenges.cloudflare.com for visitors who never start a purchase.
 *
 * PayTR's iframeResizer script is deliberately not loaded (it would widen
 * script-src to www.paytr.com); a fixed-height scrollable frame does the job.
 */
export type CheckoutSku = ProductSku | "live-check";

// VAT-inclusive totals mirror the paytr-token price table (588000 / 1548000 /
// 1000 kuruş): the seller charges the final amount, and the distance-sales
// contract §4 requires it to be shown before payment is confirmed.
const prices: Record<CheckoutSku, { name: string; base: string; total: string }> = {
  "quick-check": { name: "Madde 50 Hızlı Kontrol", base: "₺4.900 + KDV", total: "₺5.880 (KDV dâhil)" },
  "founder-diagnostic": { name: "Founder Diagnostic", base: "₺12.900 + KDV", total: "₺15.480 (KDV dâhil)" },
  // Hidden live-mode verification (₺10,00). Not listed on the site; only the
  // /purchase/verify page with the verification key can render it.
  "live-check": { name: "Canlı doğrulama", base: "₺10,00", total: "₺10,00 (KDV dâhil)" },
};

const copy = {
  buy: "Kart ile öde",
  digitalTitle: "Dijital ürün",
  digitalBody:
    "Bu rapor, Cynify'ın denetim motoru tarafından üretilir ve PDF olarak e-postayla teslim edilir. Sabit fiyatlı dijital üründür; fiziksel teslimat yoktur. Rapor, ödemenin ardından 3 iş günü içinde gönderilir. Abonelik değildir; tek seferlik satın almadır.",
  emailLabel: "E-posta (rapor bu adrese teslim edilir)",
  nameLabel: "Ad soyad",
  deliverTo: "Rapor ve sipariş onayı şu adrese gönderilecek:",
  start: "Ödemeye geç",
  opening: "Ödeme hazırlanıyor…",
  verifying: "Güvenlik doğrulaması bekleniyor…",
  testBanner: "Test modu — gerçek tahsilat yapılmaz.",
  error: "Ödeme şu anda başlatılamadı. Lütfen tekrar deneyin veya hello@cynify.io adresine yazın.",
  trust: "Güvenli ödeme · PayTR altyapısı · Tek çekim",
  frameTitle: "PayTR güvenli ödeme",
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Props {
  sku: CheckoutSku;
  className?: string;
  /** Only for the hidden live-check SKU: the PAYTR_VERIFY_KEY value from the URL. */
  verifyKey?: string;
}

export function PaytrCheckoutButton({ sku, className, verifyKey }: Props) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [testMode, setTestMode] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  // The PayTR path is TRY/TL and Turkish-locale only; everyone else keeps the
  // invoice-request path with the EUR price. The verification SKU has no
  // invoice path and is always Turkish.
  if (lang !== "tr" && sku !== "live-check") return <InvoiceRequestButton sku={sku} className={className} />;

  const product = prices[sku];

  const startCheckout = async () => {
    setError("");
    if (!EMAIL_RE.test(email.trim()) || !turnstileToken) {
      setError(copy.error);
      return;
    }
    setLoading(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("paytr-token", {
        body: {
          sku,
          email: email.trim(),
          name: name.trim() || undefined,
          lang: "tr",
          turnstileToken,
          ...(sku === "live-check" ? { verifyKey } : {}),
        },
      });
      const received = (data ?? {}) as { token?: string; test_mode?: boolean };
      if (fnError || !received.token) throw fnError ?? new Error("no_token");
      setTestMode(Boolean(received.test_mode));
      setToken(received.token);
    } catch {
      setError(copy.error);
      // A Turnstile token is single-use; get a fresh one for the retry.
      setTurnstileToken(null);
      setTurnstileReset((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <div className={className}>
        {testMode && (
          <p className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[13px] font-medium text-foreground">
            {copy.testBanner}
          </p>
        )}
        <p className="mb-3 text-[13px] text-muted-foreground" data-testid="paytr-deliver-to">
          {copy.deliverTo} <span className="font-semibold text-foreground">{email.trim()}</span>
        </p>
        <iframe
          src={`https://www.paytr.com/odeme/guvenli/${token}`}
          title={copy.frameTitle}
          className="block h-[700px] w-full rounded-xl border border-border bg-background md:h-[820px]"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-4 rounded-xl border border-border bg-muted/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {copy.digitalTitle}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{copy.digitalBody}</p>
      </div>

      {open ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="font-display text-base font-semibold text-foreground">{product.name}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {product.base} — <span className="font-semibold text-foreground">Toplam: {product.total}</span>
          </p>
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`paytr-${sku}-email`}>{copy.emailLabel}</Label>
              <Input
                id={`paytr-${sku}-email`}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`paytr-${sku}-name`}>{copy.nameLabel}</Label>
              <Input
                id={`paytr-${sku}-name`}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
          <TurnstileWidget
            action="paytr_checkout"
            onTokenChange={setTurnstileToken}
            resetKey={turnstileReset}
            lang="tr"
            className="mt-3"
          />
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {/*
            The typed address, echoed back before the payment step. Test
            payment #2 (5 Sep 2026) went to an autofilled address the buyer
            never noticed; the confirmation e-mail then "never arrived".
          */}
          {EMAIL_RE.test(email.trim()) && (
            <p className="mt-3 text-[13px] text-muted-foreground" data-testid="paytr-deliver-to">
              {copy.deliverTo} <span className="font-semibold text-foreground">{email.trim()}</span>
            </p>
          )}
          <Button
            size="lg"
            className="mt-4 h-12 w-full rounded-xl sm:w-auto"
            onClick={() => void startCheckout()}
            disabled={loading || !turnstileToken}
            data-testid={`paytr-start-${sku}`}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                {copy.opening}
              </>
            ) : !turnstileToken ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                {copy.verifying}
              </>
            ) : (
              <>
                <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
                {copy.start}
              </>
            )}
          </Button>
        </div>
      ) : (
        <Button
          size="lg"
          className="h-12 w-full rounded-xl sm:w-auto"
          onClick={() => setOpen(true)}
          data-testid={`paytr-buy-${sku}`}
        >
          <CreditCard className="mr-2 h-4 w-4" aria-hidden="true" />
          {copy.buy}
        </Button>
      )}

      <p className="mt-2.5 text-xs text-muted-foreground">{copy.trust}</p>
    </div>
  );
}

export default PaytrCheckoutButton;
