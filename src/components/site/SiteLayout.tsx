import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteCopy } from "@/hooks/useSite";
import { lockupNavy, lockupWhite, markNavy, markWhite } from "@/assets/brand";
import ChatAssistant from "@/components/site/ChatAssistant";
import WebinarAnnouncementBar from "@/components/site/WebinarAnnouncementBar";
import { webinarText } from "@/lib/webinar";
import { captureUtm } from "@/lib/utm";
import { sampleReportFileName, sampleReportPath, sampleReportText } from "@/lib/sampleReport";
import CookieSettingsLink from "@/components/consent/CookieSettingsLink";
import { cookiePolicyPath, legalFooterLabels, legalInformationPath, privacyNoticePath } from "@/lib/legalRoutes";

function LangToggle() {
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

const SiteLayout = ({ children }: { children: ReactNode }) => {
  const { c } = useSiteCopy();
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // First-touch utm_* for the session, so a visitor who lands on the homepage
  // from a campaign link still carries it when they reach /tarama.
  useEffect(() => {
    captureUtm(window.location.search);
  }, [pathname]);

  const links = [
    { to: "/", label: c.nav.home, end: true },
    { to: "/egitim", label: c.nav.training },
    { to: "/uyum-programi", label: c.nav.programme },
  ];

  // 18 September 2026: "Girişimler" is out of the main nav (desktop dropdown
  // and mobile list) while the site is aligned to EU exporters. The routes
  // and pages stay; set this to true to bring the group back.
  const showStartupNav = false;
  const startupLinks = [
    { to: "/founder-diagnostic", label: c.nav.founderDiagnostic },
    { to: "/workflow-sprint", label: c.nav.workflowSprint },
    { to: "/ai-enablement", label: c.nav.aiEnablement },
  ];

  const tailLinks = [
    { to: "/expert-report", label: c.nav.audit },
    { to: "/pricing", label: c.nav.pricing },
    { to: "/contact", label: c.nav.contact },
  ];


  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative whitespace-nowrap rounded-sm px-1 py-1.5 transition-colors duration-200 after:absolute after:inset-x-1 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      isActive ? "font-semibold text-foreground after:scale-x-100" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>

      <WebinarAnnouncementBar />

      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "border-border/70 bg-background/80 shadow-[0_1px_0_hsl(var(--border)),0_10px_30px_-24px_hsl(226_37%_14%/0.5)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
            : "border-transparent bg-background/95 backdrop-blur-sm"
        }`}
      >
        {/* Three zones: logo flush left, nav as a centred group, controls
            flush right. The side tracks take their content width first and
            then split what is left equally, so the nav sits at the midpoint
            between the two clusters and can never be overlapped by either.
            (Equal `minmax(0,1fr)` tracks would centre the nav on the container
            itself, but the control cluster is ~360px against the logo's ~95px:
            mirroring it needs ~1520px of container, and this one is capped at
            1280 -- so the buttons would paint straight over the last two
            links. Measured, not assumed.)

            Accepted trade-off -- decided, not outstanding. The nav therefore
            sits left of true container centre and stays there. Measured live
            against the deployed site, 1240-1920px:

              EN   -85px @1240   -65px @1280-1440   -170px @>=1536
              TR  -129px @1240  -109px @1280-1440   -157px @>=1536

            The step at 1536 is the `2xl:` sample-report link joining the
            control cluster (+~100px) while both gaps are already down to
            their 24px floor, so the nav has nowhere to go but left. True
            centring is not a tuning problem: it needs either a wider header
            container or a much later collapse, and both cost more than the
            offset does. Do not "fix" this by giving the side tracks equal
            `1fr` -- that is precisely the overlap described above. */}
        <div className="container grid h-16 grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-6">
          <Link to="/" className="flex w-fit shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src={lockupNavy} role="img" alt="Cynify" width={150} height={38} className="hidden h-8 w-auto object-contain sm:block" />
            <img src={markNavy} role="img" alt="Cynify" width={32} height={32} className="h-8 w-8 object-contain sm:hidden" />
          </Link>

          <nav aria-label="Main" className="hidden navbar:flex items-center justify-center gap-5 text-[15px]">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            {showStartupNav && (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {c.nav.startups}
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {startupLinks.map((l) => (
                  <DropdownMenuItem key={l.to} asChild>
                    <Link to={l.to}>{l.label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            )}
            {tailLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>


          {/* Zone 3 -- language, session and the mobile menu trigger.
              Both clusters live in this one track so the zone stays flush
              right at every width. */}
          <div className="flex items-center justify-end gap-3">
            <div className="hidden navbar:flex shrink-0 items-center gap-3">
              <a
                href={sampleReportPath(lang)}
                download={sampleReportFileName(lang)}
                aria-label={sampleReportText(lang).aria}
                className="hidden 2xl:inline whitespace-nowrap rounded-sm text-[15px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {c.nav.sampleReport}
              </a>

              <LangToggle />
              <Button
                size="sm"
                variant="ghost"
                className="h-9 rounded-full px-3 text-[14px] font-medium focus-visible:ring-2 focus-visible:ring-ring"
                asChild
              >
                <Link to="/login">{c.nav.signIn}</Link>
              </Button>
              <Button size="sm" className="btn-cyan h-9 rounded-full px-4 shadow-sm transition-transform duration-200 hover:-translate-y-px" asChild>
                <Link to="/mini-test">{c.home.ctaMiniTest}</Link>
              </Button>
            </div>

            <div className="flex navbar:hidden items-center gap-2">
              <LangToggle />
              <button
                type="button"
                aria-label="Menu"
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((o) => !o)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="reveal navbar:hidden border-t border-border bg-background">
            <ul className="container flex flex-col py-2">
              {[...links, ...(showStartupNav ? startupLinks : []), ...tailLinks].map((l) => (
                <li key={l.to} className="border-b border-border/60">
                  <Link
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`block rounded-sm py-3.5 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      pathname === l.to ? "font-semibold text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="border-b border-border/60">
                <a
                  href={sampleReportPath(lang)}
                  download={sampleReportFileName(lang)}
                  onClick={() => setOpen(false)}
                  className="block rounded-sm py-3.5 text-[15px] text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {sampleReportText(lang).footerLink}
                </a>
              </li>

              <li className="flex flex-col gap-3 py-4">
                <Button variant="outline" className="h-11 w-full rounded-full focus-visible:ring-2 focus-visible:ring-ring" asChild>
                  <Link to="/login" onClick={() => setOpen(false)}>
                    {c.nav.signIn}
                  </Link>
                </Button>
                <Button className="btn-cyan h-11 w-full rounded-full focus-visible:ring-2 focus-visible:ring-ring" asChild>
                  <Link to="/mini-test" onClick={() => setOpen(false)}>
                    {c.home.ctaMiniTest}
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

      <footer className="section-dark">
        <div className="container py-16">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            <div className="md:col-span-2">
              <img src={lockupWhite} role="img" alt="Cynify" width={150} height={38} className="hidden h-8 w-auto object-contain sm:block" />
              <img src={markWhite} role="img" alt="Cynify" width={32} height={32} className="h-8 w-8 object-contain sm:hidden" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{c.footer.tagline}</p>
              <p className="mt-5 text-sm text-muted-foreground">Ankara, Türkiye</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground/80" data-testid="footer-address">
                {c.contact.address} ·{" "}
                <a
                  href={`tel:${c.contact.phone.replace(/\s+/g, "")}`}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.contact.phone}
                </a>
              </p>
              <a
                href="mailto:hello@cynify.io"
                className="mt-2 inline-block rounded-sm text-sm font-medium text-foreground underline decoration-accent/50 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                hello@cynify.io
              </a>
            </div>
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{c.footer.services}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><Link className="transition-colors hover:text-foreground" to="/egitim">{c.nav.training}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/pricing">{c.nav.pricing}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/ai-governance">{c.nav.aiGovernance}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/compliance">{c.nav.compliance}</Link></li>
                <li>
                  <a
                    className="transition-colors hover:text-foreground"
                    href={sampleReportPath(lang)}
                    download={sampleReportFileName(lang)}
                    aria-label={sampleReportText(lang).aria}
                  >
                    {sampleReportText(lang).footerLink}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{c.footer.company}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><Link className="transition-colors hover:text-foreground" to="/blog">{c.nav.blog}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/webinar">{webinarText(lang).footerLink}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/about">{c.nav.about}</Link></li>
                <li><Link className="transition-colors hover:text-foreground" to="/contact">{c.nav.contact}</Link></li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to={privacyNoticePath(lang)}>
                    {legalFooterLabels[lang].privacyNotice}
                  </Link>
                </li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to={cookiePolicyPath(lang)}>
                    {legalFooterLabels[lang].cookiePolicy}
                  </Link>
                </li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to="/terms">
                    {legalFooterLabels[lang].terms}
                  </Link>
                </li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to="/privacy">
                    {legalFooterLabels[lang].privacy}
                  </Link>
                </li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to="/refunds">
                    {legalFooterLabels[lang].refunds}
                  </Link>
                </li>
                <li>
                  <Link className="transition-colors hover:text-foreground" to={legalInformationPath(lang)}>
                    {legalFooterLabels[lang].legalInformation}
                  </Link>
                </li>
                <li>
                  <CookieSettingsLink />
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-1 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} {c.footer.legal}</span>
            <span>{c.footer.rights}</span>
          </div>
        </div>
      </footer>

      <ChatAssistant />
    </div>
  );
};

export default SiteLayout;