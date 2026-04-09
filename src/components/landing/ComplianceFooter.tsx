import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynify from "@/assets/logo-cynify.svg";
import iyzicoPayWithEn from "@/assets/iyzico-pay-with-en.svg";
import iyzicoPayWithTr from "@/assets/iyzico-ile-ode-tr.svg";

const ComplianceFooter = () => {
  const { lang, t } = useLanguage();

  const corporateLinks = lang === "tr"
    ? [
        { label: t("footer.aboutUs"), to: "/tr/hakkimizda" },
        { label: t("footer.contact"), to: "/tr/iletisim" },
      ]
    : [
        { label: t("footer.aboutUs"), to: "/about" },
        { label: t("footer.contact"), to: "/contact" },
      ];

  const legalLinks = lang === "tr"
    ? [
        { label: t("footer.privacyPolicy"), to: "/tr/gizlilik-politikasi" },
        { label: t("footer.deliveryRefund"), to: "/tr/teslimat-ve-iade-kosullari" },
        { label: t("footer.distanceSales"), to: "/tr/mesafeli-satis-sozlesmesi" },
      ]
    : [
        { label: t("footer.privacyPolicy"), to: "/privacy-policy" },
        { label: t("footer.deliveryRefund"), to: "/delivery-and-refund" },
        { label: t("footer.distanceSales"), to: "/distance-sales-agreement" },
      ];

  const paymentStrip = lang === "tr" ? iyzicoPayWithTr : iyzicoPayWithEn;

  return (
    <footer className="border-t bg-card py-14">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="space-y-4">
            <img src={logoCynify} alt="Cynify" className="h-[38px] w-auto object-contain" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {lang === "tr"
                ? "Sağlık turizmi sağlayıcıları, klinikler ve koordinasyon ekipleri için operasyonel uyumluluk altyapısı."
                : "Operational compliance infrastructure for health tourism providers, clinics, and coordination teams."}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.corporate")}</h4>
            <ul className="space-y-2.5">
              {corporateLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.legal")}</h4>
            <ul className="space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.payments")}</h4>
            <div className="mb-4">
              <div className="inline-flex items-center rounded-md border border-border bg-white px-3 py-2">
                <img
                  src={paymentStrip}
                  alt={lang === "tr" ? "iyzico destekli ödeme yöntemleri" : "iyzico supported payment methods"}
                  className="h-7 md:h-8 w-auto object-contain"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{t("footer.securePayments")}</p>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <p className="text-xs text-muted-foreground leading-relaxed mb-4">
            {t("footer.blockforgeNote")}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("footer.copyright").replace("{year}", new Date().getFullYear().toString())}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default ComplianceFooter;
