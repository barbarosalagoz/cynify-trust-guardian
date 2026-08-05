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
        <div className="container max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{c.about.eyebrow}</p>
          <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {c.about.title}
          </h1>
          <div className="mt-8 space-y-5">
            {c.about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="text-base leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-14 font-display text-xl font-semibold text-foreground">{c.about.valuesTitle}</h2>
          <dl className="mt-6 space-y-5 border-l border-border pl-5">
            {c.about.values.map((v) => (
              <div key={v.title}>
                <dt className="font-display text-base font-semibold text-foreground">{v.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.body}</dd>
              </div>
            ))}
          </dl>

          <Button className="mt-12" asChild>
            <Link to="/contact">{c.about.cta}</Link>
          </Button>
        </div>
      </article>
    </SiteLayout>
  );
};

export default AboutUsPage;