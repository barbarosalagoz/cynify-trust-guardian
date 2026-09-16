import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import { LongformBlockView } from "@/components/site/LongformBlocks";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLongformArticle, type LongformLang } from "@/data/longform";
import { useSeo } from "@/hooks/useSite";
import { SITE_ORIGIN } from "@/lib/legalRoutes";
import NotFound from "@/pages/NotFound";

/**
 * One language of a long-form co-authored piece (src/data/longform.ts).
 *
 * The URL fixes the language, like the locale-bound legal pages: /en/articles/
 * renders English, /tr/makaleler/ Turkish, and the site language follows the
 * page. Canonical, hreflang, article:* meta and the Article JSON-LD are static
 * in the prerendered head (scripts/seo-routes.mjs); nothing here adds a second
 * copy at runtime. useSeo keeps title, description and og:image right after
 * in-app navigation.
 */
const copy = {
  en: {
    eyebrow: "Article",
    by: "By",
    published: "Published",
    updated: "Updated",
    otherLanguage: "Türkçe çevirisi",
    disclaimer: "This content is general information and does not constitute legal advice.",
  },
  tr: {
    eyebrow: "Makale",
    by: "Yazarlar",
    published: "Yayın tarihi",
    updated: "Güncelleme",
    otherLanguage: "Read the English original",
    disclaimer: "Bu içerik genel bilgilendirme amaçlıdır ve hukuki danışmanlık değildir.",
  },
} as const;

const formatDate = (iso: string, lang: LongformLang) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

const LongformArticlePage = ({ lang }: { lang: LongformLang }) => {
  const { slug = "" } = useParams();
  const { lang: activeLang, setLang } = useLanguage();
  const article = getLongformArticle(lang, slug);
  const version = article?.versions[lang];
  const t = copy[lang];

  useEffect(() => {
    if (activeLang !== lang) setLang(lang);
  }, [activeLang, lang, setLang]);

  useSeo(
    version ? `${version.title} — Cynify` : "Cynify",
    version?.description ?? "",
    lang,
    version ? { image: `${SITE_ORIGIN}${version.ogImage}`, type: "article" } : undefined,
  );

  if (!article || !version) return <NotFound />;

  const other = article.versions[lang === "en" ? "tr" : "en"];
  const english = article.versions.en;
  const firstParagraph = version.blocks.findIndex((b) => b.type === "p");

  return (
    <SiteLayout>
      <article className="container py-14 md:py-20" lang={lang}>
        <div className="mx-auto max-w-[68ch]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">{t.eyebrow}</p>
            <Link
              to={other.path}
              hrefLang={lang === "en" ? "tr" : "en"}
              className="rounded-sm text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.otherLanguage}
            </Link>
          </div>

          <h1 className="mt-4 text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-[2.6rem]">{version.title}</h1>

          {version.translation && (
            <p className="mt-5 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm leading-relaxed text-muted-foreground" data-testid="translation-note">
              Bu yazının aslı{" "}
              <Link to={english.path} hrefLang="en" className="font-medium text-foreground underline decoration-accent/60 underline-offset-4 hover:decoration-accent">
                İngilizcedir
              </Link>
              . Çeviri: {version.translation.translator}. Uyuşmazlık halinde İngilizce metin esas alınır.
            </p>
          )}

          <div className="mt-6 border-b border-border pb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t.by}</p>
            <ul className="mt-3 grid gap-4 sm:grid-cols-2" data-testid="byline">
              {article.authors.map((a) => (
                <li key={a.url} className="text-sm">
                  <a
                    href={a.url}
                    rel="author noopener noreferrer"
                    target="_blank"
                    className="rounded-sm font-medium text-foreground underline decoration-accent/60 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {a.name}
                  </a>
                  <span className="mt-0.5 block text-muted-foreground">{a.role[lang]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              {t.published}{" "}
              <time dateTime={article.datePublished}>{formatDate(article.datePublished, lang)}</time>
              {article.dateModified !== article.datePublished && (
                <>
                  {" "}
                  <span aria-hidden="true">·</span> {t.updated}{" "}
                  <time dateTime={article.dateModified}>{formatDate(article.dateModified, lang)}</time>
                </>
              )}
            </p>
          </div>

          <div className="mt-2">
            {version.blocks.map((block, i) => (
              <LongformBlockView key={i} block={block} lead={i === firstParagraph} />
            ))}
          </div>

          <p className="mt-12 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">{t.disclaimer}</p>
        </div>
      </article>
    </SiteLayout>
  );
};

export default LongformArticlePage;
