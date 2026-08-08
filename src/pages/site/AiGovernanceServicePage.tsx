import { Check, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SiteLayout from "@/components/site/SiteLayout";
import { sampleReportPath, sampleReportText } from "@/lib/sampleReport";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

// FAQ index -> related article slug (internal links to the blog).
const FAQ_ARTICLES: Record<number, string> = {
  0: "eu-ai-act-turkish-companies",
  1: "kvkk-ai-every-prompt-data-processing",
};

const AiGovernanceServicePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.ai.title, c.seo.ai.desc, lang);

  return (
    <SiteLayout>
      <section className="hero-surface">
        <div className="reveal container max-w-3xl py-20 md:py-28">
          <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {c.ai.heroEyebrow}
          </p>
          <h1 className="mt-6 text-balance font-display text-[2.1rem] font-semibold leading-[1.12] text-primary-foreground sm:text-4xl md:text-5xl">
            {c.ai.heroTitle}
          </h1>
          <p className="mt-6 max-w-[60ch] text-base leading-[1.75] text-primary-foreground/75 md:text-lg">{c.ai.heroSub}</p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-9 h-12 w-full rounded-full px-6 text-[15px] font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
            asChild
          >
            <a href={sampleReportPath(lang)} download aria-label={sampleReportText(lang).aria}>
              <Download className="mr-2 h-4 w-4" /> {c.ai.download}
            </a>
          </Button>
          <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-accent">{c.ai.sampleLabel}</p>
          <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-primary-foreground/60">{c.ai.sampleNote}</p>
          <div className="mt-8 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.05] p-5">
            <h2 className="font-display text-base font-semibold text-primary-foreground">{c.ai.quickScanTitle}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-primary-foreground/70">{c.ai.quickScanBody}</p>
            <Link
              to="/quick-scan"
              className="mt-3 inline-flex max-w-full items-center rounded-sm text-[14px] font-medium text-accent underline underline-offset-4 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {c.ai.quickScanCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <h2 className="text-balance font-display text-[1.75rem] font-semibold leading-tight text-foreground md:text-4xl">{c.ai.modulesTitle}</h2>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{c.ai.modulesSub}</p>
          <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {c.ai.modules.map((m) => (
              <article key={m.title} className="card-surface flex h-full flex-col p-6">
                <h3 className="font-display text-base font-semibold text-foreground">{m.title}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-muted-foreground">{m.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="surface-muted section-padding scroll-mt-20">
        <div className="container">
          <h2 className="text-balance font-display text-[1.75rem] font-semibold leading-tight text-foreground md:text-4xl">{c.ai.pricingTitle}</h2>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">{c.ai.pricingSub}</p>

          <div className="mt-12 card-surface border-accent/60 p-7 ring-1 ring-accent/20 md:p-8">
            <p className="eyebrow text-accent">{c.ai.workspaceEyebrow}</p>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">{c.ai.workspaceTitle}</h3>
            <p className="mt-2.5 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{c.ai.workspaceSub}</p>
            <p className="mt-6 font-display text-[1.6rem] font-semibold leading-none text-foreground">{c.ai.workspacePrice}</p>
            <p className="mt-2 text-sm text-muted-foreground">{c.ai.workspacePriceNote}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button className="btn-cyan h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring" asChild>
                <Link to="/contact">{c.ai.workspaceCta}</Link>
              </Button>
              <Button variant="outline" className="h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring" asChild>
                <Link to="/signup">{c.nav.createWorkspace}</Link>
              </Button>
            </div>
          </div>

          {/* Expert AI Governance Report — canonical commercial offer */}
          <div className="mt-16 border-t border-border pt-12">
            <div className="card-surface rounded-2xl border-accent/50 p-7 ring-1 ring-accent/15 md:p-8">
              <p className="eyebrow text-accent">{c.offer.eyebrow}</p>
              <h3 className="mt-4 font-display text-xl font-semibold text-foreground md:text-2xl">{c.offer.name}</h3>
              <p className="mt-2.5 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{c.offer.summary}</p>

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

              <h4 className="mt-8 font-display text-base font-semibold text-foreground">{c.offer.includedTitle}</h4>
              <p className="mt-1.5 text-[14px] text-muted-foreground">{c.offer.includedSub}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {c.offer.included.map((f) => (
                  <li key={f} className="flex gap-2.5 rounded-xl border border-border bg-background/60 p-3.5 text-[14px] leading-[1.65] text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-xl border border-border bg-muted/50 p-5">
                <h4 className="font-display text-base font-semibold text-foreground">{c.offer.notIncludedTitle}</h4>
                <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{c.offer.notIncludedIntro}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-[1.65] text-muted-foreground">
                  {c.offer.notIncluded.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{c.offer.evidenceNote}</p>
              </div>

              <Button className="btn-cyan mt-8 h-11 w-full rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring sm:w-auto" asChild>
                <Link to="/expert-report">{c.offer.cta}</Link>
              </Button>
            </div>

            <div className="card-surface mt-6 rounded-2xl p-7 md:p-8">
              <p className="eyebrow text-muted-foreground">{c.offer.extended.eyebrow}</p>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{c.offer.extended.name}</h3>
              <p className="mt-3 font-display text-[1.5rem] font-semibold leading-none text-foreground">{c.offer.extended.price}</p>
              <p className="mt-2 text-[13px] text-muted-foreground">{c.offer.taxNote}</p>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{c.offer.extended.body}</p>
              <Button variant="outline" className="mt-7 h-11 w-full rounded-full px-6 focus-visible:ring-2 focus-visible:ring-ring sm:w-auto" asChild>
                <Link to="/expert-report">{c.offer.extended.cta}</Link>
              </Button>
            </div>
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <p className="eyebrow text-muted-foreground">{c.ai.servicesEyebrow}</p>
            <h3 className="mt-3 font-display text-xl font-semibold text-foreground md:text-2xl">{c.ai.servicesTitle}</h3>
            <p className="mt-2.5 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">{c.ai.servicesSub}</p>
          </div>

          <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2">
            {c.ai.plans.map((p, i) => (
              <article
                key={p.name}
                className="card-surface relative flex h-full flex-col p-7 md:p-8"
              >
                <h3 className="font-display text-lg font-semibold text-foreground">{p.name}</h3>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display text-[2rem] font-semibold leading-none text-foreground">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </p>
                <ul className="mt-7 flex-1 space-y-3 border-t border-border pt-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-[15px] leading-[1.65] text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button className={`mt-8 h-11 w-full rounded-full ${i === 0 ? "btn-cyan" : ""}`} variant={i === 0 ? "default" : "outline"} asChild>
                  <Link to="/contact">{p.cta}</Link>
                </Button>
              </article>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">{c.ai.disclaimer}</p>
        </div>
      </section>

      <section className="section-dark section-padding">
        <div className="container grid gap-10 lg:grid-cols-12">
          <h2 className="text-balance font-display text-[1.75rem] font-semibold leading-tight md:text-4xl lg:col-span-4">{c.ai.faqTitle}</h2>
          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="w-full">
              {c.ai.faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`} className="border-primary-foreground/15">
                  <AccordionTrigger className="py-5 text-left font-display text-base text-primary-foreground transition-colors hover:text-accent hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-[15px] leading-[1.75] text-primary-foreground/70">
                    {f.a}
                    {FAQ_ARTICLES[i] && (
                      <Link
                        to={`/blog/${FAQ_ARTICLES[i]}`}
                        className="mt-3 inline-block rounded-sm font-medium text-accent underline decoration-accent/50 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {lang === "tr" ? "İlgili yazıyı okuyun" : lang === "fr" ? "Lire l'article associé" : "Read the related article"}
                      </Link>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="surface-muted section-padding">
        <div className="container max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{c.offer.cta}</h2>
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
            <LeadForm interest="Expert AI Governance Report" withMessage submitLabel={c.offer.cta} />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default AiGovernanceServicePage;