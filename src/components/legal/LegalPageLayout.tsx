import { useEffect, type ReactNode } from "react";
import MinimalLayout from "@/components/site/MinimalLayout";
import Markdown, { extractHeadings, stripTitle } from "./Markdown";
import { SITE_ORIGIN } from "@/lib/legalRoutes";
import type { Language } from "@/contexts/LanguageContext";

interface Props {
  lang: Language;
  markdown: string;
  title: string;
  description: string;
  path: string;
  alternates: Record<Language, string>;
  tocLabel: string;
  breadcrumbLabel: string;
  children?: ReactNode;
}

function useLegalHead({
  lang,
  title,
  description,
  path,
  alternates,
  breadcrumbLabel,
}: Pick<Props, "lang" | "title" | "description" | "path" | "alternates" | "breadcrumbLabel">) {
  useEffect(() => {
    const canonical = `${SITE_ORIGIN}${path}`;
    const previousTitle = document.title;
    document.title = title;
    document.documentElement.lang = lang;

    const created: HTMLElement[] = [];

    const meta = (attr: "name" | "property", key: string, value: string) => {
      const el = document.createElement("meta");
      el.setAttribute(attr, key);
      el.setAttribute("content", value);
      document.head.appendChild(el);
      created.push(el);
    };

    meta("name", "description", description);
    meta("name", "robots", "index, follow");
    meta("property", "og:title", title);
    meta("property", "og:description", description);
    meta("property", "og:url", canonical);

    const link = (rel: string, href: string, hreflang?: string) => {
      const el = document.createElement("link");
      el.rel = rel;
      el.href = href;
      if (hreflang) el.hreflang = hreflang;
      document.head.appendChild(el);
      created.push(el);
    };

    link("canonical", canonical);
    (Object.keys(alternates) as Language[]).forEach((l) => link("alternate", `${SITE_ORIGIN}${alternates[l]}`, l));
    link("alternate", `${SITE_ORIGIN}${alternates.en}`, "x-default");

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Cynify", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: breadcrumbLabel, item: canonical },
      ],
    });
    document.head.appendChild(ld);
    created.push(ld);

    return () => {
      created.forEach((el) => el.remove());
      document.title = previousTitle;
    };
  }, [lang, title, description, path, alternates, breadcrumbLabel]);
}

const LegalPageLayout = ({
  lang,
  markdown,
  title,
  description,
  path,
  alternates,
  tocLabel,
  breadcrumbLabel,
}: Props) => {
  useLegalHead({ lang, title, description, path, alternates, breadcrumbLabel });

  const { title: docTitle, body } = stripTitle(markdown);
  const revision = body.split("\n").find((l) => l.trim().startsWith("**"))?.replace(/\*\*/g, "").trim() ?? "";
  const content = revision ? body.replace(/^.*\*\*.*$/m, "") : body;
  const headings = extractHeadings(content).filter((h) => h.level === 2);

  return (
    <MinimalLayout>
      <article className="legal-doc container py-14 md:py-20">
        <div className="mx-auto w-full max-w-[900px]">
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
            {docTitle || title}
          </h1>
          {revision && <p className="mt-3 text-sm text-muted-foreground">{revision}</p>}

          {headings.length > 0 && (
            <nav aria-label={tocLabel} className="legal-toc mt-8 rounded-xl border border-border bg-muted/40 p-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{tocLabel}</h2>
              <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-8">
            <Markdown source={content} />
          </div>
        </div>
      </article>
    </MinimalLayout>
  );
};

export default LegalPageLayout;