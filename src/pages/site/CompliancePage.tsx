import { Check } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const CompliancePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.compliance.title, c.seo.compliance.desc, lang);

  return (
    <SiteLayout>
      <section className="surface-muted border-b border-border py-16 md:py-24">
        <div className="reveal container max-w-3xl">
          <p className="eyebrow text-muted-foreground">{c.compliance.eyebrow}</p>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">{c.compliance.title}</h1>
          <p className="mt-5 text-base leading-[1.75] text-muted-foreground">{c.compliance.sub}</p>
          <p className="mt-4 text-base leading-[1.75] text-muted-foreground">{c.compliance.body}</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
          {c.compliance.plans.map((p) => (
            <article key={p.name} className="card-surface flex h-full flex-col p-7 md:p-8">
              <h2 className="font-display text-lg font-semibold text-foreground">{p.name}</h2>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-display text-[2rem] font-semibold leading-none text-foreground">{p.price}</span>
                <span className="text-sm text-muted-foreground">{p.period}</span>
              </p>
              <ul className="mt-7 space-y-3 border-t border-border pt-6">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-[15px] leading-[1.65] text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="container mt-16 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground">{c.compliance.cta}</h2>
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
            <LeadForm interest="NIS2 / SOC 2 readiness" withMessage submitLabel={c.compliance.cta} />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{c.compliance.note}</p>
        </div>
      </section>
    </SiteLayout>
  );
};

export default CompliancePage;