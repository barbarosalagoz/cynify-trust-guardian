import {
  REGULATORY_TIMELINE_VERSION,
  digitalOmnibusRecord,
  formatMilestoneDate,
  penalties,
  regulatoryTimeline,
  statusLabels,
  timelineCopy,
  type MilestoneStatus,
} from "@/lib/regulatoryTimeline";
import { useSiteCopy } from "@/hooks/useSite";

const chipClass: Record<MilestoneStatus, string> = {
  "in-force": "border-accent/40 bg-accent/10 text-accent",
  upcoming: "border-border bg-muted text-muted-foreground",
  deferred: "border-border bg-card text-foreground",
};

/** Renders the EU AI Act timeline from the single source of truth. */
const RegulatoryTimeline = () => {
  const { lang } = useSiteCopy();
  const t = timelineCopy[lang];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
      <div>
        <h2 className="font-display text-xl font-semibold text-foreground md:text-2xl">{t.title}</h2>
        <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7] text-muted-foreground">{t.intro}</p>

        <ol className="mt-8 space-y-4">
          {regulatoryTimeline.map((m) => (
            <li key={m.id} className="card-surface flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:gap-5">
              <div className="sm:w-44 sm:shrink-0">
                <p className="font-display text-[15px] font-semibold text-foreground">
                  {formatMilestoneDate(m.date, lang)}
                </p>
                {m.previousDate && (
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {t.previousLabel}:{" "}
                    <span className="line-through">{formatMilestoneDate(m.previousDate, lang)}</span>
                  </p>
                )}
              </div>
              <div className="flex-1">
                <p className="text-[15px] leading-[1.7] text-foreground">{m.label[lang]}</p>
                {m.note && <p className="mt-1 text-[13px] leading-[1.6] text-muted-foreground">{m.note[lang]}</p>}
              </div>
              <span
                className={`inline-flex h-fit shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${chipClass[m.status]}`}
              >
                {statusLabels[m.status][lang]}
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-4 text-[12px] text-muted-foreground">
          {t.versionLabel}: {REGULATORY_TIMELINE_VERSION}
        </p>
      </div>

      <aside className="card-surface h-fit p-6 md:p-7">
        <h3 className="font-display text-base font-semibold text-foreground">{t.omnibusTitle}</h3>
        <p className="mt-3 text-[14px] leading-[1.75] text-muted-foreground">{t.omnibusBody}</p>

        <h4 className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
          {t.omnibusRecordTitle}
        </h4>
        <ul className="mt-3 space-y-1.5">
          {digitalOmnibusRecord.map((e) => (
            <li key={e.id} className="flex justify-between gap-4 text-[13px] leading-[1.6] text-muted-foreground">
              <span>{e.label[lang]}</span>
              <span className="shrink-0 text-foreground">{formatMilestoneDate(e.date, lang)}</span>
            </li>
          ))}
        </ul>

        <h4 className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
          {t.penaltiesTitle}
        </h4>
        <p className="mt-2 text-[13px] leading-[1.7] text-muted-foreground">{penalties[lang]}</p>
      </aside>
    </div>
  );
};

export default RegulatoryTimeline;
