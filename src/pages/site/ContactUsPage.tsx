import { Mail, Linkedin, MapPin, Phone } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const ContactUsPage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.contact.title, c.seo.contact.desc, lang);

  return (
    <SiteLayout>
      <section className="section-padding">
        <div className="reveal container grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h1 className="text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">{c.contact.title}</h1>
            <p className="mt-4 text-base leading-[1.75] text-muted-foreground">{c.contact.sub}</p>
            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                </span>
                <a
                  href="mailto:hello@cynify.io"
                  className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
                  <Linkedin className="h-4 w-4 text-accent" aria-hidden="true" />
                </span>
                <a
                  href="https://www.linkedin.com/company/cynify"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.linkedin}
                </a>
              </li>
            </ul>

            <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
              {c.contact.detailsTitle}
            </h2>
            <ul className="mt-4 space-y-3 text-sm" data-testid="contact-details">
              <li className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
                  <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                </span>
                <address className="not-italic leading-[1.7] text-muted-foreground">{c.contact.address}</address>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                </span>
                <a
                  href={`tel:${c.contact.phone.replace(/\s+/g, "")}`}
                  className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                </span>
                <a
                  href="mailto:hello@cynify.io"
                  className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
            <LeadForm interest="General enquiry" withMessage submitLabel={c.contact.submit} />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default ContactUsPage;