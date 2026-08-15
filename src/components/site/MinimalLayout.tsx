import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { lockupNavy, markNavy } from "@/assets/brand";
import CookieSettingsLink from "@/components/consent/CookieSettingsLink";

export const CONTACT_EMAIL = "hello@cynify.io";
export const LINKEDIN_URL = "https://www.linkedin.com/company/cynify";

export function LangToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-full border border-border bg-muted/60 p-0.5 text-xs font-medium"
    >
      {(["tr", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            lang === l
              ? "bg-background text-foreground shadow-sm ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

const MinimalLayout = ({ children }: { children: ReactNode }) => {
  const { lang } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        {lang === "tr" ? "İçeriğe geç" : "Skip to content"}
      </a>

      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src={lockupNavy} alt="Cynify" width={150} height={38} className="hidden h-8 w-auto object-contain sm:block" />
            <img src={markNavy} alt="Cynify" width={32} height={32} className="h-8 w-8 object-contain sm:hidden" />
          </Link>
          <LangToggle />
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border bg-background">
        <div className="container flex flex-col items-start gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <a className="hover:text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a className="hover:text-foreground" href={LINKEDIN_URL} target="_blank" rel="noreferrer noopener">LinkedIn</a>
            <CookieSettingsLink className="hover:text-foreground" />
          </div>
          <LangToggle />
        </div>
        <div className="container pb-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()} BlockForge Akademi Eğitim Ltd. Şti.
        </div>
      </footer>
    </div>
  );
};

export default MinimalLayout;
