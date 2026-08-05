import { Check, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SiteLayout, { SAMPLE_REPORT } from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const AiGovernanceServicePage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.ai.title, c.seo.ai.desc, lang);

  return (
    <SiteLayout>
      <section className="bg-hero-gradient">
        <div className="container max-w-3xl py-20 md:py-24">
          <p className="text-xs uppercase tracking-[0.2em] text-accent">{c.ai.heroEyebrow}</p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-primary-foreground md:text-5xl">
            {c.ai.heroTitle}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-primary-foreground/75 md:text-lg">{c.ai.heroSub}</p>
          <Button size="lg" variant="secondary" className="mt-8" asChild>
            <a href={SAMPLE_REPORT} target="_blank" rel="noopener noreferrer">
              <Download className="mr-2 h-4 w-4" /> {c.ai.download}
            </a>
          </Button>
        </div>
      </section>

      <section id="pricing" className="section-padding scroll-mt-20">
        <div className="container">
          <h2 className="font-display text-3xl font-semibold text-foreground md:text-4xl">{c.ai.pricingTitle}</h2>
          <p className="mt-3 text-muted-foreground">{c.ai.pricingSub}</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {c.ai.plans.map((p, i) => (
              <article
                key={p.name}
                className={`flex flex-col rounded-2xl border p-7 ${i === 0 ? "border-accent/60 bg-card shadow-lg" : "border-border bg-card"}`}
              >
                <h3 className="font-display text-lg font-semibold text-foreground">{p.name}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-semibold text-foreground">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </p>
                <ul className="mt-6 flex-1 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-7" variant={i === 0 ? "default" : "outline"} asChild>
                  <Link to="/contact">{p.cta}</Link>
                </Button>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted-foreground">{c.ai.disclaimer}</p>
        </div>
      </section>

      <section className="section-dark section-padding">
        <div className="container grid gap-10 lg:grid-cols-12">
          <h2 className="font-display text-3xl font-semibold md:text-4xl lg:col-span-4">{c.ai.faqTitle}</h2>
          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="w-full">
              {c.ai.faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`} className="border-primary-foreground/15">
                  <AccordionTrigger className="text-left font-display text-base text-primary-foreground hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-primary-foreground/70">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{c.ai.plans[0].cta}</h2>
          <div className="mt-6">
            <LeadForm interest="AI usage risk audit" withMessage submitLabel={c.ai.plans[0].cta} />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default AiGovernanceServicePage;