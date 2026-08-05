import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteCopy } from "@/hooks/useSite";
import logoCynify from "@/assets/logo-cynify.svg";

const SAMPLE_REPORT = "/cynify-ai-risk-audit-sample-report.pdf";

function LangToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="inline-flex items-center rounded-full border border-border p-0.5 text-xs font-medium">
      {(["tr", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            lang === l ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

const SiteLayout = ({ children }: { children: ReactNode }) => {
  const { c } = useSiteCopy();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const links = [
    { to: "/ai-governance", label: c.nav.aiGovernance },
    { to: "/compliance", label: c.nav.compliance },
    { to: "/about", label: c.nav.about },
    { to: "/contact", label: c.nav.contact },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-sm px-1 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      isActive ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="container flex h-[68px] items-center justify-between gap-6">
          <Link to="/" className="flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src={logoCynify} alt="Cynify" className="h-9 w-auto object-contain" />
          </Link>

          <nav aria-label="Main" className="hidden md:flex items-center gap-7 text-sm">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <LangToggle />
            <Button size="sm" asChild>
              <Link to="/ai-governance#pricing">{c.nav.cta}</Link>
            </Button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <LangToggle />
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="rounded-md border border-border p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {open && (
          <nav aria-label="Mobile" className="md:hidden border-t border-border bg-background">
            <ul className="container flex flex-col py-3">
              {links.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`block py-2.5 text-sm ${pathname === l.to ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="pt-3">
                <Button size="sm" className="w-full" asChild>
                  <Link to="/ai-governance#pricing" onClick={() => setOpen(false)}>
                    {c.nav.cta}
                  </Link>
                </Button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border bg-muted/40">
        <div className="container py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <img src={logoCynify} alt="Cynify" className="h-9 w-auto object-contain" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{c.footer.tagline}</p>
              <a
                href="mailto:hello@cynify.io"
                className="mt-4 inline-block rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                hello@cynify.io
              </a>
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold text-foreground">{c.footer.services}</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link className="hover:text-foreground" to="/ai-governance">{c.nav.aiGovernance}</Link></li>
                <li><Link className="hover:text-foreground" to="/compliance">{c.nav.compliance}</Link></li>
                <li>
                  <a className="hover:text-foreground" href={SAMPLE_REPORT} target="_blank" rel="noopener noreferrer">
                    {c.footer.sample}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold text-foreground">{c.footer.company}</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link className="hover:text-foreground" to="/about">{c.nav.about}</Link></li>
                <li><Link className="hover:text-foreground" to="/contact">{c.nav.contact}</Link></li>
                <li><Link className="hover:text-foreground" to="/privacy-policy">KVKK / GDPR</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-1 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} {c.footer.legal}</span>
            <span>{c.footer.rights}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export { SAMPLE_REPORT };
export default SiteLayout;