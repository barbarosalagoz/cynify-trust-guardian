import { useEffect, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { useSeo, useSiteCopy } from "@/hooks/useSite";
import { getArticle, type ArticleLang } from "@/data/articles";

const LANGS: ArticleLang[] = ["tr", "en", "fr"];

const BlogArticlePage = () => {
  const { slug = "" } = useParams();
  const { c, lang } = useSiteCopy();
  const article = getArticle(slug);
  const [articleLang, setArticleLang] = useState<ArticleLang>(lang);

  useEffect(() => setArticleLang(lang), [lang]);

  const version = article?.versions[articleLang];
  useSeo(version ? `${version.title} — Cynify` : c.seo.blog.title, version?.summary ?? c.seo.blog.desc, articleLang);

  // hreflang alternates: one URL per article, content switches with language.
  useEffect(() => {
    if (!article) return;
    const created: HTMLLinkElement[] = [];
    const url = `${window.location.origin}/blog/${article.slug}`;
    for (const l of [...LANGS, "x-default"]) {
      const el = document.createElement("link");
      el.rel = "alternate";
      el.hreflang = l;
      el.href = url;
      document.head.appendChild(el);
      created.push(el);
    }
    return () => created.forEach((el) => el.remove());
  }, [article]);

  if (!article || !version) return <Navigate to="/blog" replace />;

  const pullIndex = version.blocks.findIndex((b) => b.type === "h2");

  return (
    <SiteLayout>
      <article className="container py-14 md:py-20">
        <div className="mx-auto max-w-[68ch]">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" /> {c.blog.back}
          </Link>

          <h1 className="mt-6 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-[2.6rem]">
            {version.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border pb-5 text-sm text-muted-foreground">
            <span>{c.blog.author}</span>
            <span aria-hidden="true">·</span>
            <span>
              {new Date(article.date).toLocaleDateString(articleLang === "tr" ? "tr-TR" : articleLang === "fr" ? "fr-FR" : "en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {version.readMinutes} {c.blog.minRead}
            </span>
            <div
              role="group"
              aria-label={c.blog.langLabel}
              className="ml-auto inline-flex items-center rounded-full border border-border bg-muted/60 p-0.5 text-xs font-medium"
            >
              {LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setArticleLang(l)}
                  aria-pressed={articleLang === l}
                  className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    articleLang === l
                      ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {version.blocks.map((b, i) => (
              <div key={i}>
                {b.type === "h2" ? (
                  <h2 className="mt-10 font-display text-xl font-semibold leading-snug text-foreground md:text-2xl">{b.text}</h2>
                ) : (
                  <p className={`mt-4 leading-[1.75] text-muted-foreground ${i === 0 ? "text-[1.0625rem] text-foreground" : ""}`}>
                    {b.text}
                  </p>
                )}
                {i === pullIndex && (
                  <blockquote className="bracket-frame my-10 ml-1 mr-3 border-l-2 border-accent pl-5 font-display text-lg leading-relaxed text-foreground md:text-xl">
                    {version.pullQuote}
                  </blockquote>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-border bg-muted/40 p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold text-foreground">{c.blog.ctaTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.blog.ctaBody}</p>
            <Button className="btn-cyan mt-5 rounded-full" asChild>
              <Link to="/ai-governance#pricing">{c.blog.ctaButton}</Link>
            </Button>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            {articleLang === "tr"
              ? "Bu içerik genel bilgilendirme amaçlıdır ve hukuki danışmanlık değildir."
              : articleLang === "fr"
                ? "Ce contenu est fourni à titre d'information générale et ne constitue pas un conseil juridique."
                : "This content is general information and does not constitute legal advice."}
          </p>
        </div>
      </article>
    </SiteLayout>
  );
};

export default BlogArticlePage;
