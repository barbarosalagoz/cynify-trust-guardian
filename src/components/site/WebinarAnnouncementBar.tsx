import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isWebinarPromotable, webinarConfig, webinarDismissKey, webinarText } from "@/lib/webinar";

/** Compact site-wide webinar bar. Purely presentational; dismissal is session-only UI state. */
const WebinarAnnouncementBar = () => {
  const { lang } = useLanguage();
  const t = webinarText(lang);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(webinarDismissKey) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (dismissed || !isWebinarPromotable()) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(webinarDismissKey, "1");
    } catch {
      /* session storage unavailable — hide for this render only */
    }
    setDismissed(true);
  };

  return (
    <div className="w-full border-b border-accent/40 bg-[hsl(var(--cynify-navy))] text-primary-foreground">
      <div className="container flex min-h-[36px] items-center gap-3 py-1.5 md:min-h-[40px]">
        <p className="min-w-0 flex-1 truncate text-[12.5px] leading-snug text-primary-foreground/85 md:text-[13px]">
          {t.announcement}
        </p>
        <a
          href={webinarConfig.registrationUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.ctaRegisterAria}
          className="shrink-0 rounded-sm text-[12.5px] font-semibold text-accent underline underline-offset-4 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-[13px]"
        >
          → {t.announcementCta}
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.announcementClose}
          className="shrink-0 rounded-full p-1 text-primary-foreground/70 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default WebinarAnnouncementBar;
