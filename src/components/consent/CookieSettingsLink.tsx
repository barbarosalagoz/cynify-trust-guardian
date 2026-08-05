import { useCookieConsent } from "./CookieConsentProvider";
import { useLanguage } from "@/contexts/LanguageContext";
import { legalFooterLabels } from "@/lib/legalRoutes";

const CookieSettingsLink = ({ className }: { className?: string }) => {
  const { openModal } = useCookieConsent();
  const { lang } = useLanguage();
  return (
    <button
      type="button"
      onClick={openModal}
      className={
        className ??
        "rounded-sm text-left transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      }
    >
      {legalFooterLabels[lang].cookieSettings}
    </button>
  );
};

export default CookieSettingsLink;