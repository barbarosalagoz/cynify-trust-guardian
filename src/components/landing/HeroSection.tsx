import { ArrowRight, Lock, FileCheck, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynifyHero from "@/assets/logo-cynify-hero.svg";

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative bg-hero-gradient overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-24 left-12 w-72 h-72 rounded-full bg-accent blur-3xl" />
        <div className="absolute bottom-16 right-10 w-96 h-96 rounded-full bg-primary blur-3xl" />
      </div>

      <div className="container relative pt-40 pb-20 md:pt-48 md:pb-28">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <img
            src={logoCynifyHero}
            alt="Cynify"
            className="h-[68px] md:h-[84px] w-auto object-contain animate-fade-in"
          />

          <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-4 py-1.5 text-sm text-primary-foreground/75 mt-5 mb-8 animate-fade-in">
            <Shield className="h-3.5 w-3.5" />
            <span>{t("hero.badge")}</span>
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-extrabold text-primary-foreground leading-tight mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            {t("hero.headline")} <span className="text-accent">{t("hero.headlineAccent")}</span> {t("hero.headlineSuffix")}
          </h1>

          <p className="text-lg md:text-xl text-primary-foreground/70 mb-10 max-w-2xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
            {t("hero.description")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="lg" asChild>
              <Link to="/pricing">
                {t("hero.ctaPrimary")} <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" asChild>
              <a href="#contact">{t("hero.ctaSecondary")}</a>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-12 text-primary-foreground/50 text-sm animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <span className="flex items-center gap-1.5"><Lock className="h-4 w-4" /> {t("hero.gdpr")}</span>
            <span className="flex items-center gap-1.5"><FileCheck className="h-4 w-4" /> {t("hero.kvkk")}</span>
            <span className="flex items-center gap-1.5"><Shield className="h-4 w-4" /> {t("hero.nis2")}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
