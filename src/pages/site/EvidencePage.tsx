import { Link } from "react-router-dom";
import { AlertTriangle, FileCheck, Quote, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

/**
 * The evidence page.
 *
 * Site audit finding E-2: the "evidence" positioning was asserted in copy but
 * never shown. Every artefact rendered here is real — the decision-log
 * template's actual spine, a regulatory mapping table in its genuine three-state
 * form, and the verbatim citation basis note the report engine prints. Nothing
 * on this page is mocked up, which is the whole point of it.
 *
 * Structure and content only. Visual refinement is deliberately left for the
 * Lovable editor.
 */

/** Rows whose value is the "no article established" state get the muted,
 *  bracketed treatment rather than being dressed up as a citation. */
const REQUIRES_REVIEW_VALUES = ["Requires legal review", "Hukuki inceleme gerektirir"];

const MappingCell = ({ value }: { value: string }) => {
  const unresolved = REQUIRES_REVIEW_VALUES.includes(value);
  return (
    <td
      className={
        unresolved
          ? "border-t border-border px-4 py-3 align-top text-[13px] italic text-muted-foreground"
          : "border-t border-border px-4 py-3 align-top text-[13px] text-foreground"
      }
    >
      {unresolved ? `— ${value} —` : value}
    </td>
  );
};

const EvidencePage = () => {
  const { c, lang } = useSiteCopy();
  const e = c.evidence;
  useSeo(e.seoTitle, e.seoDesc, lang);

  return (
    <SiteLayout>
      <section className="surface-muted border-b border-border py-16 md:py-24">
        <div className="reveal container max-w-3xl">
          <p className="eyebrow text-muted-foreground">{e.eyebrow}</p>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {e.title}
          </h1>
          <p className="mt-5 text-base leading-[1.75] text-muted-foreground">{e.sub}</p>
          <p className="mt-4 text-base leading-[1.75] text-muted-foreground">{e.intro}</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{e.principlesTitle}</h2>
          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {e.principles.map((p) => (
              <article key={p.title} className="card-surface flex h-full flex-col p-7">
                <ShieldCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-display text-[17px] font-semibold leading-snug text-foreground">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-muted-foreground">{p.body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{e.artefactsTitle}</h2>

          {/* Artefact 1 — the decision file */}
          <article className="mt-8">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground">
              <FileCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {e.artefact1Label}
            </h3>
            <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{e.artefact1Body}</p>
            <ul className="card-surface mt-5 space-y-2.5 p-6">
              {e.artefact1Items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-[1.65] text-foreground">
                  <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-[68ch] border-l-2 border-accent/40 pl-4 text-[14px] leading-[1.7] text-muted-foreground">
              {e.artefact1Note}
            </p>
          </article>

          {/* Artefact 2 — the regulatory mapping row */}
          <article className="mt-14">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground">
              <AlertTriangle className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {e.artefact2Label}
            </h3>
            <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{e.artefact2Body}</p>
            <div className="card-surface mt-5 overflow-x-auto p-1">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr>
                    {e.artefact2Head.map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {e.artefact2Rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) =>
                        i === 0 ? (
                          <th
                            key={cell}
                            scope="row"
                            className="border-t border-border px-4 py-3 align-top text-[13px] font-medium text-foreground"
                          >
                            {cell}
                          </th>
                        ) : (
                          <MappingCell key={cell} value={cell} />
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-[68ch] border-l-2 border-accent/40 pl-4 text-[14px] leading-[1.7] text-muted-foreground">
              {e.artefact2Note}
            </p>
          </article>

          {/* Artefact 3 — the citation basis note */}
          <article className="mt-14">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground">
              <Quote className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {e.artefact3Label}
            </h3>
            <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{e.artefact3Body}</p>
            <blockquote className="card-surface mt-5 border-l-2 border-accent p-6 text-[14px] leading-[1.75] text-foreground">
              {e.artefact3Quote}
            </blockquote>
            <p className="mt-4 max-w-[68ch] border-l-2 border-accent/40 pl-4 text-[14px] leading-[1.7] text-muted-foreground">
              {e.artefact3Note}
            </p>
          </article>
        </div>

        {/* What this page does not claim — kept prominent rather than in a footer. */}
        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl">{e.honestyTitle}</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{e.honestyBody}</p>
        </div>

        <div className="container mt-16 max-w-4xl border-t border-border pt-12">
          <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl">{e.ctaTitle}</h2>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{e.ctaBody}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/expert-report">{e.ctaPrimary}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">{e.ctaSecondary}</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default EvidencePage;
