import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";

const AboutPage = () => {
  const { t } = useLanguage();
  useAutoLang();

  const servicesList = [
    "about.servicesList.0", "about.servicesList.1", "about.servicesList.2",
    "about.servicesList.3", "about.servicesList.4", "about.servicesList.5",
  ];

  const companyFields = [
    { label: t("about.companyName"), value: t("about.companyNameVal") },
    { label: t("about.address"), value: t("about.addressVal") },
    { label: t("about.email"), value: t("about.emailVal") },
    { label: t("about.phone"), value: t("about.phoneVal") },
    { label: t("about.taxInfo"), value: t("about.taxInfoVal") },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNav />
      <main className="flex-1 pt-32 pb-20">
        <div className="container max-w-3xl">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
            {t("about.title")}
          </h1>
          <p className="text-muted-foreground leading-relaxed mb-6">{t("about.intro")}</p>
          <p className="text-muted-foreground leading-relaxed mb-10">{t("about.blockforge")}</p>

          <h2 className="font-display text-xl font-semibold text-foreground mb-4">{t("about.servicesTitle")}</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">{t("about.servicesDesc")}</p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-10">
            {servicesList.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>

          <h2 className="font-display text-xl font-semibold text-foreground mb-4">{t("about.companyInfoTitle")}</h2>
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            {companyFields.map((f) => (
              <div key={f.label} className="flex flex-col sm:flex-row sm:gap-4">
                <span className="text-sm font-medium text-foreground min-w-[180px]">{f.label}:</span>
                <span className="text-sm text-muted-foreground">{f.value}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <ComplianceFooter />
    </div>
  );
};

export default AboutPage;
