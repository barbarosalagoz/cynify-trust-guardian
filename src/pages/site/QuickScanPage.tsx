import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleDashed, HelpCircle, MinusCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import SampleReportButton from "@/components/site/SampleReportButton";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import {
  QUICK_SCAN_ANSWERS,
  QUICK_SCAN_FRAMEWORK_LABELS,
  QUICK_SCAN_QUESTIONS,
  QUICK_SCAN_TOTAL_QUESTIONS,
  type QuickScanAnswer,
  type QuickScanAnswers,
  type QuickScanQuestionId,
} from "@/data/quickScan";
import { scoreQuickScan, type QuickScanStatus } from "@/lib/quickScanScoring";
import { trackEvent } from "@/lib/cro";
import { readHeroVariant } from "@/lib/hero";

type Stage = "intro" | "questions" | "results";

const STATUS_ICON = {
  strong: CheckCircle2,
  partial: CircleDashed,
  gap: MinusCircle,
  unclear: HelpCircle,
} as const;

const STATUS_CLASS: Record<QuickScanStatus, string> = {
  strong: "border-accent/40 bg-accent/10 text-accent",
  partial: "border-border bg-muted text-foreground",
  gap: "border-destructive/35 bg-destructive/10 text-destructive",
  unclear: "border-border bg-background text-muted-foreground",
};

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

const QuickScanPage = () => {
  const { c, lang } = useSiteCopy();
  const q = c.quickScan;
  useSeo(q.seoTitle, q.seoDesc, lang);

  // Answers live only in React state: no storage, no network, no URL state.
  const [stage, setStage] = useState<Stage>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuickScanAnswers>({});

  const question = QUICK_SCAN_QUESTIONS[index];
  const current = answers[question.id];
  const isLast = index === QUICK_SCAN_TOTAL_QUESTIONS - 1;

  const result = useMemo(() => scoreQuickScan(answers), [answers]);

  const progressText = q.progress
    .replace("{current}", String(index + 1))
    .replace("{total}", String(QUICK_SCAN_TOTAL_QUESTIONS));

  const guidance = (q.guidance as Record<string, string | undefined>)[question.id];

  const select = (id: QuickScanQuestionId, answer: QuickScanAnswer) =>
    setAnswers((prev) => ({ ...prev, [id]: answer }));

  const goNext = () => {
    if (!current) return;
    if (isLast) {
      setStage("results");
      return;
    }
    setIndex((i) => i + 1);
  };

  const goBack = () => {
    if (index === 0) {
      setStage("intro");
      return;
    }
    setIndex((i) => i - 1);
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setStage("intro");
  };

  const statusLabel = (status: QuickScanStatus) => q.status[status];

  return (
    <SiteLayout>
      {/* Hero / intro */}
      <section className="hero-surface relative overflow-hidden">
        <Backdrop />
        <div className="container relative py-16 md:py-20">
          <div className="max-w-3xl">
            <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {q.eyebrow}
            </p>
            <h1 className="mt-6 text-balance font-display text-[1.9rem] font-semibold leading-[1.15] text-primary-foreground sm:text-4xl md:text-[2.75rem]">
              {q.title}
            </h1>
            <p className="mt-5 max-w-[62ch] text-base leading-[1.75] text-primary-foreground/75">{q.intro}</p>
            <ul className="mt-7 grid gap-2 sm:grid-cols-2">
              {q.facts.map((fact) => (
                <li key={fact} className="flex items-start gap-2 text-[14px] text-primary-foreground/70">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex items-start gap-3 rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <p className="text-[14px] leading-relaxed text-primary-foreground/75">{q.safety}</p>
            </div>
            {stage === "intro" && (
              <Button
                size="lg"
                className="btn-cyan mt-8 h-12 w-full rounded-full px-6 text-[15px] font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
                onClick={() => {
                  // Which homepage hero this visitor saw, if any (Phase 3 A/B).
                  trackEvent("mini_test_started", { hero_variant: readHeroVariant() ?? "none", lang });
                  setStage("questions");
                }}
              >
                {q.start} <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Questionnaire */}
      {stage === "questions" && (
        <section className="section-padding">
          <div className="container max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-muted-foreground">{progressText}</p>
              <p className="text-[13px] text-muted-foreground">
                {q.themeLabel}: <span className="font-medium text-foreground">{q.themes[question.id]}</span>
              </p>
            </div>
            <div
              role="progressbar"
              aria-label={q.progressLabel}
              aria-valuemin={0}
              aria-valuemax={QUICK_SCAN_TOTAL_QUESTIONS}
              aria-valuenow={index + 1}
              aria-valuetext={progressText}
              className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${((index + 1) / QUICK_SCAN_TOTAL_QUESTIONS) * 100}%` }}
              />
            </div>

            <div className="card-surface mt-6 rounded-2xl border-border/80 p-5 shadow-card sm:p-7">
              <h2 className="text-balance font-display text-lg font-semibold leading-snug text-foreground sm:text-xl">
                {q.questions[question.id]}
              </h2>

              {guidance && (
                <p className="mt-3 rounded-lg border border-border bg-muted/60 p-3 text-[13px] leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">{q.guidanceLabel}: </span>
                  {guidance}
                </p>
              )}

              <fieldset className="mt-6">
                <legend className="sr-only">{q.questions[question.id]}</legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {QUICK_SCAN_ANSWERS.map((option) => {
                    const selected = current === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => select(question.id, option)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                          selected
                            ? "border-accent bg-accent/10 text-foreground shadow-sm"
                            : "border-border bg-card text-muted-foreground hover:border-accent/40 hover:text-foreground"
                        }`}
                      >
                        <span
                          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                            selected ? "border-accent bg-accent" : "border-muted-foreground/40"
                          }`}
                          aria-hidden="true"
                        >
                          {selected && <CheckCircle2 className="h-3.5 w-3.5 text-accent-foreground" />}
                        </span>
                        <span>{q.answers[option]}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <p className="mt-5 text-[12px] text-muted-foreground">
                {q.relevantTo}:{" "}
                {question.frameworks.map((f) => QUICK_SCAN_FRAMEWORK_LABELS[f]).join(" · ")}
              </p>

              {!current && (
                <p className="mt-3 text-[13px] text-muted-foreground" role="status">
                  {q.answerRequired}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                <Button variant="outline" className="h-11 rounded-full px-6" onClick={goBack}>
                  <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" /> {q.back}
                </Button>
                <Button className="btn-cyan h-11 rounded-full px-6" onClick={goNext} disabled={!current}>
                  {isLast ? q.seeResults : q.next} <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results */}
      {stage === "results" && (
        <section className="section-padding">
          <div className="container max-w-3xl">
            <div className="card-surface rounded-2xl border-border/80 p-6 shadow-card sm:p-8">
              <p className="text-[13px] uppercase tracking-[0.14em] text-muted-foreground">{q.result.scoreLabel}</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-3xl">
                {q.result.title}
              </h2>
              <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-2">
                <p className="font-display text-5xl font-semibold leading-none text-foreground sm:text-6xl">
                  {result.scorePercent}%
                </p>
                <p className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-[13px] font-medium text-accent">
                  {q.result.bandLabel}: {q.bands[result.band].label}
                </p>
              </div>
              <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.7] text-muted-foreground">
                {q.bands[result.band].desc}
              </p>
              <p className="mt-6 rounded-xl border border-border bg-muted/60 p-4 text-[12.5px] leading-relaxed text-muted-foreground">
                {q.disclaimer}
              </p>
            </div>

            {/* Theme breakdown */}
            <div className="mt-10">
              <h3 className="font-display text-xl font-semibold text-foreground">{q.result.breakdownTitle}</h3>
              <p className="mt-2 text-[14px] text-muted-foreground">{q.result.breakdownSub}</p>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {result.themes.map((theme) => {
                  const Icon = STATUS_ICON[theme.status];
                  return (
                    <li
                      key={theme.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
                    >
                      <span className="min-w-0 text-[14px] font-medium text-foreground">{q.themes[theme.id]}</span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${STATUS_CLASS[theme.status]}`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {statusLabel(theme.status)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Priority insights */}
            {result.priorities.length > 0 && (
              <div className="mt-10">
                <h3 className="font-display text-xl font-semibold text-foreground">{q.priorities.title}</h3>
                <p className="mt-2 text-[14px] text-muted-foreground">{q.priorities.sub}</p>
                <ol className="mt-5 space-y-3">
                  {result.priorities.map((theme, i) => (
                    <li key={theme.id} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-display text-[11px] text-accent">
                          {i + 1}
                        </span>
                        <span className="text-[15px] font-semibold text-foreground">{q.themes[theme.id]}</span>
                        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {q.priorities.chip}
                        </span>
                      </div>
                      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                        {theme.status === "partial" ? q.priorities.strengthen : q.priorities.clarity}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* CTAs */}
            <div className="mt-12 rounded-2xl border border-border bg-muted/50 p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-foreground">{q.cta.title}</h3>
              <p className="mt-2 text-[14px] text-muted-foreground">{q.cta.sub}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button className="btn-cyan h-11 rounded-full px-6" asChild>
                  <Link to="/expert-report">{q.cta.primary}</Link>
                </Button>
                <Button variant="outline" className="h-11 rounded-full px-6" asChild>
                  <Link to="/services/article50-quick-check">{q.cta.secondary}</Link>
                </Button>
                <SampleReportButton className="h-11 px-6 text-[14px]" />
              </div>
              <button
                type="button"
                onClick={restart}
                className="mt-6 rounded-sm text-[13px] font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {q.restart}
              </button>
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

export default QuickScanPage;