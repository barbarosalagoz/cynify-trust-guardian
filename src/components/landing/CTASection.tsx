import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const CTASection = () => {
  const { t, lang } = useLanguage();

  return (
    <section className="bg-hero-gradient section-padding relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 right-20 w-64 h-64 rounded-full bg-cynify-teal blur-3xl" />
      </div>
      <div className="container relative text-center">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
          {t("cta.title")}
        </h2>
        <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto mb-8">
          {t("cta.description")}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button variant="hero" size="lg" asChild>
            <Link to={lang === "tr" ? "/tr/demo" : "/demo"}>{t("cta.ctaPrimary")} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
          <Button variant="hero-outline" size="lg" asChild>
            <Link to="/contact">{t("cta.ctaSecondary")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
