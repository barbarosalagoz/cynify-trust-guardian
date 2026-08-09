import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { lockupNavy } from "@/assets/brand";
import iyzicoFooterColored from "@/assets/iyzico-footer-colored.svg";

const ComplianceFooter = () => {
  const { lang, t } = useLanguage();

  const corporateLinks = lang === "tr"
    ? [
        { label: t("footer.aboutUs"), to: "/tr/hakkimizda" },
        { label: t("footer.contact"), to: "/tr/iletisim" },
        { label: t("footer.blog"), to: "/tr/blog" },
      ]
    : [
        { label: t("footer.aboutUs"), to: "/about" },
        { label: t("footer.contact"), to: "/contact" },
        { label: t("footer.blog"), to: "/blog" },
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

  const blogBase = lang === "tr" ? "/tr/blog" : "/blog";
  const contactBase = lang === "tr" ? "/tr/iletisim" : "/contact";
  const solutionLinks: { label: string; to: string }[] = [
    { label: t("solutions.patientDataPlatform"), to: blogBase },
    { label: t("solutions.healthTourismSoftware"), to: blogBase },
    { label: t("solutions.healthcareCompliance"), to: blogBase },
    { label: t("solutions.patientDataMgmt"), to: blogBase },
    { label: t("solutions.secureDocs"), to: blogBase },
    { label: t("solutions.secureRecords"), to: blogBase },
    { label: t("solutions.eConsent"), to: blogBase },
    { label: t("solutions.encryptedVault"), to: blogBase },
    { label: t("solutions.rbac"), to: blogBase },
    { label: t("solutions.auditLogs"), to: blogBase },
    { label: t("solutions.retention"), to: blogBase },
    { label: t("solutions.gdprHipaa"), to: blogBase },
    { label: t("solutions.evidenceCenter"), to: blogBase },
    { label: t("solutions.medicalTourismPrivacy"), to: blogBase },
    { label: t("solutions.internationalTransfer"), to: blogBase },
    { label: t("solutions.agencyOps"), to: blogBase },
    { label: t("solutions.freePilot"), to: contactBase },
    { label: t("solutions.complianceDemo"), to: lang === "tr" ? "/tr/demo" : "/demo" },
    { label: t("solutions.autoEvidence"), to: blogBase },
  ];

  const paymentStripAlt = lang === "tr"
    ? "iyzico ile Öde, Visa, Mastercard, American Express ve Troy destekli ödeme yöntemleri"
    : "Supported payment methods: Pay with iyzico, Visa, Mastercard, American Express, and Troy";

  return (
    <footer className="border-t bg-card py-14">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-10">
          <div className="space-y-4">
            <img src={lockupNavy} role="img" alt="Cynify" className="h-[38px] w-auto object-contain" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t("footer.tagline")}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.platform")}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><a href="/#solution" className="hover:text-foreground transition-colors">{t("footer.platformReadiness")}</a></li>
              <li><a href="/#modules" className="hover:text-foreground transition-colors">{t("footer.platformEvidence")}</a></li>
              <li><a href="/#modules" className="hover:text-foreground transition-colors">{t("footer.platformRisk")}</a></li>
              <li><a href="/#modules" className="hover:text-foreground transition-colors">{t("footer.platformReports")}</a></li>
            </ul>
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
              <div className="inline-flex w-full max-w-[461px] items-center rounded-xl border border-border bg-background px-3 py-2.5 shadow-sm">
                <img
                  src={iyzicoFooterColored}
                  alt={paymentStripAlt}
                  className="block h-auto w-full object-contain"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{t("footer.securePayments")}</p>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-foreground mb-4">{t("footer.solutionsTitle")}</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
              {solutionLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors leading-snug"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted-foreground/80 leading-relaxed mb-4 italic">
            {t("footer.disclaimer")}
          </p>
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
