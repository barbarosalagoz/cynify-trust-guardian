import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Sparkles } from "lucide-react";

const PricingPreviewSection = () => {
  const { t, lang } = useLanguage();
  return (
    <section id="pricing-preview" className="section-padding bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            {t("pricingPreview.label")}
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("pricingPreview.title")}
          </h2>
          <p className="text-muted-foreground text-lg">{t("pricingPreview.description")}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="card-elevated p-7">
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              {t("pricingPreview.starterTitle")}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              {t("pricingPreview.starterDesc")}
            </p>
            <ul className="space-y-2 text-sm text-foreground/80 mb-6">
              {["hero.kvkk", "hero.gdpr", "hero.nis2"].map((k) => (
                <li key={k} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" /> {t(k)}
                </li>
              ))}
            </ul>
            <Button variant="outline" asChild className="w-full">
              <Link to="/pricing">{t("pricingPreview.seePricing")}</Link>
            </Button>
          </div>

          <div className="card-elevated p-7 ring-2 ring-primary/40 relative">
            <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground">
              <Sparkles className="h-3 w-3" /> Recommended
            </span>
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              {t("pricingPreview.premiumTitle")}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              {t("pricingPreview.premiumDesc")}
            </p>
            <ul className="space-y-2 text-sm text-foreground/80 mb-6">
              {["hero.kvkk", "hero.gdpr", "hero.nis2", "hero.dora"].map((k) => (
                <li key={k} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" /> {t(k)}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button asChild className="flex-1">
                <Link to="/pricing">{t("pricingPreview.seePricing")} <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" asChild className="flex-1">
                <Link to={lang === "tr" ? "/tr/demo" : "/demo"}>{t("pricingPreview.requestDemo")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingPreviewSection;