import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/landing/LanguageSwitcher";
import { lockupNavy } from "@/assets/brand";

const LandingNav = () => {
  const { t, lang } = useLanguage();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
      <div className="container flex items-center justify-between h-[72px] gap-6">
        <Link to="/" className="flex shrink-0 items-center">
          <img src={lockupNavy} role="img" alt="Cynify" className="h-[44px] w-auto object-contain" />
        </Link>

        <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-muted-foreground">
          <Link
            to={lang === "tr" ? "/tr/ai-yonetisimi" : "/ai-governance"}
            className="text-foreground font-semibold hover:text-primary transition-colors"
          >
            {lang === "tr" ? "Yapay zekâ yönetişimi" : "AI governance"}
          </Link>
          <a href="/#solution" className="hover:text-foreground transition-colors">{t("nav.platform")}</a>
          <a href="/#how-it-works" className="hover:text-foreground transition-colors">{t("nav.readiness")}</a>
          <a href="/#modules" className="hover:text-foreground transition-colors">{t("nav.modules")}</a>
          <a href="/#sectors" className="hover:text-foreground transition-colors">{t("nav.sectors")}</a>
          <Link to="/pricing" className="hover:text-foreground transition-colors">{t("nav.pricing")}</Link>
          <Link to="/blog" className="hover:text-foreground transition-colors">{t("nav.blog")}</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">{t("nav.contact")}</Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher />
          <Button variant="ghost" size="sm" asChild>
            <Link to="/login">{t("nav.signIn")}</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to={lang === "tr" ? "/tr/demo" : "/demo"}>{t("nav.requestDemo")}</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default LandingNav;
