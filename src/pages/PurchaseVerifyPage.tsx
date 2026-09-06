import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import PaytrCheckoutButton from "@/components/site/PaytrCheckoutButton";

/**
 * Hidden live-mode verification checkout (Phase 2 B2, 6 September 2026).
 *
 * Renders the ordinary PayTR checkout for the ₺10,00 "live-check" SKU so a
 * real card can be charged once through the production path (token,
 * callback, both e-mails) before the first customer. Not linked, not in the
 * sitemap, not prerendered, noindex. The key in the URL is compared server
 * side with the PAYTR_VERIFY_KEY secret; without it paytr-token answers
 * unknown_sku. Removed after the first real customer payment — see
 * docs/BACKLOG.md.
 */
const PurchaseVerifyPage = () => {
  const [params] = useSearchParams();
  const key = (params.get("key") ?? "").trim();

  useEffect(() => {
    document.title = "Canlı doğrulama — Cynify";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  return (
    <SiteLayout>
      <section className="mx-auto max-w-xl px-6 py-16">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Cynify</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-foreground">Canlı doğrulama</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          ₺10,00 tutarında tek seferlik doğrulama ödemesi. Gerçek bir siparişle aynı yoldan geçer; sipariş ve onay
          e-postaları &ldquo;[Canlı doğrulama]&rdquo; ön ekiyle gelir.
        </p>
        {key ? (
          <PaytrCheckoutButton sku="live-check" verifyKey={key} className="mt-8" />
        ) : (
          <p className="mt-8 text-sm text-destructive" role="alert" data-testid="verify-missing-key">
            Doğrulama anahtarı yok. Bu sayfa yalnızca anahtarlı bağlantıyla çalışır.
          </p>
        )}
      </section>
    </SiteLayout>
  );
};

export default PurchaseVerifyPage;
