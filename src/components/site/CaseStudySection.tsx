import { Check } from "lucide-react";
import type { Lang } from "@/i18n/site";

/**
 * Anonymous case-study section — built ahead of the first publishable case,
 * DELIBERATELY UNPUBLISHED. It is not imported by any page, and the flag below
 * is the second gate: even when a page imports it, nothing renders until real,
 * client-approved case material exists.
 *
 * Rules for filling `caseStudies` (do not relax them):
 * - No invented names, logos, metrics, or quotes. Every field comes from a real
 *   engagement, anonymised to a profile ("mid-size manufacturer, 200 staff").
 * - "Time to evidence" is the measured span from kickoff to the delivered,
 *   hash-stamped report — not an estimate.
 * - The client must have approved the anonymised write-up in writing.
 */
export const CASE_STUDIES_ENABLED = false;

export type CaseStudy = {
  /** Anonymous profile, e.g. "E-commerce company, ~80 employees, TR + EU customers" */
  profile: string;
  /** Which AI use cases were reviewed */
  useCases: string[];
  /** Control gaps found (plain language, no client-identifying detail) */
  gapsFound: string[];
  /** Actions taken as a result */
  actions: string[];
  /** Measured time from kickoff to delivered report, e.g. "3 weeks" */
  timeToEvidence: string;
  /** Outcome, stated without compliance claims ("evidence produced", not "now compliant") */
  outcome: string;
};

export const caseStudies: Record<Lang, CaseStudy[]> = {
  tr: [],
  en: [],
};

const labels: Record<Lang, Record<string, string>> = {
  tr: {
    eyebrow: "Vaka çalışmaları",
    title: "Gerçek incelemelerden anonim örnekler",
    useCases: "İncelenen yapay zekâ kullanımları",
    gaps: "Bulunan kontrol boşlukları",
    actions: "Yapılanlar",
    time: "Kanıta ulaşma süresi",
    outcome: "Sonuç",
  },
  en: {
    eyebrow: "Case studies",
    title: "Anonymous examples from real reviews",
    useCases: "AI use cases reviewed",
    gaps: "Control gaps found",
    actions: "Actions taken",
    time: "Time to evidence",
    outcome: "Outcome",
  },
};

const CaseStudySection = ({ lang }: { lang: Lang }) => {
  const items = caseStudies[lang] ?? [];
  if (!CASE_STUDIES_ENABLED || items.length === 0) return null;
  const t = labels[lang] ?? labels.tr;

  return (
    <section className="surface-muted section-padding" aria-labelledby="case-studies-title">
      <div className="container">
        <p className="eyebrow text-accent">{t.eyebrow}</p>
        <h2 id="case-studies-title" className="mt-4 font-display text-2xl font-semibold text-foreground md:text-3xl">
          {t.title}
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {items.map((cs) => (
            <article key={cs.profile} className="card-surface flex h-full flex-col rounded-2xl p-7 md:p-8">
              <h3 className="font-display text-lg font-semibold text-foreground">{cs.profile}</h3>
              <dl className="mt-5 space-y-4 text-[14px] leading-[1.7] text-muted-foreground">
                {(
                  [
                    [t.useCases, cs.useCases],
                    [t.gaps, cs.gapsFound],
                    [t.actions, cs.actions],
                  ] as const
                ).map(([label, list]) => (
                  <div key={label}>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">{label}</dt>
                    <dd>
                      <ul className="mt-2 space-y-1.5">
                        {list.map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">{t.time}</dt>
                  <dd className="mt-1">{cs.timeToEvidence}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">{t.outcome}</dt>
                  <dd className="mt-1">{cs.outcome}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CaseStudySection;
