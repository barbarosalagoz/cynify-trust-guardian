import { Link } from "react-router-dom";
import { ArrowRight, AlertTriangle, Scale, FileX } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout, { SAMPLE_REPORT } from "@/components/site/SiteLayout";
import RedactedLine from "@/components/site/RedactedLine";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import reportMockup from "@/assets/report_preview.png.asset.json";

const icons = [AlertTriangle, Scale, FileX];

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
                <Link to="/ai-governance#pricing">
                  {c.home.ctaPrimary} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-primary-foreground/25 bg-primary-foreground/[0.04] px-6 text-[15px] text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"
                asChild
              >
                <a href={SAMPLE_REPORT} target="_blank" rel="noopener noreferrer">
                  {c.home.ctaSecondary}
                </a>
              </Button>
            </div>
          </div>
          <div className="reveal lg:col-span-5" style={{ animationDelay: "0.12s" }}>
            <RedactedLine lang={lang} />
          </div>
        </div>
      </section>

      {/* Problems */}
      <section className="surface-muted section-padding">
        <div className="container">
          <h2 className="max-w-2xl text-balance font-display text-[1.75rem] font-semibold leading-tight text-foreground md:text-4xl">
            {c.home.problemsTitle}
          </h2>
          <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 md:grid-cols-3">
            {c.home.problems.map((p, i) => {
              const Icon = icons[i];
              return (
                <article key={p.title} className="card-surface flex h-full flex-col p-7 md:p-8">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10">
                    <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-muted-foreground">{p.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-dark section-padding">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-semibold md:text-4xl">{c.home.howTitle}</h2>
              <p className="mt-3 text-primary-foreground/70">{c.home.howSub}</p>
              <ol className="mt-10 space-y-7">
                {c.home.steps.map((s) => (
                  <li key={s.n} className="flex gap-4 border-l border-primary-foreground/15 pl-5 transition-colors hover:border-accent/60">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-display text-xs text-accent">
                      {s.n}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold">{s.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.7] text-primary-foreground/70">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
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

      {/* Founder */}
      <section className="section-padding">
        <div className="container max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{c.home.founderEyebrow}</p>
          <h2 className="mt-4 font-display text-2xl font-semibold text-foreground md:text-3xl">{c.home.founderTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.home.founderBody}</p>
          <Link
            to="/about"
            className="mt-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {c.home.founderLink} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Webinar */}
      <section className="section-dark section-padding">
        <div className="container grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold md:text-3xl">{c.home.webinarTitle}</h2>
            <p className="mt-3 text-primary-foreground/70">{c.home.webinarSub}</p>
          </div>
          <div className="lg:col-span-7">
            <LeadForm interest="webinar" dark submitLabel={c.form.submit} />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default HomePage;