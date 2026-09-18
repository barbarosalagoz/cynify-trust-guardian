import SiteLayout from "@/components/site/SiteLayout";
import FreeScanForm from "@/components/site/FreeScanForm";
import { useSeo } from "@/hooks/useSite";
import { FREE_SCAN_COPY as t, freeScanPlacesLeft } from "@/lib/freeScan";

/**
 * /tarama: the free scan the Turkish hero sends people to (18 September
 * 2026). Turkish only, whatever the site language is set to; the English page
 * comes with the rewrite. Copy and the hand-set counter live in
 * src/lib/freeScan.ts.
 */
const TaramaPage = () => {
  useSeo(t.seoTitle, t.seoDesc, "tr");
  const left = freeScanPlacesLeft();
  const full = left === 0;

  return (
    <SiteLayout>
      <div lang="tr">
        <section className="section-padding">
          <div className="reveal container grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="eyebrow text-accent">{t.label}</p>
              <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
                {t.title}
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-[1.75] text-muted-foreground">{t.lead}</p>

              <h2 className="mt-10 font-display text-xl font-semibold text-foreground">{t.lookTitle}</h2>
              <ol className="mt-5 space-y-5" data-testid="free-scan-questions">
                {t.questions.map((q, i) => (
                  <li key={q.title} className="flex gap-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 font-display text-xs text-accent">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-foreground">{q.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.7] text-muted-foreground">{q.body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <h2 className="mt-10 font-display text-xl font-semibold text-foreground">{t.backTitle}</h2>
              <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.75] text-muted-foreground">{t.backBody}</p>
              <p className="mt-3 max-w-[58ch] text-xs leading-relaxed text-muted-foreground">{t.backNote}</p>
            </div>

            <div className="lg:col-span-6">
              <div className="card-surface rounded-2xl p-7 md:p-8">
                <p
                  className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-[13px] font-medium text-foreground"
                  data-testid="free-scan-counter"
                  data-places-left={left}
                >
                  {full ? t.counterFull : t.counterOpen(left)}
                </p>
                <h2 className="mt-6 font-display text-xl font-semibold text-foreground">{t.formTitle}</h2>
                <div className="mt-5">
                  <FreeScanForm waitlist={full} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
};

export default TaramaPage;
