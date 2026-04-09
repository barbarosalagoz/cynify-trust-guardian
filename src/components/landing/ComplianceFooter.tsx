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
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              {/* iyzico */}
              <div className="h-8 px-2.5 flex items-center bg-white border border-border rounded-md">
                <img src={iyzicoLogo} alt="iyzico ile öde" className="h-[18px] w-auto object-contain" />
              </div>
              {/* Visa */}
              <div className="h-8 px-2.5 flex items-center bg-white border border-border rounded-md">
                <svg viewBox="0 0 48 16" className="h-3.5 w-auto" fill="none">
                  <path d="M19.2 1l-3.6 14h-2.9L16.3 1h2.9zm14.5 9l1.5-4.2.9 4.2h-2.4zm3.2 5h2.7L37.2 1h-2.5c-.6 0-1 .3-1.2.8L28.9 15h2.9l.6-1.6h3.6l.3 1.6zm-7.6-4.6c0-3.7-5.1-3.9-5.1-5.5 0-.5.5-1 1.6-1.1.5-.1 2-.1 3.6.6l.6-3A10 10 0 0026.4.8c-2.8 0-4.7 1.5-4.7 3.6 0 1.6 1.4 2.4 2.5 3 1.1.5 1.5.9 1.5 1.3 0 .7-.9 1-1.7 1.1-1.5 0-2.3-.4-3-.7l-.5 2.9c.7.3 2 .6 3.3.6 3 0 4.9-1.4 4.9-3.7zM17.7 1L13 15h-3L7.7 3.8c-.2-.7-.3-.9-.9-1.2C5.9 2.1 4.4 1.6 3 1.4l.1-.4h4.7c.6 0 1.1.4 1.3 1.1l1.2 6.1L13.1 1h2.9l1.7 0z" fill="#1A1F71"/>
                </svg>
              </div>
              {/* Mastercard */}
              <div className="h-8 px-2.5 flex items-center bg-white border border-border rounded-md">
                <svg viewBox="0 0 48 30" className="h-4 w-auto" fill="none">
                  <circle cx="18" cy="15" r="12" fill="#EB001B"/>
                  <circle cx="30" cy="15" r="12" fill="#F79E1B"/>
                  <path d="M24 5.4a12 12 0 010 19.2 12 12 0 000-19.2z" fill="#FF5F00"/>
                </svg>
              </div>
              {/* Amex */}
              <div className="h-8 px-2.5 flex items-center bg-white border border-border rounded-md">
                <svg viewBox="0 0 48 16" className="h-3.5 w-auto" fill="none">
                  <path d="M0 0h48v16H0z" fill="#016FD0" rx="2"/>
                  <path d="M24 2.5l-2.2 5h1.5l.4-1h2.6l.4 1h1.5L26 2.5h-2zm1 1.3l.8 1.9h-1.6l.8-1.9zM15.5 2.5L13 7.5h1.6l.4-1h2.6l.4 1H19.6L17.1 2.5h-1.6zm.8 1.3l.8 1.9H15.5l.8-1.9zM8 2.5v5h1.4V5.8l1.4 1.7h1.1l1.4-1.7v1.7H14.7v-5h-1.5L11.8 4.6 10.4 2.5H8zM30 2.5v5h4.5V6.3H31.4V5.5h3V4.3h-3v-.6h3.1V2.5H30zM36 2.5v5h1.5V5.8h.8l1.5 1.7h1.8L40 5.7c.7-.2 1.2-.8 1.2-1.6S40.7 2.5 39.5 2.5H36zm1.5 1.2h1.8c.5 0 .7.3.7.6s-.2.6-.7.6h-1.8V3.7zM8 8.5v5h1.5V11.8h.8l1.5 1.7h1.8L12 11.7c.7-.2 1.2-.8 1.2-1.6s-.5-1.6-1.7-1.6H8zm1.5 1.2h1.8c.5 0 .7.3.7.6s-.2.6-.7.6H9.5V9.7zM14.5 8.5v5H19V12.3h-3v-.8h3V10.3h-3v-.6h3.1V8.5h-4.5zM20 8.5l1.5 2.5-1.6 2.5h1.7l.8-1.3.8 1.3h1.7l-1.6-2.5 1.5-2.5h-1.7l-.7 1.2-.7-1.2H20zM27 8.5v5h1.4V12h.8c1.5 0 2.3-.8 2.3-1.8s-.8-1.7-2.3-1.7H27zm1.4 1.2h1c.5 0 .8.2.8.5s-.3.6-.8.6h-1V9.7zM32.5 8.5v5h1.4V12h.8l1.5 1.5h1.8l-1.6-1.8c.7-.2 1.2-.8 1.2-1.5 0-.9-.5-1.7-1.7-1.7h-3.4zm1.4 1.2H35.7c.5 0 .7.3.7.5 0 .3-.2.6-.7.6h-1.8V9.7zM38.5 8.5v5H43V12.3h-3v-.8h3V10.3h-3v-.6h3.1V8.5h-4.6z" fill="white"/>
                </svg>
              </div>
              {/* Troy */}
              <div className="h-8 px-2.5 flex items-center bg-white border border-border rounded-md">
                <span className="text-xs font-bold tracking-wide" style={{ color: '#00395D' }}>TROY</span>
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
