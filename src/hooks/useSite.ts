import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { siteCopy, type SiteCopy, type Lang } from "@/i18n/site";

export function useSiteCopy(): { c: SiteCopy; lang: Lang } {
  const { lang } = useLanguage();
  return { c: siteCopy[lang] as unknown as SiteCopy, lang };
}

export function useSeo(
  title: string,
  description: string,
  lang: string,
  options?: { image?: string; type?: string },
) {
  const image = options?.image;
  const type = options?.type;
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;

    const set = (selector: string, attr: string, key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    set('meta[name="description"]', "name", "description", description);
    set('meta[property="og:title"]', "property", "og:title", title);
    set('meta[property="og:description"]', "property", "og:description", description);
    set('meta[name="twitter:title"]', "name", "twitter:title", title);
    set('meta[name="twitter:description"]', "name", "twitter:description", description);
    if (type) set('meta[property="og:type"]', "property", "og:type", type);
    if (image) {
      const absolute = image.startsWith("http")
        ? image
        : `${typeof window === "undefined" ? "" : window.location.origin}${image}`;
      set('meta[property="og:image"]', "property", "og:image", absolute);
      set('meta[name="twitter:image"]', "name", "twitter:image", absolute);
    }
  }, [title, description, lang, image, type]);
}

/** Injects a JSON-LD script for the current page and removes it on unmount. */
export function useJsonLd(data: Record<string, unknown> | null) {
  const serialized = data ? JSON.stringify(data) : null;
  useEffect(() => {
    if (!serialized) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.textContent = serialized;
    document.head.appendChild(el);
    return () => el.remove();
  }, [serialized]);
}
/** Adds tr / en / fr (+ x-default) hreflang alternates for the current URL. */
export function useHreflang() {
  const { pathname } = typeof window === "undefined" ? { pathname: "/" } : window.location;
  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const created: HTMLLinkElement[] = [];
    for (const hl of ["tr", "en", "fr", "x-default"]) {
      const el = document.createElement("link");
      el.rel = "alternate";
      el.hreflang = hl;
      el.href = url;
      document.head.appendChild(el);
      created.push(el);
    }
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = url;
    document.head.appendChild(canonical);
    created.push(canonical);
    return () => created.forEach((el) => el.remove());
  }, [pathname]);
}
