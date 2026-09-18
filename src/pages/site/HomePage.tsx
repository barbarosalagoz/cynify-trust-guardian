import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { DEFAULT_CTA_PRIMARY_TO, HERO_COPY, rememberHeroVariant, resolveHeroVariant } from "@/lib/hero";
import { trackEvent } from "@/lib/cro";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import SampleReportButton from "@/components/site/SampleReportButton";
import RedactedLine from "@/components/site/RedactedLine";
import WebinarHomeSection from "@/components/site/WebinarHomeSection";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import reportMockup from "@/assets/report_preview.png.asset.json";

// 18 September 2026: the startup track is hidden on the homepage and removed
// from the main nav while the site is aligned to EU exporters. Its routes and
// pages are untouched; flip this to bring the card back.
const SHOW_STARTUP_TRACK = false;
const STARTUP_TRACK_TO = "/founder-diagnostic";

const audienceCopy = {
  tr: [
    {
      eyebrow: "Kurumlar",
      title: "Yükümlülüğü kapatın, kanıtını üretin",
      body: "AI okuryazarlığı eğitimiyle başlayın, yıllık Uyum Programı ile sürdürün, denetimle kanıtlayın.",
      items: ["Yarım günlük kurum içi eğitim", "Yılda 2 tazeleme oturumu", "Doğrulama kodlu sertifikalar", "AI Kullanım Risk Denetimi"],
      cta: "Eğitimi inceleyin",
      to: "/egitim",
    },
    {
      eyebrow: "Girişimler",
      title: "Önce darboğaz, sonra iş akışı",
      body: "Kurucu ekipler için teşhis, tek iş akışını uçtan uca kurma ve uygulamalı ekip atölyesi.",
      items: ["Founder Diagnostic — ₺12.900", "Workflow Sprint — ₺29.900", "AI Enablement — ₺39.900'dan", "Founder Pack — ₺39.900"],
      cta: "Girişim programlarını görün",
      to: "/founder-diagnostic",
    },
  ],
  en: [
    {
      eyebrow: "Organisations",
      title: "Close the obligation, produce the evidence",
      body: "Start with AI literacy training, sustain it with the annual Compliance Programme, evidence it with the audit.",
      items: ["Half-day in-house training", "Two refresher sessions a year", "Verifiable certificates", "AI Usage Risk Audit"],
      cta: "See the training",
      to: "/egitim",
    },
    {
      eyebrow: "Startups",
      title: "The bottleneck first, then the workflow",
      body: "For founding teams: a structured diagnostic, one workflow built end to end and a hands-on team workshop.",
      items: ["Founder Diagnostic — ₺12,900", "Workflow Sprint — ₺29,900", "AI Enablement — from ₺39,900", "Founder Pack — ₺39,900"],
      cta: "See the startup track",
      to: "/founder-diagnostic",
    },
  ],
} as const;

const HomePage = () => {
  const { c, lang } = useSiteCopy();
  const { search } = useLocation();
  // Phase 3 hero variants: ?hero=N for review, VITE_HERO_VARIANT as a global
  // override, otherwise the locale default (TR 2, EN 2). Remembered per
  // session so the mini test can record which hero the visitor saw
  // (mini_test_started, src/lib/cro.ts).
  const heroVariant = resolveHeroVariant(search, import.meta.env.VITE_HERO_VARIANT, lang);
  const hero = HERO_COPY[heroVariant][lang];
  useEffect(() => rememberHeroVariant(heroVariant), [heroVariant]);
  useSeo(c.seo.home.title, c.seo.home.desc, lang);
  const pills = c.home.frameworks.map((f) => f.name).slice(0, 4);
  const pipeline = c.home.lifecycle.slice(0, 6);
  const audiences = audienceCopy[lang === "en" ? "en" : "tr"].filter(
    (a) => SHOW_STARTUP_TRACK || a.to !== STARTUP_TRACK_TO,
  );

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="hero-surface relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(to right, hsl(var(--primary-foreground)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary-foreground)) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse at 25% 15%, black, transparent 72%)",
              WebkitMaskImage: "radial-gradient(ellipse at 25% 15%, black, transparent 72%)",
            }}
          />
          <div className="absolute -top-28 left-[-6rem] h-80 w-80 rounded-full bg-cynify-teal/15 blur-3xl" />
          <div className="absolute bottom-[-8rem] right-[-6rem] h-96 w-96 rounded-full bg-cynify-sky/25 blur-3xl" />
        </div>
        <div className="container grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="reveal relative lg:col-span-7" data-hero-variant={heroVariant} data-testid="hero">
            <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {hero.label ?? c.home.heroEyebrow}
            </p>
            <h1 className="mt-6 max-w-[19ch] text-balance font-display text-[2.1rem] font-semibold leading-[1.1] text-primary-foreground sm:text-4xl md:text-5xl lg:text-[3.35rem]">
              {hero.headline}
            </h1>
            <p className="mt-6 max-w-[58ch] text-base leading-[1.75] text-primary-foreground/75 md:text-lg">
              {hero.subline}
            </p>
            {hero.proof && (
              <p
                className="mt-4 font-mono text-[12px] uppercase tracking-[0.12em] text-primary-foreground/60"
                data-testid="hero-proof"
              >
                {hero.proof}
              </p>
            )}
            <ul className="mt-7 flex flex-wrap gap-2">
              {pills.map((p) => (
                <li
                  key={p}
                  className="rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-3 py-1 text-[11px] font-medium text-primary-foreground/70"
                >
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="btn-cyan h-12 w-full rounded-full px-6 text-[15px] font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
                asChild
              >
                <Link
                  to={hero.ctaPrimaryTo ?? DEFAULT_CTA_PRIMARY_TO}
                  data-testid="hero-cta-primary"
                  onClick={() => trackEvent("hero_cta_click", { hero_variant: heroVariant, lang })}
                >
                  {hero.ctaPrimary} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <SampleReportButton onDark className="w-full sm:w-auto" />
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                variant="ghost"
                className="h-12 w-full rounded-full px-6 text-[15px] text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
                asChild
              >
                <Link to="/pricing">{c.nav.pricing}</Link>
              </Button>
            </div>
          </div>
          <div className="reveal relative lg:col-span-5" style={{ animationDelay: "0.12s" }}>
            <RedactedLine lang={lang} />
            <div className="mt-5 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.05] p-4 backdrop-blur-[2px] sm:p-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-primary-foreground/50">
                {c.home.lifecycleTitle}
              </p>
              <ol className="mt-3 space-y-2">
                {pipeline.map((s, i) => (
                  <li key={s.n} className="flex items-center gap-3">
                    <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-display text-[10px] text-accent">
                      {s.n}
                      {i < pipeline.length - 1 && (
                        <span className="absolute top-full left-1/2 h-2 w-px -translate-x-1/2 bg-primary-foreground/15" aria-hidden="true" />
                      )}
                    </span>
                    <span className="truncate text-[13px] font-medium text-primary-foreground/80">{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Audience split. The training block lives here, below the fold; it was
          in the hero until 18 September 2026. */}
      <section className="section-padding" data-testid="audience-section">
        <div className={`container grid gap-6 ${audiences.length > 1 ? "md:grid-cols-2" : "max-w-3xl"}`}>
          {audiences.map((a) => (
            <article key={a.title} className="card-surface flex h-full flex-col rounded-2xl p-7 md:p-8">
              <p className="eyebrow text-accent">{a.eyebrow}</p>
              <h2 className="mt-4 font-display text-xl font-semibold text-foreground md:text-2xl">{a.title}</h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-muted-foreground">{a.body}</p>
              {a.to === "/egitim" && (
                <p className="mt-3 text-[14px] leading-[1.7] text-muted-foreground" data-testid="training-teaser">
                  {c.home.trainingTeaser}
                </p>
              )}
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-border pt-5">
                {a.items.map((i) => (
                  <li key={i} className="flex gap-2.5 text-[14px] leading-[1.6] text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <Button className="btn-cyan mt-7 h-11 w-full rounded-full sm:w-auto sm:self-start sm:px-6" asChild>
                <Link to={a.to}>
                  {a.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </section>



      {/* Governance lifecycle */}
      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="max-w-2xl text-balance font-display text-[1.75rem] font-semibold leading-tight text-foreground md:text-4xl">
            {c.home.lifecycleTitle}
          </h2>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{c.home.lifecycleSub}</p>
          <ol className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.home.lifecycle.map((s, i) => (
              <li
                key={s.n}
                className="card-surface relative flex h-full flex-col rounded-2xl border-border/80 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_60px_-36px_hsl(var(--cynify-navy)/0.5)] md:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 font-display text-xs text-accent">
                    {s.n}
                  </span>
                  {i < c.home.lifecycle.length - 1 && (
                    <span className="hidden h-px flex-1 bg-gradient-to-r from-accent/30 to-transparent lg:block" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WebinarHomeSection />

      <section className="section-dark section-padding">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-semibold md:text-4xl">{c.home.frameworksTitle}</h2>
              {/* frameworks */}
              <p className="mt-3 text-primary-foreground/70">{c.home.frameworksSub}</p>
              <ul className="mt-10 space-y-7">
                {c.home.frameworks.map((f) => (
                  <li key={f.name} className="border-l border-primary-foreground/15 pl-5 transition-colors hover:border-accent/60">
                    <h3 className="font-display text-base font-semibold">{f.name}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.7] text-primary-foreground/70">{f.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <figure className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                {c.home.sampleLabel}
              </p>
              <div className="mt-3 rounded-2xl border border-cynify-panel bg-cynify-panel/40 p-2 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.75)] sm:p-3">
                <img
                  src={reportMockup.url}
                  alt={c.home.reportAlt}
                  width={1920}
                  height={975}
                  loading="lazy"
                  className="block h-auto w-full rounded-xl border border-cynify-panel"
                />
              </div>
              <figcaption className="mt-3 text-xs text-primary-foreground/55">{c.home.reportCaption}</figcaption>
              <p className="mt-3 max-w-[62ch] text-[12px] leading-relaxed text-primary-foreground/50">
                {c.home.sampleNote}
              </p>
              <SampleReportButton onDark className="mt-4 h-11 text-[14px]" />
            </figure>
          </div>
        </div>
      </section>

      {/* Commercial offer */}
      <section className="surface-muted section-padding">
        <div className="container">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="card-surface rounded-2xl border-accent/50 p-7 ring-1 ring-accent/15 md:p-8 lg:col-span-7">
              <p className="eyebrow text-accent">{c.offer.eyebrow}</p>
              <h2 className="mt-4 font-display text-xl font-semibold text-foreground md:text-2xl">{c.offer.name}</h2>
              <p className="mt-2.5 max-w-[62ch] text-[15px] leading-[1.7] text-muted-foreground">{c.offer.summary}</p>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-accent">{c.offer.earlyLabel}</span>
                <span className="font-display text-[2rem] font-semibold leading-none text-foreground">{c.offer.earlyPrice}</span>
                <span className="text-sm text-muted-foreground">
                  <span className="sr-only">{c.offer.standardLabel}: </span>
                  <span className="line-through">{c.offer.standardPrice}</span>
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {c.offer.standardNote} — {c.offer.taxNote}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {c.offer.scopeChips.map((s) => (
                  <li key={s} className="rounded-full border border-border bg-background px-3 py-1 text-[12px] font-medium text-muted-foreground">
                    {s}
                  </li>
                ))}
              </ul>

              <p className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium text-foreground">
                <Check className="h-4 w-4 text-accent" aria-hidden="true" /> {c.offer.humanReviewed}
              </p>

              <Button className="btn-cyan mt-7 h-11 w-full rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring sm:w-auto" asChild>
                <Link to="/expert-report">{c.offer.cta}</Link>
              </Button>
            </div>

            <div className="card-surface rounded-2xl p-7 md:p-8 lg:col-span-5">
              <p className="eyebrow text-muted-foreground">{c.offer.extended.eyebrow}</p>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{c.offer.extended.name}</h3>
              <p className="mt-3 font-display text-[1.5rem] font-semibold leading-none text-foreground">{c.offer.extended.price}</p>
              <p className="mt-2 text-[13px] text-muted-foreground">{c.offer.taxNote}</p>
              <p className="mt-4 text-[15px] leading-[1.7] text-muted-foreground">{c.offer.extended.body}</p>
              <Button variant="outline" className="mt-7 h-11 w-full rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring sm:w-auto" asChild>
                <Link to="/expert-report">{c.offer.extended.cta}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section-padding">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{c.home.closingTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.home.closingBody}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className="btn-cyan h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring" asChild>
              <Link to="/mini-test">{c.home.ctaMiniTest}</Link>
            </Button>
            <Button variant="outline" className="h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring" asChild>
              <Link to="/ai-governance">{c.home.ctaExplore}</Link>
            </Button>
          </div>
          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">{c.home.disclaimer}</p>
        </div>
      </section>
    </SiteLayout>
  );
};

export default HomePage;