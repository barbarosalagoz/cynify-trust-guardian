import { ArrowRight, Lock, FileCheck, Shield, CheckCircle2, Activity, FileBarChart, AlertTriangle, Zap, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynifyHero from "@/assets/logo-cynify-hero.svg";

const HeroSection = () => {
  const { t, lang } = useLanguage();

  return (
    <section className="relative bg-hero-gradient overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-24 left-12 w-72 h-72 rounded-full bg-accent blur-3xl" />
        <div className="absolute bottom-16 right-10 w-96 h-96 rounded-full bg-primary blur-3xl" />
      </div>

      <div className="container relative pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start">
            <img
              src={logoCynifyHero}
              alt="Cynify"
              className="h-[56px] md:h-[68px] w-auto object-contain animate-fade-in"
            />

            <div className="flex flex-wrap items-center gap-2 mt-5 mb-6 animate-fade-in">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-3.5 py-1 text-xs font-medium tracking-wide text-primary-foreground/75">
                <Zap className="h-3 w-3" />
                <span>{t("hero.badge")}</span>
              </span>
              <Link
                to={lang === "tr" ? "/tr/ai-yonetisimi" : "/ai-governance"}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-accent transition-colors hover:bg-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {lang === "tr" ? "Yeni: Yapay zekâ yönetişimi" : "New: AI governance"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold text-primary-foreground leading-[1.05] mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              {t("hero.headline")} <span className="text-accent">{t("hero.headlineAccent")}</span> {t("hero.headlineSuffix")}
            </h1>

            <p className="text-lg md:text-xl text-primary-foreground/75 mb-8 max-w-2xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
              {t("hero.description")}
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-3 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Button variant="hero" size="lg" asChild>
                <Link to={lang === "tr" ? "/tr/demo" : "/demo"}>
                  {t("hero.ctaPrimary")} <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="hero-outline" size="lg" asChild>
                <a href="#solution">{t("hero.ctaSecondary")}</a>
              </Button>
            </div>

            <p className="text-xs md:text-sm text-primary-foreground/55 mt-6 max-w-xl animate-fade-in" style={{ animationDelay: "0.35s" }}>
              {t("hero.trustLine")}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-6 animate-fade-in" style={{ animationDelay: "0.4s" }}>
              {[
                { icon: FileCheck, label: t("hero.kvkk") },
                { icon: Lock, label: t("hero.gdpr") },
                { icon: Shield, label: t("hero.nis2") },
                { icon: Handshake, label: t("hero.dora") },
              ].map((b, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-3 py-1 text-[11px] font-medium text-primary-foreground/75"
                >
                  <b.icon className="h-3.5 w-3.5 text-accent" /> {b.label}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 animate-fade-in" style={{ animationDelay: "0.45s" }}>
            <div className="rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.04] backdrop-blur-sm p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-primary-foreground/45">{t("hero.mockup.title")}</p>
                  <p className="text-xs text-primary-foreground/60 mt-0.5">{t("hero.mockup.sub")}</p>
                </div>
                <span className="flex items-center gap-1.5 text-[10px] text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" /> Live
                </span>
              </div>

              <div className="rounded-xl bg-primary-foreground/[0.06] border border-primary-foreground/10 p-4 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-primary-foreground/70">{t("hero.mockup.readinessScore")}</span>
                  <span className="text-2xl font-bold text-accent">72%</span>
                </div>
                <div className="h-1.5 rounded-full bg-primary-foreground/10 overflow-hidden">
                  <div className="h-full w-[72%] bg-gradient-to-r from-accent to-cynify-teal rounded-full" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { icon: Activity, label: t("hero.mockup.openActions"), val: "14" },
                  { icon: CheckCircle2, label: t("hero.mockup.evidence"), val: "86%" },
                  { icon: AlertTriangle, label: t("hero.mockup.risk"), val: "5" },
                ].map((s, i) => (
                  <div key={i} className="rounded-lg bg-primary-foreground/[0.05] border border-primary-foreground/10 p-2.5">
                    <s.icon className="h-3.5 w-3.5 text-accent mb-1.5" />
                    <p className="text-[10px] text-primary-foreground/55 leading-tight">{s.label}</p>
                    <p className="text-sm font-bold text-primary-foreground mt-0.5">{s.val}</p>
                  </div>
                ))}
              </div>

              <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-accent/15 border border-accent/30 hover:bg-accent/25 transition-colors px-3 py-2.5 text-xs font-medium text-accent">
                <FileBarChart className="h-3.5 w-3.5" />
                {t("hero.mockup.report")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
