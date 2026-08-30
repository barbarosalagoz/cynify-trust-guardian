import { ArrowRight, Check, ClipboardCheck, FileText, Layers, ShieldAlert, Target, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { Button } from "@/components/ui/button";
import SampleReportButton from "@/components/site/SampleReportButton";
import { sampleReportText } from "@/lib/sampleReport";
import SampleIntegrity from "@/components/site/SampleIntegrity";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const FRAMEWORKS = ["EU AI Act", "KVKK", "GDPR", "NIST AI RMF"];

const DELIVERABLE_ICONS = [ClipboardCheck, Target, Layers, ArrowRight, FileText];

/** Decorative navy backdrop — hairline grid plus restrained glow. */
const Backdrop = () => (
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
    <div className="absolute -top-28 left-[-6rem] h-72 w-72 rounded-full bg-cynify-teal/15 blur-3xl" />
    <div className="absolute bottom-[-8rem] right-[-6rem] h-80 w-80 rounded-full bg-cynify-sky/20 blur-3xl" />
  </div>
);

const ExpertReportPage = () => {
  const { c, lang } = useSiteCopy();
  const e = c.expertReport;
  useSeo(e.seoTitle, e.seoDesc, lang);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <Backdrop />
        <div className="container relative py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-cynify-sky">{e.eyebrow}</p>
            <h1 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              {e.title}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-primary-foreground/75 sm:text-base">
              {e.intro}
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-4">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-cynify-sky" aria-hidden="true" />
              <p className="text-[14px] leading-relaxed text-primary-foreground/80">{e.humanNotice}</p>
            </div>

            <div className="mt-6">
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-primary-foreground/55">
                {e.frameworksLabel}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {FRAMEWORKS.map((f) => (
                  <li
                    key={f}
                    className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-[12px] font-medium text-primary-foreground/85"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <a
                href="#expert-report-form"
                className="inline-flex h-11 items-center justify-center rounded-full bg-cynify-sky px-6 text-[14px] font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cynify-sky focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {e.submitLabel}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="bg-background py-16 sm:py-20">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">{e.deliverablesTitle}</h2>
          <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">{e.deliverablesSub}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {e.deliverables.map((d, i) => {
              const Icon = DELIVERABLE_ICONS[i % DELIVERABLE_ICONS.length];
              return (
                <li
                  key={d.title}
                  className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
                >
                  <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{d.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{d.desc}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[62ch] text-[14px] leading-relaxed text-muted-foreground">
              {sampleReportText(lang).note}
            </p>
            <div className="shrink-0">
              <SampleReportButton className="h-11 w-full sm:w-auto" />
              {/* Published so a reader can verify the file they downloaded is
                  the file we published -- the report's internal integrity
                  hashes made externally checkable. */}
              <SampleIntegrity className="mt-3" />
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-muted/50 py-16 sm:py-20">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">{e.processTitle}</h2>
          <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">{e.processSub}</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {e.process.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-border bg-card p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-[13px] font-semibold text-accent">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safety notice + form */}
      <section id="expert-report-form" className="bg-background py-16 sm:py-20">
        <div className="container grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
          <div>
            <div className="mb-8 rounded-2xl border border-accent/50 bg-card p-6 ring-1 ring-accent/15 sm:p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-accent">{c.offer.eyebrow}</p>
              <h2 className="mt-3 font-display text-xl font-semibold text-foreground">{c.offer.name}</h2>
              <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-accent">{c.offer.earlyLabel}</span>
                <span className="font-display text-[1.9rem] font-semibold leading-none text-foreground">{c.offer.earlyPrice}</span>
                <span className="text-sm text-muted-foreground">
                  <span className="sr-only">{c.offer.standardLabel}: </span>
                  <span className="line-through">{c.offer.standardPrice}</span>
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {c.offer.standardNote} — {c.offer.taxNote}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {c.offer.scopeChips.map((s) => (
                  <li key={s} className="rounded-full border border-border bg-muted/50 px-3 py-1 text-[12px] font-medium text-muted-foreground">
                    {s}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 font-display text-base font-semibold text-foreground">{c.offer.includedTitle}</h3>
              <ul className="mt-3 space-y-2">
                {c.offer.included.map((f) => (
                  <li key={f} className="flex gap-2.5 text-[14px] leading-[1.65] text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 space-y-1.5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted-foreground">
                {c.offer.transparency.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="mb-8 rounded-2xl border border-border bg-muted/40 p-6 sm:p-7">
              <h3 className="font-display text-base font-semibold text-foreground">{c.offer.extended.name}</h3>
              <p className="mt-2 font-display text-[1.35rem] font-semibold leading-none text-foreground">{c.offer.extended.price}</p>
              <p className="mt-2 text-[13px] text-muted-foreground">{c.offer.taxNote}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{c.offer.extended.body}</p>
              <Link
                to="/expert-report"
                className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-[14px] font-medium text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {c.offer.extended.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">{e.formTitle}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{e.formSub}</p>

            <div className="mt-6 rounded-2xl border border-border bg-muted/60 p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-semibold text-foreground">{e.safetyTitle}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{e.safety}</p>
                  <p className="mt-3 text-[14px] font-medium text-foreground">{e.formWarning}</p>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{c.offer.evidenceNote}</p>
                </div>
              </div>
            </div>

            <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">{e.disclaimer}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <LeadForm
              interest="expert_report"
              withMessage
              serviceInterest="expert_report_request"
              subject={e.subject}
              submitLabel={e.submitLabel}
            />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default ExpertReportPage;
