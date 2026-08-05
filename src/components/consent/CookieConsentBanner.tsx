import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCookieConsent } from "./CookieConsentProvider";
import { cookiePolicyPath } from "@/lib/legalRoutes";

const CookieConsentBanner = () => {
  const { bannerVisible, acceptAll, rejectOptional, openModal, copy } = useCookieConsent();
  const { lang } = useLanguage();

  if (!bannerVisible) return null;

  return (
    <div
      role="region"
      aria-label={copy.banner.regionLabel}
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-border bg-background/98 backdrop-blur-md shadow-[0_-8px_30px_-20px_hsl(226_37%_14%/0.6)]"
    >
      <div className="container flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-sm font-semibold text-foreground">{copy.banner.title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {copy.banner.body}{" "}
            <Link
              to={cookiePolicyPath(lang)}
              className="rounded-sm font-medium text-foreground underline decoration-accent/60 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy.banner.policyLink}
            </Link>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
          <Button className="btn-cyan h-11 rounded-full px-5" onClick={acceptAll}>
            {copy.banner.acceptAll}
          </Button>
          <Button variant="outline" className="h-11 rounded-full px-5" onClick={rejectOptional}>
            {copy.banner.rejectOptional}
          </Button>
          <Button variant="ghost" className="h-11 rounded-full px-5 underline underline-offset-4" onClick={openModal}>
            {copy.banner.customise}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;