import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import { articles } from "@/data/articles";

const BlogPage = () => {
  const { c, lang } = useSiteCopy();
  useSeo(c.seo.blog.title, c.seo.blog.desc, lang);

  return (
    <SiteLayout>
      <section className="section-dark">
        <div className="container py-16 md:py-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">{c.blog.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-balance font-display text-3xl font-semibold leading-tight md:text-5xl">
            {c.blog.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{c.blog.sub}</p>
        </div>
      </section>

      <section>
        <div className="container py-16 md:py-20">
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((a) => {
              const v = a.versions[lang];
              return (
                <article
                  key={a.slug}
                  className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <p className="text-xs text-muted-foreground">
                    {new Date(a.date).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · {v.readMinutes} {c.blog.minRead}
                  </p>
                  <h2 className="mt-3 font-display text-lg font-semibold leading-snug text-foreground">
                    <Link to={`/blog/${a.slug}`} className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="absolute inset-0" aria-hidden="true" style={{ position: "static" }} />
                      {v.title}
                    </Link>
                  </h2>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">{v.summary}</p>
                  <Link
                    to={`/blog/${a.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-foreground underline decoration-accent/50 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {lang === "tr" ? "Yazıyı oku" : "Read the article"}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default BlogPage;
