import { useLanguage } from "@/contexts/LanguageContext";

const WhyNowSection = () => {
  const { t } = useLanguage();
  return (
    <section className="section-padding bg-background">
      <div className="container max-w-4xl text-center">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("whyNow.label")}</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">{t("whyNow.title")}</h2>
        <p className="text-muted-foreground text-lg leading-relaxed">{t("whyNow.description")}</p>
      </div>
    </section>
  );
};

export default WhyNowSection;