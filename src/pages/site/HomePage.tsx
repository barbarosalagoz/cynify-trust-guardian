import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout, { SAMPLE_REPORT } from "@/components/site/SiteLayout";
import RedactedLine from "@/components/site/RedactedLine";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import reportMockup from "@/assets/report_preview.png.asset.json";

const HomePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.home.title, c.seo.home.desc, lang);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="hero-surface">
        <div className="container grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="reveal lg:col-span-7">
            <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {c.home.heroEyebrow}
            </p>
            <h1 className="mt-6 max-w-[19ch] text-balance font-display text-[2.1rem] font-semibold leading-[1.1] text-primary-foreground sm:text-4xl md:text-5xl lg:text-[3.35rem]">
              {c.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-[58ch] text-base leading-[1.75] text-primary-foreground/75 md:text-lg">
              {c.home.heroSub}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="btn-cyan h-12 w-full rounded-full px-6 text-[15px] font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
                asChild
              >
                <Link to="/ai-governance">
                  {c.home.ctaExplore} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-primary-foreground/25 bg-primary-foreground/[0.04] px-6 text-[15px] text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"
                asChild
              >
                <a href={SAMPLE_REPORT} target="_blank" rel="noopener noreferrer">
                  {c.home.ctaSample}
                </a>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="h-12 w-full rounded-full px-6 text-[15px] text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
                asChild
              >
                <Link to="/signup">{c.home.ctaWorkspace}</Link>
              </Button>
            </div>
          </div>
          <div className="reveal lg:col-span-5" style={{ animationDelay: "0.12s" }}>
            <RedactedLine lang={lang} />
          </div>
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
            {c.home.lifecycle.map((s) => (
              <li key={s.n} className="card-surface flex h-full flex-col p-7 md:p-8">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-display text-xs text-accent">
                  {s.n}
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-dark section-padding">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-semibold md:text-4xl">{c.home.frameworksTitle}</h2>
              <p className="mt-3 text-primary-foreground/70">{c.home.frameworksSub}</p>
              <ul className="mt-10 space-y-7">
                {c.home.frameworks.map((f) => (
                  <li key={f.name} className="border-l border-primary-foreground/15 pl-5 transition-colors hover:border-accent/60">
                    <h3 className="font-display text-base font-semibold">{f.name}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.7] text-primary-foreground/70">{f.body}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-8 max-w-[62ch] text-[13px] leading-relaxed text-primary-foreground/55">{c.home.adjacentNote}</p>
            </div>
            <figure className="lg:col-span-6">
              <div className="rounded-2xl border border-cynify-panel bg-cynify-panel/40 p-2 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.75)] sm:p-3">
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
            </figure>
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
              <Link to="/signup">{c.home.ctaWorkspace}</Link>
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