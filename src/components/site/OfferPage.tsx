import { type ComponentType, type ReactNode } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type ProductSku } from "@/components/site/InvoiceRequestButton";
import { PaytrCheckoutButton } from "@/components/site/PaytrCheckoutButton";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo } from "@/hooks/useSite";
import { useLanguage } from "@/contexts/LanguageContext";

export type OfferCard = { icon?: ComponentType<{ className?: string }>; title: string; body?: string };

export type OfferPageContent = {
  seoTitle: string;
  seoDesc: string;
  eyebrow: string;
  title: string;
  sub: string;
  priceLabel: string;
  price: string;
  priceNote?: string;
  badge?: string;
  secondaryPrice?: string;
  includedTitle: string;
  included: OfferCard[];
  excludedTitle?: string;
  excluded?: string[];
  calloutTitle?: string;
  calloutBody?: string;
  note?: string;
  cta: string;
  formTitle: string;
  formSub?: string;
  disclaimer: string;
};

type Props = {
  content: OfferPageContent;
  /** Lead classification sent to the existing demo-request function. */
  serviceInterest: string;
  /** Prefix written into the message field, e.g. "[founder-diagnostic]". */
  messagePrefix: string;
  /**
   * When set, an invoice-request action renders in the price card beside the
   * existing contact CTA. Only the two fixed-price self-serve products pass
   * this; training, the compliance programme and audits stay invoice-led and
   * deliberately have no checkout.
   */
  buySku?: ProductSku;
  children?: ReactNode;
};

const OfferPage = ({ content: t, serviceInterest, messagePrefix, buySku, children }: Props) => {
  const { lang } = useLanguage();
  useSeo(t.seoTitle, t.seoDesc, lang);

  return (
    <SiteLayout>
      <section className="hero-surface relative overflow-hidden">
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
          <div className="absolute bottom-[-8rem] right-[-6rem] h-96 w-96 rounded-full bg-cynify-sky/25 blur-3xl" />
        </div>
        <div className="container grid gap-12 py-20 md:py-24 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="eyebrow rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {t.eyebrow}
            </p>
            <h1 className="mt-6 max-w-[20ch] text-balance font-display text-[2.1rem] font-semibold leading-[1.1] text-primary-foreground sm:text-4xl md:text-5xl">
              {t.title}
            </h1>
            <p className="mt-6 max-w-[62ch] text-base leading-[1.75] text-primary-foreground/75 md:text-lg">{t.sub}</p>
            <div className="mt-9">
              <Button size="lg" className="btn-cyan h-12 w-full rounded-full px-6 text-[15px] font-semibold sm:w-auto" asChild>
                <a href="#talep">
                  {t.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-7 backdrop-blur-[2px] md:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">{t.priceLabel}</p>
              <p className="mt-4 font-display text-[2.1rem] font-semibold leading-none text-primary-foreground">{t.price}</p>
              {t.priceNote && <p className="mt-3 text-[13px] leading-relaxed text-primary-foreground/65">{t.priceNote}</p>}
              {t.badge && (
                <p className="mt-5 inline-flex rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-[12px] font-semibold text-accent">
                  {t.badge}
                </p>
              )}
              {t.secondaryPrice && (
                <p className="mt-5 border-t border-primary-foreground/15 pt-5 text-[14px] leading-relaxed text-primary-foreground/80">
                  {t.secondaryPrice}
                </p>
              )}
              {buySku && (
                <div className="mt-6 border-t border-primary-foreground/15 pt-6 [&_p]:text-primary-foreground/65">
                  <PaytrCheckoutButton sku={buySku} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{t.includedTitle}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {t.included.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card-surface flex h-full flex-col rounded-2xl p-6 transition-colors hover:border-accent/40">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                    {Icon ? <Icon className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold text-foreground">{item.title}</h3>
                  {item.body && <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">{item.body}</p>}
                </article>
              );
            })}
          </div>
          {t.note && <p className="mt-8 max-w-[70ch] text-[14px] leading-relaxed text-muted-foreground">{t.note}</p>}
        </div>
      </section>

      {children}

      {(t.excluded?.length || t.calloutTitle) && (
        <section className="surface-muted section-padding">
          <div className="container grid gap-8 md:grid-cols-2">
            {t.excluded?.length ? (
              <div className="card-surface rounded-2xl p-7 md:p-8">
                <h2 className="font-display text-xl font-semibold text-foreground">{t.excludedTitle}</h2>
                <ul className="mt-6 space-y-3">
                  {t.excluded.map((e) => (
                    <li key={e} className="flex gap-2.5 text-[15px] font-semibold leading-[1.65] text-foreground">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {t.calloutTitle && (
              <div className="card-surface rounded-2xl border-accent/50 p-7 ring-1 ring-accent/15 md:p-8">
                <h2 className="font-display text-xl font-semibold text-foreground">{t.calloutTitle}</h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-muted-foreground">{t.calloutBody}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section id="talep" className="section-dark section-padding scroll-mt-20">
        <div className="container grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="max-w-[22ch] text-balance font-display text-[1.75rem] font-semibold leading-tight md:text-3xl">{t.formTitle}</h2>
            {t.formSub && <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.75] text-primary-foreground/70">{t.formSub}</p>}
            <p className="mt-8 text-[12px] leading-relaxed text-primary-foreground/50">{t.disclaimer}</p>
          </div>
          <div>
            <LeadForm
              interest={t.eyebrow}
              withMessage
              dark
              submitLabel={t.cta}
              serviceInterest={serviceInterest}
              subject={t.eyebrow}
              messagePrefix={messagePrefix}
            />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default OfferPage;
