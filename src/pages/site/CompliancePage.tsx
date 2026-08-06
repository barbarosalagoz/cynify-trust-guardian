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
        <div className="container max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{c.compliance.frameworksTitle}</h2>
          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2">
            {c.compliance.frameworks.map((f) => (
              <article key={f.name} className="card-surface flex h-full flex-col p-7 md:p-8">
                <h3 className="flex gap-2.5 font-display text-lg font-semibold text-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{f.name}</span>
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-muted-foreground">{f.body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl">{c.compliance.adjacentTitle}</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{c.compliance.adjacentBody}</p>
          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            {c.compliance.adjacent.map((a) => (
              <div key={a.name}>
                <dt className="font-display text-base font-semibold text-foreground">{a.name}</dt>
                <dd className="mt-1.5 text-sm leading-[1.7] text-muted-foreground">{a.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="container mt-16 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground">{c.compliance.cta}</h2>
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
            <LeadForm interest="Framework mapping" withMessage submitLabel={c.compliance.cta} />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{c.compliance.note}</p>
        </div>
      </section>
    </SiteLayout>
  );
};

export default CompliancePage;