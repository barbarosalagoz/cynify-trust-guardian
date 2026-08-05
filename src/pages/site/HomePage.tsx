import { Link } from "react-router-dom";
import { ArrowRight, AlertTriangle, Scale, FileX } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout, { SAMPLE_REPORT } from "@/components/site/SiteLayout";
import RedactedLine from "@/components/site/RedactedLine";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import reportMockup from "@/assets/report-gauge-mockup.jpg";

const icons = [AlertTriangle, Scale, FileX];

const HomePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.home.title, c.seo.home.desc, lang);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="bg-hero-gradient">
        <div className="container grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">{c.home.heroEyebrow}</p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-primary-foreground md:text-5xl lg:text-[3.4rem]">
              {c.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-primary-foreground/75 md:text-lg">
              {c.home.heroSub}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/ai-governance#pricing">
                  {c.home.ctaPrimary} <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild>
                <a href={SAMPLE_REPORT} target="_blank" rel="noopener noreferrer">
                  {c.home.ctaSecondary}
                </a>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <RedactedLine lang={lang} />
          </div>
        </div>
      </section>

      {/* Problems */}
      <section className="section-padding">
        <div className="container">
          <h2 className="max-w-2xl font-display text-3xl font-semibold text-foreground md:text-4xl">{c.home.problemsTitle}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {c.home.problems.map((p, i) => {
              const Icon = icons[i];
              return (
                <article key={p.title} className="rounded-2xl border border-border bg-card p-6">
                  <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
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
              <ol className="mt-8 space-y-6">
                {c.home.steps.map((s) => (
                  <li key={s.n} className="flex gap-4 border-l border-primary-foreground/15 pl-5">
                    <span className="font-display text-sm text-accent">{s.n}</span>
                    <div>
                      <h3 className="font-display text-base font-semibold">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-primary-foreground/70">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="lg:col-span-6">
              <img
                src={reportMockup}
                alt={c.home.reportCaption}
                width={1024}
                height={768}
                loading="lazy"
                className="w-full rounded-2xl border border-primary-foreground/10"
              />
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