import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteCopy } from "@/hooks/useSite";
import { WEBINAR_COVER_PATH, isWebinarPromotable, webinarConfig, webinarText } from "@/lib/webinar";

const WebinarHomeSection = () => {
  const { lang } = useLanguage();
  const { c } = useSiteCopy();
  const t = webinarText(lang);

  if (!isWebinarPromotable()) return null;

  return (
    <section className="section-padding bg-background" aria-labelledby="home-webinar-title">
      <div className="container">
        <div className="grid overflow-hidden rounded-2xl border border-cynify-panel bg-[hsl(var(--cynify-navy))] md:grid-cols-12">
          <div className="bg-cynify-panel/50 p-4 md:col-span-5 md:p-6 lg:col-span-4">
            <img
              src={WEBINAR_COVER_PATH}
              alt={t.coverAlt}
              width={1024}
              height={1024}
              loading="lazy"
              className="mx-auto block h-auto w-full max-w-sm rounded-xl object-contain"
            />
          </div>
          <div className="p-6 text-primary-foreground md:col-span-7 md:p-9 lg:col-span-8">
            <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[12px] font-semibold text-accent">
              {t.dateBadge}
            </span>
            <h2 id="home-webinar-title" className="mt-4 font-display text-xl font-semibold leading-snug md:text-2xl">
              <Link to="/webinar" className="rounded-sm hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                {t.title}
              </Link>
            </h2>
            <ul className="mt-5 space-y-2 text-[15px] leading-[1.7] text-primary-foreground/75">
              {t.agenda.map((a) => (
                <li key={a} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[13px] font-medium text-primary-foreground/70">{t.format}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button className="btn-cyan h-11 rounded-full px-6 focus-visible:ring-2 focus-visible:ring-accent" asChild>
                <a
                  href={webinarConfig.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.ctaRegisterAria}
                >
                  {t.ctaRegister}
                </a>
              </Button>
              <Link
                to="/webinar"
                className="rounded-sm text-[14px] font-medium text-accent underline underline-offset-4 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {t.footerLink}
              </Link>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-primary-foreground/55">{t.recording}</p>
            <p className="mt-4 rounded-xl border border-accent/25 bg-accent/10 px-4 py-3 text-[13px] leading-relaxed text-primary-foreground/80">
              {c.home.trainingTeaser}{" "}
              <Link
                to="/egitim"
                className="rounded-sm font-medium text-accent underline underline-offset-4 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {c.home.ctaTraining}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WebinarHomeSection;
