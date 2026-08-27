import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SiteLayout from "@/components/site/SiteLayout";
import { useSeo, useSiteCopy } from "@/hooks/useSite";

const AboutUsPage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.about.title, c.seo.about.desc, lang);

  return (
    <SiteLayout>
      <article className="section-padding">
        <div className="reveal container max-w-2xl">
          <p className="eyebrow text-muted-foreground">{c.about.eyebrow}</p>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {c.about.title}
          </h1>
          <div className="mt-8 space-y-5">
            {c.about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="text-base leading-[1.8] text-muted-foreground">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-16 font-display text-xl font-semibold text-foreground">{c.about.valuesTitle}</h2>
          <dl className="mt-6 space-y-6 border-l-2 border-accent/25 pl-6">
            {c.about.values.map((v) => (
              <div key={v.title}>
                <dt className="font-display text-base font-semibold text-foreground">{v.title}</dt>
                <dd className="mt-1.5 text-[15px] leading-[1.7] text-muted-foreground">{v.body}</dd>
              </div>
            ))}
          </dl>

          <Button className="mt-14 h-11 rounded-full px-6" asChild>
            <Link to="/contact">{c.about.cta}</Link>
          </Button>
        </div>
      </article>
    </SiteLayout>
  );
};

export default AboutUsPage;