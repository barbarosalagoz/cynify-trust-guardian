import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynify from "@/assets/logo-cynify.svg";
import iyzicoLogo from "@/assets/iyzico-footer-colored.svg";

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

  return (
    <footer className="border-t bg-card py-14">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          {/* Brand */}
          <div className="space-y-4">
            <img src={logoCynify} alt="Cynify" className="h-[38px] w-auto object-contain" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {lang === "tr"
                ? "Sağlık turizmi sağlayıcıları, klinikler ve koordinasyon ekipleri için operasyonel uyumluluk altyapısı."
                : "Operational compliance infrastructure for health tourism providers, clinics, and coordination teams."}
            </p>
          </div>

          {/* Corporate */}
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

          {/* Legal */}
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

          {/* Payments */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.payments")}</h4>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {/* Visa */}
              <div className="h-8 px-3 flex items-center bg-white border border-border rounded-md">
                <svg viewBox="0 0 48 16" className="h-4 w-auto" fill="none">
                  <path d="M19.2 1l-3.6 14h-2.9L16.3 1h2.9zm14.5 9l1.5-4.2.9 4.2h-2.4zm3.2 5h2.7L37.2 1h-2.5c-.6 0-1 .3-1.2.8L28.9 15h2.9l.6-1.6h3.6l.3 1.6zm-7.6-4.6c0-3.7-5.1-3.9-5.1-5.5 0-.5.5-1 1.6-1.1.5-.1 2-.1 3.6.6l.6-3A10 10 0 0026.4.8c-2.8 0-4.7 1.5-4.7 3.6 0 1.6 1.4 2.4 2.5 3 1.1.5 1.5.9 1.5 1.3 0 .7-.9 1-1.7 1.1-1.5 0-2.3-.4-3-.7l-.5 2.9c.7.3 2 .6 3.3.6 3 0 4.9-1.4 4.9-3.7zM17.7 1L13 15h-3L7.7 3.8c-.2-.7-.3-.9-.9-1.2C5.9 2.1 4.4 1.6 3 1.4l.1-.4h4.7c.6 0 1.1.4 1.3 1.1l1.2 6.1L13.1 1h2.9l1.7 0z" fill="#1A1F71"/>
                </svg>
              </div>
              {/* Mastercard */}
              <div className="h-8 px-3 flex items-center bg-white border border-border rounded-md">
                <svg viewBox="0 0 48 30" className="h-5 w-auto" fill="none">
                  <circle cx="18" cy="15" r="12" fill="#EB001B"/>
                  <circle cx="30" cy="15" r="12" fill="#F79E1B"/>
                  <path d="M24 5.4a12 12 0 010 19.2 12 12 0 000-19.2z" fill="#FF5F00"/>
                </svg>
              </div>
              {/* iyzico */}
              <div className="h-8 px-2 flex items-center bg-white border border-border rounded-md">
                <img src={iyzicoLogo} alt="iyzico ile öde" className="h-5 w-auto object-contain" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{t("footer.securePayments")}</p>
          </div>
        </div>

        {/* Blockforge note */}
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
