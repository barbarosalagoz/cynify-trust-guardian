import { Check } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const CompliancePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.compliance.title, c.seo.compliance.desc, lang);

  return (
    <SiteLayout>
      <section className="border-b border-border bg-muted/40 py-16 md:py-20">
        <div className="container max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{c.compliance.eyebrow}</p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-foreground md:text-4xl">{c.compliance.title}</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.compliance.sub}</p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.compliance.body}</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container grid max-w-4xl gap-6 md:grid-cols-2">
          {c.compliance.plans.map((p) => (
            <article key={p.name} className="flex flex-col rounded-2xl border border-border bg-card p-7">
              <h2 className="font-display text-lg font-semibold text-foreground">{p.name}</h2>
              <p className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-3xl font-semibold text-foreground">{p.price}</span>
                <span className="text-sm text-muted-foreground">{p.period}</span>
              </p>
              <ul className="mt-6 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="container mt-14 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground">{c.compliance.cta}</h2>
          <div className="mt-6">
            <LeadForm interest="NIS2 / SOC 2 readiness" withMessage submitLabel={c.compliance.cta} />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{c.compliance.note}</p>
        </div>
      </section>
    </SiteLayout>
  );
};

export default CompliancePage;