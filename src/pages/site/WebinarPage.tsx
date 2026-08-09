import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import { useJsonLd, useSeo, useSiteCopy } from "@/hooks/useSite";
import {
  WEBINAR_COVER_PATH,
  getWebinarPhase,
  mailtoContact,
  webinarConfig,
  webinarEventJsonLd,
  webinarText,
} from "@/lib/webinar";

const RegisterButton = ({ label, aria }: { label: string; aria: string }) => (
  <Button className="btn-cyan h-12 rounded-full px-6 text-[15px] font-semibold focus-visible:ring-2 focus-visible:ring-accent" asChild>
    <a href={webinarConfig.registrationUrl} target="_blank" rel="noopener noreferrer" aria-label={aria}>
      {label}
    </a>
  </Button>
);

const WebinarPage = () => {
  const { lang } = useSiteCopy();
  const t = webinarText(lang);
  const phase = getWebinarPhase();
  const isPast = phase === "past" || phase === "cancelled";

  useSeo(t.seoTitle, t.seoDesc, lang, { image: WEBINAR_COVER_PATH, type: "website" });
  useJsonLd(webinarEventJsonLd(lang));

  if (isPast) {
    return (
      <SiteLayout>
        <section className="section-dark section-padding">
          <div className="container max-w-2xl">
            <h1 className="font-display text-3xl font-semibold md:text-4xl">{t.past.title}</h1>
            <p className="mt-5 text-base leading-[1.8] text-primary-foreground/75">{t.past.body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button className="btn-cyan h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-accent" asChild>
                <a href={mailtoContact(t.past.recordingSubject)}>{t.past.recordingCta}</a>
              </Button>
              <Button
                variant="outline"
                className="h-11 rounded-full border-primary-foreground/25 px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                asChild
              >
                <a href={mailtoContact(t.past.nextSubject)}>{t.past.nextCta}</a>
              </Button>
            </div>
            <p className="mt-8 text-sm text-primary-foreground/60">
              <Link to="/contact" className="underline underline-offset-4 hover:text-accent">
                {t.past.nextCta}
              </Link>
            </p>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="section-dark section-padding">
        <div className="container grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[12px] font-semibold text-accent">
              {t.dateBadge}
            </span>
            <h1 className="mt-5 max-w-[24ch] text-balance font-display text-[2rem] font-semibold leading-[1.15] md:text-[2.6rem]">
              {t.title}
            </h1>
            <p className="mt-5 text-[15px] font-medium text-primary-foreground/80">{t.dateTime}</p>
            <p className="mt-1 text-[13px] text-primary-foreground/60">{t.timezoneLabel}</p>
            <p className="mt-3 text-[14px] font-medium text-accent">{t.format}</p>
            <p className="mt-2 text-[13px] text-primary-foreground/60">{t.recording}</p>
            <div className="mt-8">
              <RegisterButton label={t.ctaRegister} aria={t.ctaRegisterAria} />
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src={WEBINAR_COVER_PATH}
              alt={t.coverAlt}
              width={1024}
              height={1024}
              className="mx-auto block h-auto w-full max-w-md rounded-2xl border border-cynify-panel object-contain"
            />
          </div>
        </div>
      </section>

      {/* Intro + agenda */}
      <section className="section-padding">
        <div className="container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {t.intro.split("\n\n").map((p) => (
              <p key={p.slice(0, 24)} className="mb-5 text-base leading-[1.8] text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
          <div className="lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-foreground">{t.agendaTitle}</h2>
            <ol className="mt-5 space-y-4">
              {t.agenda.map((a, i) => (
                <li key={a} className="flex gap-3 text-[15px] leading-[1.7] text-muted-foreground">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-[12px] font-semibold text-accent">
                    {i + 1}
                  </span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Who should attend */}
      <section className="surface-muted section-padding">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-foreground">{t.whoTitle}</h2>
          <ul className="mt-6 space-y-3">
            {t.whoItems.map((w) => (
              <li key={w} className="flex gap-2.5 text-[15px] leading-[1.7] text-muted-foreground">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[13px] font-medium text-foreground">{t.whoNote}</p>
        </div>
      </section>

      {/* Speaker */}
      <section className="section-padding">
        <div className="container max-w-3xl">
          <p className="eyebrow text-accent">{t.speakerTitle}</p>
          <h2 className="mt-3 font-display text-xl font-semibold text-foreground">{webinarConfig.speakerName}</h2>
          <p className="mt-4 text-[15px] leading-[1.8] text-muted-foreground">{t.speakerBio}</p>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section-dark section-padding">
        <div className="container max-w-3xl">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">{t.title}</h2>
          <p className="mt-4 text-[15px] text-primary-foreground/75">
            {t.dateTime} · {t.format}
          </p>
          <div className="mt-7">
            <RegisterButton label={t.ctaRegister} aria={t.ctaRegisterAria} />
          </div>
          <p className="mt-4 text-[12px] text-primary-foreground/55">{t.recording}</p>
          <p className="mt-2 text-[12px] text-primary-foreground/55">{t.audience}</p>
        </div>
      </section>
    </SiteLayout>
  );
};

export default WebinarPage;
