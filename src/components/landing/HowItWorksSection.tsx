import { useLanguage } from "@/contexts/LanguageContext";

const stepKeys = ["s1", "s2", "s3", "s4"];

const HowItWorksSection = () => {
  const { t } = useLanguage();

  return (
    <section id="how-it-works" className="section-padding bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("howItWorks.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("howItWorks.title")}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stepKeys.map((key, i) => (
            <div key={key} className="relative">
              <span className="font-display text-5xl font-extrabold text-primary/10">{t(`howItWorks.steps.${key}.num`)}</span>
              <h3 className="font-display font-semibold text-foreground mt-2 mb-2">{t(`howItWorks.steps.${key}.title`)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(`howItWorks.steps.${key}.desc`)}</p>
              {i < stepKeys.length - 1 && (
                <div className="hidden lg:block absolute top-8 -right-4 w-8 border-t-2 border-dashed border-border" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
