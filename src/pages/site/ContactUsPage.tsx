import { Mail, Linkedin } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import LeadForm from "@/components/site/LeadForm";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const ContactUsPage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.contact.title, c.seo.contact.desc, lang);

  return (
    <SiteLayout>
      <section className="section-padding">
        <div className="container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="font-display text-3xl font-semibold text-foreground md:text-4xl">{c.contact.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{c.contact.sub}</p>
            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                <a
                  href="mailto:hello@cynify.io"
                  className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Linkedin className="h-4 w-4 text-accent" aria-hidden="true" />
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
          </div>
          <div className="lg:col-span-7">
            <LeadForm interest="General enquiry" withMessage submitLabel={c.contact.submit} />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default ContactUsPage;