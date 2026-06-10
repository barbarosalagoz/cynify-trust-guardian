import { Check, Shield, ArrowRight, Lock, Mail, FileCheck, BarChart3, Layers, Zap, Plus, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import logoCynifyHero from "@/assets/logo-cynify-hero.svg";
import iyzicoFooterColored from "@/assets/iyzico-footer-colored.svg";

type Plan = {
  name: { en: string; tr: string };
  price: string;
  priceSub?: string;
  altPrice?: string;
  subtitle: { en: string; tr: string };
  bestFor?: { en: string; tr: string };
  features: { en: string; tr: string }[];
  cta: { en: string; tr: string };
  ctaHref: string;
  highlight?: boolean;
  badge?: { en: string; tr: string };
};

const PLANS: Plan[] = [
  {
    name: { en: "Readiness Check", tr: "Hazırlık Değerlendirmesi" },
    price: "€1,500",
    priceSub: "one-time",
    subtitle: {
      en: "For companies that need a structured first assessment.",
      tr: "Yapılandırılmış bir ilk değerlendirmeye ihtiyaç duyan şirketler için.",
    },
    bestFor: { en: "Best for first-time readiness", tr: "İlk hazırlık için ideal" },
    features: [
      { en: "NIS2 or SOC 2 readiness questionnaire", tr: "NIS2 veya SOC 2 hazırlık anketi" },
      { en: "Gap overview", tr: "Boşluk genel görünümü" },
      { en: "Priority action list", tr: "Öncelikli aksiyon listesi" },
      { en: "Management summary", tr: "Yönetim özeti" },
      { en: "1 advisory session", tr: "1 danışmanlık oturumu" },
      { en: "PDF readiness report", tr: "PDF hazırlık raporu" },
    ],
    cta: { en: "Request Readiness Check", tr: "Hazırlık Değerlendirmesi Talep Et" },
    ctaHref: "/contact",
  },
  {
    name: { en: "Compliance Workspace", tr: "Uyumluluk Çalışma Alanı" },
    price: "€650",
    priceSub: "/ month",
    altPrice: "€6,500 / year",
    subtitle: {
      en: "For teams managing one compliance framework continuously.",
      tr: "Tek bir uyumluluk çerçevesini sürekli yöneten ekipler için.",
    },
    bestFor: { en: "Best for ongoing operational use", tr: "Sürekli operasyonel kullanım için ideal" },
    features: [
      { en: "NIS2 or SOC 2 readiness dashboard", tr: "NIS2 veya SOC 2 hazırlık panosu" },
      { en: "Risk & control tracker", tr: "Risk ve kontrol takipçisi" },
      { en: "Evidence vault", tr: "Kanıt kasası" },
      { en: "Policy / document library", tr: "Politika / belge kitaplığı" },
      { en: "Task and workflow management", tr: "Görev ve iş akışı yönetimi" },
      { en: "Executive reporting", tr: "Yönetici raporlaması" },
      { en: "Up to 5 users", tr: "5 kullanıcıya kadar" },
      { en: "Monthly support session", tr: "Aylık destek oturumu" },
    ],
    cta: { en: "Request Demo", tr: "Demo Talep Et" },
    ctaHref: "/contact",
    highlight: true,
    badge: { en: "Most popular", tr: "En popüler" },
  },
  {
    name: { en: "Multi-Framework Growth", tr: "Çoklu Çerçeve Büyüme" },
    price: "€1,200",
    priceSub: "/ month",
    altPrice: "€12,000 / year",
    subtitle: {
      en: "For organizations managing NIS2 and SOC 2 together.",
      tr: "NIS2 ve SOC 2'yi birlikte yöneten kuruluşlar için.",
    },
    bestFor: { en: "Best for multi-framework teams", tr: "Çoklu çerçeve ekipleri için ideal" },
    features: [
      { en: "Everything in Compliance Workspace", tr: "Uyumluluk Çalışma Alanı'ndaki her şey" },
      { en: "NIS2 + SOC 2 framework support", tr: "NIS2 + SOC 2 çerçeve desteği" },
      { en: "Multi-framework control mapping", tr: "Çoklu çerçeve kontrol eşlemesi" },
      { en: "Shared evidence across frameworks", tr: "Çerçeveler arası paylaşılan kanıt" },
      { en: "Vendor / security questionnaire tracking", tr: "Tedarikçi / güvenlik anketi takibi" },
      { en: "Advanced reporting", tr: "Gelişmiş raporlama" },
      { en: "Up to 15 users", tr: "15 kullanıcıya kadar" },
      { en: "Quarterly readiness review", tr: "Üç aylık hazırlık incelemesi" },
      { en: "Priority support", tr: "Öncelikli destek" },
    ],
    cta: { en: "Talk to Sales", tr: "Satışla Görüşün" },
    ctaHref: "/contact",
  },
  {
    name: { en: "Enterprise / Partner", tr: "Kurumsal / Ortak" },
    price: "Custom",
    priceSub: "tailored to scope",
    subtitle: {
      en: "For multi-entity organizations, consultants, sector-specific deployments, and strategic partners.",
      tr: "Çoklu tüzel kişilikli kuruluşlar, danışmanlar, sektöre özel dağıtımlar ve stratejik ortaklar için.",
    },
    bestFor: { en: "Best for custom deployments", tr: "Özel dağıtımlar için ideal" },
    features: [
      { en: "Custom frameworks", tr: "Özel çerçeveler" },
      { en: "Multi-entity structure", tr: "Çoklu tüzel kişilik yapısı" },
      { en: "Custom NIS2 and SOC 2 mapping", tr: "Özel NIS2 ve SOC 2 eşlemesi" },
      { en: "Advanced reporting", tr: "Gelişmiş raporlama" },
      { en: "Partner workspace", tr: "Ortak çalışma alanı" },
      { en: "Dedicated onboarding", tr: "Özel onboarding" },
      { en: "Custom support package", tr: "Özel destek paketi" },
    ],
    cta: { en: "Contact Us", tr: "Bize Ulaşın" },
    ctaHref: "/contact",
  },
];

const ADDONS: { name: { en: string; tr: string }; price: string; desc: { en: string; tr: string } }[] = [
  {
    name: { en: "SOC 2 Readiness Add-On", tr: "SOC 2 Hazırlık Eklentisi" },
    price: "€350 / month · €3,500 / year",
    desc: {
      en: "For existing NIS2 customers who want to add SOC 2 readiness tracking.",
      tr: "SOC 2 hazırlık takibi eklemek isteyen mevcut NIS2 müşterileri için.",
    },
  },
  {
    name: { en: "Audit Request Pack", tr: "Denetim Talep Paketi" },
    price: "€2,500 one-time",
    desc: {
      en: "For companies preparing evidence and request tracking before an external audit.",
      tr: "Dış denetim öncesi kanıt ve talep takibi hazırlayan şirketler için.",
    },
  },
  {
    name: { en: "Policy Starter Pack", tr: "Politika Başlangıç Paketi" },
    price: "€1,000 one-time",
    desc: {
      en: "For companies that need a structured policy library starter set.",
      tr: "Yapılandırılmış bir politika kitaplığı başlangıç setine ihtiyaç duyan şirketler için.",
    },
  },
];

const VALUE_CARDS: { icon: typeof Shield; title: { en: string; tr: string }; desc: { en: string; tr: string } }[] = [
  {
    icon: Shield,
    title: { en: "NIS2-first, SOC 2-ready", tr: "NIS2 öncelikli, SOC 2 hazır" },
    desc: {
      en: "Support European cybersecurity obligations and enterprise trust requirements from one workspace.",
      tr: "Tek çalışma alanından Avrupa siber güvenlik yükümlülüklerini ve kurumsal güven gereksinimlerini destekleyin.",
    },
  },
  {
    icon: Layers,
    title: { en: "Shared controls and evidence", tr: "Paylaşılan kontroller ve kanıt" },
    desc: {
      en: "Reuse evidence across related requirements instead of duplicating work across spreadsheets and folders.",
      tr: "Tablolar ve klasörler arasında işi tekrarlamak yerine ilgili gereksinimlerde kanıtı yeniden kullanın.",
    },
  },
  {
    icon: FileCheck,
    title: { en: "Audit-ready organization", tr: "Denetime hazır organizasyon" },
    desc: {
      en: "Prepare evidence, policies, owners, and reports before audit pressure starts.",
      tr: "Denetim baskısı başlamadan önce kanıt, politika, sahip ve raporları hazırlayın.",
    },
  },
  {
    icon: BarChart3,
    title: { en: "Executive visibility", tr: "Yönetici görünürlüğü" },
    desc: {
      en: "Give leadership a clear view of readiness, risk, gaps, and progress across frameworks.",
      tr: "Liderliğe çerçeveler genelinde hazırlık, risk, boşluk ve ilerlemeye net bir görünüm sunun.",
    },
  },
];

const PricingPage = () => {
  const { t, lang } = useLanguage();
  useAutoLang();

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
              <span>{t("pricing.heroBadgeText")}</span>
            </div>
            <h1 className="font-display text-[28px] md:text-[40px] font-bold text-primary-foreground leading-[1.15] tracking-tight mb-5">
              {t("pricing.heroH1A")}<br className="hidden md:block" />{" "}
              <span className="text-primary-foreground/90">{t("pricing.heroH1B")}</span>
            </h1>
            <p className="text-[15px] md:text-base text-primary-foreground/60 max-w-xl mx-auto leading-relaxed">
              {t("pricing.heroLead")}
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
              <div key={p.name.en} className={`relative flex ${isFeatured ? "xl:-mt-4" : ""}`}>
                {p.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-foreground px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-md shadow-accent/20">
                      <Star className="h-3 w-3 fill-current" />
                      {p.badge[lang]}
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
                      <h3 className="font-display font-bold text-lg text-foreground mb-1.5 tracking-tight">{p.name[lang]}</h3>
                      <p className="text-[13px] text-muted-foreground leading-relaxed">{p.subtitle[lang]}</p>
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
                        <p className="text-xs text-muted-foreground mt-2">{t("pricing.orPrefix")} {p.altPrice}</p>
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
                        {p.cta[lang]}
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>

                    {/* Features */}
                    <ul className="space-y-3 flex-1">
                      {p.features.map((f) => (
                        <li key={f.en} className="flex items-start gap-2.5 text-[13px] text-foreground/85 leading-snug">
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full shrink-0 ${
                              isFeatured ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                          <span>{f[lang]}</span>
                        </li>
                      ))}
                    </ul>

                    {p.bestFor && (
                      <p className="mt-6 pt-5 border-t border-border/50 text-[11px] uppercase tracking-[0.12em] font-semibold text-muted-foreground">
                        {p.bestFor[lang]}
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
              {t("pricing.disclaimer")}
            </p>
          </div>
        </div>
      </section>

      {/* Add-ons */}
      <section className="bg-muted/40 py-16">
        <div className="container max-w-5xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1.5 text-xs font-semibold mb-3">
              <Plus className="h-3.5 w-3.5" /> {t("pricing.addonsBadge")}
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">{t("pricing.addonsTitle")}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {ADDONS.map((a) => (
              <Card key={a.name.en} className="border-border/50 bg-card">
                <CardContent className="p-6">
                  <h4 className="font-display font-semibold text-foreground mb-1">{a.name[lang]}</h4>
                  <p className="text-sm font-semibold text-primary mb-2">{a.price}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{a.desc[lang]}</p>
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
              {t("pricing.whyTitle")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("pricing.whyDesc")}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_CARDS.map((v) => (
              <Card key={v.title.en} className="border-border/50 bg-card">
                <CardContent className="p-6">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <v.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{v.title[lang]}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc[lang]}</p>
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
            {t("pricing.finalCtaTitle")}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link to="/demo">{t("pricing.finalCtaPrimary")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={lang === "tr" ? "/tr/iletisim" : "/contact"}>{t("pricing.finalCtaSecondary")}</Link>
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
