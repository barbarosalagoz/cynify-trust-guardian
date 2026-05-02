import { Check, Shield, ArrowRight, Lock, Mail, FileCheck, BarChart3, Layers, Zap, Plus, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynifyHero from "@/assets/logo-cynify-hero.svg";
import iyzicoFooterColored from "@/assets/iyzico-footer-colored.svg";

type Plan = {
  name: string;
  price: string;
  priceSub?: string;
  altPrice?: string;
  subtitle: string;
  bestFor?: string;
  features: string[];
  cta: string;
  ctaHref: string;
  highlight?: boolean;
  badge?: string;
};

const PLANS: Plan[] = [
  {
    name: "Readiness Check",
    price: "€1,500",
    priceSub: "one-time",
    subtitle: "For companies that need a structured first assessment.",
    bestFor: "Best for first-time readiness",
    features: [
      "NIS2 or SOC 2 readiness questionnaire",
      "Gap overview",
      "Priority action list",
      "Management summary",
      "1 advisory session",
      "PDF readiness report",
    ],
    cta: "Request Readiness Check",
    ctaHref: "/contact",
  },
  {
    name: "Compliance Workspace",
    price: "€650",
    priceSub: "/ month",
    altPrice: "€6,500 / year",
    subtitle: "For teams managing one compliance framework continuously.",
    bestFor: "Best for ongoing operational use",
    features: [
      "NIS2 or SOC 2 readiness dashboard",
      "Risk & control tracker",
      "Evidence vault",
      "Policy / document library",
      "Task and workflow management",
      "Executive reporting",
      "Up to 5 users",
      "Monthly support session",
    ],
    cta: "Request Demo",
    ctaHref: "/contact",
    highlight: true,
    badge: "Most popular",
  },
  {
    name: "Multi-Framework Growth",
    price: "€1,200",
    priceSub: "/ month",
    altPrice: "€12,000 / year",
    subtitle: "For organizations managing NIS2 and SOC 2 together.",
    bestFor: "Best for multi-framework teams",
    features: [
      "Everything in Compliance Workspace",
      "NIS2 + SOC 2 framework support",
      "Multi-framework control mapping",
      "Shared evidence across frameworks",
      "Vendor / security questionnaire tracking",
      "Advanced reporting",
      "Up to 15 users",
      "Quarterly readiness review",
      "Priority support",
    ],
    cta: "Talk to Sales",
    ctaHref: "/contact",
  },
  {
    name: "Enterprise / Partner",
    price: "Custom",
    priceSub: "tailored to scope",
    subtitle: "For multi-entity organizations, consultants, sector-specific deployments, and strategic partners.",
    bestFor: "Best for custom deployments",
    features: [
      "Custom frameworks",
      "Multi-entity structure",
      "Custom NIS2 and SOC 2 mapping",
      "Advanced reporting",
      "Partner workspace",
      "Dedicated onboarding",
      "Custom support package",
    ],
    cta: "Contact Us",
    ctaHref: "/contact",
  },
];

const ADDONS = [
  { name: "SOC 2 Readiness Add-On", price: "€350 / month · €3,500 / year", desc: "For existing NIS2 customers who want to add SOC 2 readiness tracking." },
  { name: "Audit Request Pack", price: "€2,500 one-time", desc: "For companies preparing evidence and request tracking before an external audit." },
  { name: "Policy Starter Pack", price: "€1,000 one-time", desc: "For companies that need a structured policy library starter set." },
];

const VALUE_CARDS = [
  { icon: Shield, title: "NIS2-first, SOC 2-ready", desc: "Support European cybersecurity obligations and enterprise trust requirements from one workspace." },
  { icon: Layers, title: "Shared controls and evidence", desc: "Reuse evidence across related requirements instead of duplicating work across spreadsheets and folders." },
  { icon: FileCheck, title: "Audit-ready organization", desc: "Prepare evidence, policies, owners, and reports before audit pressure starts." },
  { icon: BarChart3, title: "Executive visibility", desc: "Give leadership a clear view of readiness, risk, gaps, and progress across frameworks." },
];

const PricingPage = () => {
  const { t, lang } = useLanguage();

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
          <div className="max-w-2xl mx-auto text-center pb-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] px-3.5 py-1 text-xs font-medium tracking-wide text-primary-foreground/75 mb-6">
              <Zap className="h-3 w-3" />
              <span>NIS2 &amp; SOC 2 Compliance Automation</span>
            </div>
            <h1 className="font-display text-[28px] md:text-[40px] font-bold text-primary-foreground leading-[1.15] tracking-tight mb-5">
              Start with readiness.<br className="hidden md:block" />{" "}
              <span className="text-primary-foreground/90">Scale into compliance automation.</span>
            </h1>
            <p className="text-[15px] md:text-base text-primary-foreground/60 max-w-xl mx-auto leading-relaxed">
              Cynify gives NIS2- and SOC 2-affected teams a structured way to assess readiness,
              collect evidence, manage actions, and report progress.
            </p>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="container -mt-12 relative z-10 pb-20">
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto items-stretch">
          {PLANS.map((p) => {
            const isFeatured = !!p.highlight;
            return (
              <div key={p.name} className={`relative flex ${isFeatured ? "xl:-mt-4" : ""}`}>
                {p.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-foreground px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-md shadow-accent/20">
                      <Star className="h-3 w-3 fill-current" />
                      {p.badge}
                    </span>
                  </div>
                )}
                <Card
                  className={`bg-card relative flex flex-col w-full rounded-2xl transition-all duration-200 ${
                    isFeatured
                      ? "border-accent/50 ring-1 ring-accent/30 shadow-xl shadow-accent/10"
                      : "border-border/60 shadow-sm hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <CardContent className="p-7 flex flex-col flex-1">
                    {/* Header */}
                    <div className="mb-6 pb-6 border-b border-border/50 min-h-[120px]">
                      <h3 className="font-display font-bold text-lg text-foreground mb-1.5 tracking-tight">{p.name}</h3>
                      <p className="text-[13px] text-muted-foreground leading-relaxed">{p.subtitle}</p>
                    </div>

                    {/* Price */}
                    <div className="mb-6 min-h-[72px]">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-[34px] leading-none font-extrabold text-foreground tracking-tight">
                          {p.price}
                        </span>
                        {p.priceSub && (
                          <span className="text-muted-foreground text-sm font-medium">{p.priceSub}</span>
                        )}
                      </div>
                      {p.altPrice ? (
                        <p className="text-xs text-muted-foreground mt-2">or {p.altPrice}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-2">&nbsp;</p>
                      )}
                    </div>

                    {/* CTA — moved up for visual symmetry on featured */}
                    <Button
                      className={`w-full h-11 rounded-xl text-sm font-semibold mb-6 ${
                        isFeatured
                          ? "bg-accent hover:bg-accent/90 text-accent-foreground shadow-md shadow-accent/20"
                          : "bg-foreground text-background hover:bg-foreground/90"
                      }`}
                      asChild
                    >
                      <Link to={p.ctaHref}>
                        {p.cta}
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>

                    {/* Features */}
                    <ul className="space-y-3 flex-1">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[13px] text-foreground/85 leading-snug">
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full shrink-0 ${
                              isFeatured ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    {p.bestFor && (
                      <p className="mt-6 pt-5 border-t border-border/50 text-[11px] uppercase tracking-[0.12em] font-semibold text-muted-foreground">
                        {p.bestFor}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 max-w-3xl mx-auto">
          <div className="rounded-xl border border-border/50 bg-muted/30 px-5 py-4 flex items-start gap-3">
            <Shield className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Cynify provides compliance automation, readiness support, evidence management, and workflow tooling.
              It does not provide legal advice, official certification, SOC 2 attestation, or guaranteed compliance.
              Formal SOC 2 reports must be issued by an independent qualified auditor.
            </p>
          </div>
        </div>
      </section>

      {/* Add-ons */}
      <section className="bg-muted/40 py-16">
        <div className="container max-w-5xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1.5 text-xs font-semibold mb-3">
              <Plus className="h-3.5 w-3.5" /> Optional Add-Ons
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Extend your workspace</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {ADDONS.map((a) => (
              <Card key={a.name} className="border-border/50 bg-card">
                <CardContent className="p-6">
                  <h4 className="font-display font-semibold text-foreground mb-1">{a.name}</h4>
                  <p className="text-sm font-semibold text-primary mb-2">{a.price}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{a.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Cynify */}
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">
              One evidence workspace. Multiple compliance needs.
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Built for NIS2-first European teams. Ready for SOC 2 trust requirements from enterprise customers.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_CARDS.map((v) => (
              <Card key={v.title} className="border-border/50 bg-card">
                <CardContent className="p-6">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <v.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{v.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-muted/40 py-16">
        <div className="container max-w-2xl text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4">
            Ready to turn NIS2 uncertainty into an operational system?
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link to="/contact">Request Demo</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Start Readiness Check</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Secure Payments Trust */}
      <section className="py-12">
        <div className="container max-w-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-accent" />
            <h3 className="font-display font-semibold text-foreground">{t("pricing.trust.title")}</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">{t("pricing.trust.desc")}</p>
          <div className="flex items-center justify-center mb-6">
            <img
              src={iyzicoFooterColored}
              alt={lang === "tr" ? "iyzico ile güvenli ödeme" : "Secure payments via iyzico"}
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-xs text-muted-foreground">{t("pricing.trust.entity")}</p>
        </div>
      </section>

      {/* Contact */}
      <section className="py-12">
        <div className="container max-w-lg text-center">
          <Mail className="h-6 w-6 text-accent mx-auto mb-3" />
          <h3 className="font-display font-semibold text-foreground mb-2">{t("pricing.help.title")}</h3>
          <p className="text-sm text-muted-foreground mb-4">{t("pricing.help.desc")}</p>
          <a href="mailto:info@cynify.io" className="text-primary hover:underline text-sm font-medium">
            info@cynify.io
          </a>
        </div>
      </section>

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
