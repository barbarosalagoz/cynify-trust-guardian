import { Link } from "react-router-dom";
import { Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InvoiceRequestButton } from "@/components/site/InvoiceRequestButton";
import SiteLayout from "@/components/site/SiteLayout";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

/**
 * Article 50 Quick Check — the outside-in entry point to the compliance ladder.
 *
 * The scope statement (§ "What an outside-in scan can and cannot see") is a
 * section of the page rather than fine print on the deliverable, on the same
 * reasoning as /evidence: the limits are part of the argument for the product,
 * not a caveat to it. A scan that is honest about what it cannot reach is more
 * credible than one that implies completeness — and the boundary is also the
 * upsell.
 *
 * The four control codes shown are the engine catalog's OUTSIDE_IN group. They
 * are copied here for display only; the runbook and the scan derive them from
 * the catalog at run time, and a test in the engine repo fails if the two ever
 * diverge.
 */
const QuickCheckPage = () => {
  const { c, lang } = useSiteCopy();
  const q = c.quickCheck;
  useSeo(q.seoTitle, q.seoDesc, lang);

  return (
    <SiteLayout>
      <section className="surface-muted border-b border-border py-16 md:py-24">
        <div className="reveal container max-w-3xl">
          <p className="eyebrow text-muted-foreground">{q.eyebrow}</p>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {q.title}
          </h1>
          <p className="mt-5 text-base leading-[1.75] text-muted-foreground">{q.sub}</p>

          <dl className="mt-9 grid gap-5 sm:grid-cols-2">
            {[
              [q.priceLabel, q.price, q.priceNote],
              [q.turnaroundLabel, q.turnaround, null],
              [q.outputLabel, q.output, null],
              [q.accessLabel, q.access, null],
            ].map(([label, value, note]) => (
              <div key={label as string} className="card-surface p-5">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-2 font-display text-[17px] font-semibold leading-snug text-foreground">{value}</dd>
                {note && <dd className="mt-2 text-[13px] leading-[1.6] text-muted-foreground">{note}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-padding">
        {/* What we check — the OUTSIDE_IN group */}
        <div className="container max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{q.whatTitle}</h2>
          <div className="mt-8 space-y-6">
            {q.what.map((item) => (
              <article key={item.code} className="card-surface p-7">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-display text-lg font-semibold text-foreground">{item.title}</h3>
                  <code className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {item.code}
                  </code>
                </div>
                <p className="mt-3 text-[15px] leading-[1.7] text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-[68ch] border-l-2 border-accent/40 pl-4 text-[14px] leading-[1.7] text-muted-foreground">
            <span className="font-medium text-foreground">{q.methodTitle}. </span>
            {q.methodBody}
          </p>
        </div>

        {/* Scope honesty — on the page, not in the fine print */}
        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{q.scopeTitle}</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{q.scopeIntro}</p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="card-surface p-7">
              <h3 className="flex items-center gap-2.5 font-display text-[17px] font-semibold text-foreground">
                <Eye className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {q.canTitle}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {q.can.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[15px] leading-[1.65] text-foreground">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-surface p-7">
              <h3 className="flex items-center gap-2.5 font-display text-[17px] font-semibold text-foreground">
                <EyeOff className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {q.cannotTitle}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {q.cannot.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[15px] leading-[1.65] text-muted-foreground">
                    <span aria-hidden="true" className="mt-[9px] h-px w-3 shrink-0 bg-border" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{q.scopeClose}</p>
        </div>

        {/* What this is not */}
        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold text-foreground md:text-2xl">
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            {q.honestyTitle}
          </h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{q.honestyBody}</p>
        </div>

        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl">{q.ctaTitle}</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{q.ctaBody}</p>
          {/* Buy now sits beside the contact CTA, not instead of it: the Quick
              Check is bought online, but a buyer who wants to talk first still
              can. Trust line renders under the button (approved placement 1). */}
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
            <InvoiceRequestButton sku="quick-check" />
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link to="/contact">{q.ctaPrimary}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/evidence">{q.ctaSecondary}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default QuickCheckPage;
