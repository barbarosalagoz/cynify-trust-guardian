import { Check, Shield, ArrowRight, Zap, HeadphonesIcon, Mail, Lock, FileCheck, RefreshCw, Settings, BarChart3, Users, BookOpen, Crown, CreditCard, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynifyHero from "@/assets/logo-cynify-hero.svg";
import iyzicoFooterColored from "@/assets/iyzico-footer-colored.svg";

const PricingPage = () => {
  const { t, lang } = useLanguage();

  const standardFeatures = [
    t("pricing.standard.f1"),
    t("pricing.standard.f2"),
    t("pricing.standard.f3"),
    t("pricing.standard.f4"),
    t("pricing.standard.f5"),
    t("pricing.standard.f6"),
  ];

  const premiumFeatures = [
    t("pricing.premium.f1"),
    t("pricing.premium.f2"),
    t("pricing.premium.f3"),
    t("pricing.premium.f4"),
    t("pricing.premium.f5"),
    t("pricing.premium.f6"),
    t("pricing.premium.f7"),
  ];

  const nis2Points = [
    { icon: Shield, text: t("pricing.nis2.p1") },
    { icon: FileCheck, text: t("pricing.nis2.p2") },
    { icon: BarChart3, text: t("pricing.nis2.p3") },
    { icon: RefreshCw, text: t("pricing.nis2.p4") },
    { icon: Users, text: t("pricing.nis2.p5") },
    { icon: BookOpen, text: t("pricing.nis2.p6") },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative bg-hero-gradient overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-16 right-10 w-56 h-56 rounded-full bg-primary blur-3xl" />
        </div>
        <div className="container relative py-10">
          <div className="flex items-center justify-between mb-16">
            <Link to="/">
              <img src={logoCynifyHero} alt="Cynify" className="h-10 w-auto object-contain" />
            </Link>
            <Link to="/" className="text-primary-foreground/60 hover:text-primary-foreground text-sm transition-colors">
              {t("pricing.backHome")}
            </Link>
          </div>
          <div className="max-w-3xl mx-auto text-center pb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-4 py-1.5 text-sm text-primary-foreground/75 mb-6">
              <Zap className="h-3.5 w-3.5" />
              <span>{t("pricing.heroBadge")}</span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-extrabold text-primary-foreground leading-tight mb-5">
              {t("pricing.heroTitle")}
            </h1>
            <p className="text-lg text-primary-foreground/65 max-w-2xl mx-auto leading-relaxed">
              {t("pricing.heroDesc")}
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="container -mt-10 relative z-10 pb-20">
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Card A — Standard Trial */}
          <Card className="border-border/60 shadow-lg bg-card relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Settings className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-foreground">{t("pricing.standard.title")}</h3>
                  <p className="text-xs text-muted-foreground">{t("pricing.standard.label")}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                  <Calendar className="h-3 w-3" />
                  {t("pricing.standard.trialBadge")}
                </div>
              </div>

              <div className="space-y-2 mb-5">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-foreground">€6,500</span>
                  <span className="text-muted-foreground text-sm">{t("pricing.standard.once")}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold text-foreground">+ €150</span>
                  <span className="text-muted-foreground text-sm">{t("pricing.standard.perMonth")}</span>
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 border border-border/40 p-3 mb-5">
                <div className="flex items-start gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t("pricing.standard.trialNote")}
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                {t("pricing.standard.desc")}
              </p>

              <ul className="space-y-3 mb-6">
                {standardFeatures.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Button className="w-full" size="lg" asChild>
                <Link to="/signup?plan=standard">
                  {t("pricing.standard.cta")} <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Card B — Premium NIS2-Aligned */}
          <Card className="border-accent/40 shadow-lg bg-card relative overflow-hidden ring-1 ring-accent/20">
            <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 text-accent px-3 py-1 text-[11px] font-semibold">
                <Crown className="h-3 w-3" />
                {t("pricing.premium.badge")}
              </span>
            </div>
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-foreground">{t("pricing.premium.title")}</h3>
                  <p className="text-xs text-muted-foreground">{t("pricing.premium.label")}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 text-accent px-3 py-1 text-xs font-semibold">
                  <Shield className="h-3 w-3" />
                  {t("pricing.premium.noTrialBadge")}
                </div>
              </div>

              <div className="space-y-2 mb-5">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-foreground">€8,000</span>
                  <span className="text-muted-foreground text-sm">{t("pricing.premium.once")}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold text-foreground">+ €250</span>
                  <span className="text-muted-foreground text-sm">{t("pricing.premium.perMonth")}</span>
                </div>
              </div>

              <div className="rounded-lg bg-accent/5 border border-accent/20 p-3 mb-5">
                <div className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <p className="text-xs text-accent leading-relaxed font-medium">
                    {t("pricing.premium.karakodNote")}
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                {t("pricing.premium.desc")}
              </p>

              <ul className="space-y-3 mb-6">
                {premiumFeatures.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" size="lg" asChild>
                <Link to="/signup?plan=premium">
                  {t("pricing.premium.cta")} <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Comparison summary */}
        <div className="max-w-5xl mx-auto mt-10">
          <Card className="border-border/60 shadow-md bg-card">
            <CardContent className="p-8">
              <h3 className="font-display font-bold text-lg text-foreground mb-5">{t("pricing.compare.title")}</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Settings className="h-4 w-4 text-primary" />
                    <span className="font-semibold text-sm text-foreground">{t("pricing.standard.title")}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.setupFee")}</span>
                    <span className="text-sm font-semibold text-foreground">€6,500</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.monthly")}</span>
                    <span className="text-sm font-semibold text-foreground">€150</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.trial")}</span>
                    <span className="text-sm font-semibold text-primary">{t("pricing.compare.7days")}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-accent" />
                    <span className="font-semibold text-sm text-foreground">{t("pricing.premium.title")}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.setupFee")}</span>
                    <span className="text-sm font-semibold text-foreground">€8,000</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.monthly")}</span>
                    <span className="text-sm font-semibold text-foreground">€250</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-muted-foreground">{t("pricing.compare.legalSupport")}</span>
                    <span className="text-sm font-semibold text-accent">{t("pricing.compare.karakodIncluded")}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Why This Structure */}
      <section className="bg-muted/40 py-20">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-4">
            {t("pricing.why.title")}
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-xl mx-auto leading-relaxed">
            {t("pricing.why.subtitle")}
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border/50 bg-card">
              <CardContent className="p-6">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <Settings className="h-4 w-4 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t("pricing.why.standardTitle")}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t("pricing.why.standardDesc")}</p>
              </CardContent>
            </Card>
            <Card className="border-border/50 bg-card">
              <CardContent className="p-6">
                <div className="h-9 w-9 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                  <Shield className="h-4 w-4 text-accent" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t("pricing.why.premiumTitle")}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t("pricing.why.premiumDesc")}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* NIS2 Rationale */}
      <section className="py-20">
        <div className="container max-w-3xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 text-primary px-4 py-1.5 text-xs font-semibold mb-4">
              <Shield className="h-3.5 w-3.5" /> NIS2
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">
              {t("pricing.nis2.title")}
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              {t("pricing.nis2.subtitle")}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {nis2Points.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-muted/40 border border-border/40">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <p className="text-sm text-foreground leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Secure Payments Trust */}
      <section className="bg-muted/40 py-16">
        <div className="container max-w-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-accent" />
            <h3 className="font-display font-semibold text-foreground">{t("pricing.trust.title")}</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            {t("pricing.trust.desc")}
          </p>
          <div className="flex items-center justify-center mb-6">
            <img
              src={iyzicoFooterColored}
              alt={lang === "tr" ? "iyzico ile güvenli ödeme" : "Secure payments via iyzico"}
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {t("pricing.trust.entity")}
          </p>
        </div>
      </section>

      {/* Contact Help */}
      <section className="py-16">
        <div className="container max-w-lg text-center">
          <Mail className="h-6 w-6 text-accent mx-auto mb-3" />
          <h3 className="font-display font-semibold text-foreground mb-2">{t("pricing.help.title")}</h3>
          <p className="text-sm text-muted-foreground mb-4">{t("pricing.help.desc")}</p>
          <a href="mailto:info@cynify.io" className="text-primary hover:underline text-sm font-medium">
            info@cynify.io
          </a>
        </div>
      </section>

      {/* Minimal footer */}
      <footer className="border-t py-6">
        <div className="container flex items-center justify-between text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Cynify</span>
          <div className="flex items-center gap-4">
            <Link to={lang === "tr" ? "/tr/gizlilik-politikasi" : "/privacy-policy"} className="hover:text-foreground transition-colors">
              {t("footer.privacyPolicy")}
            </Link>
            <Link to={lang === "tr" ? "/tr/mesafeli-satis-sozlesmesi" : "/distance-sales-agreement"} className="hover:text-foreground transition-colors">
              {t("footer.distanceSales")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PricingPage;
