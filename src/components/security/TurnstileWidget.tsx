import { useEffect, useRef, useState } from "react";

type TurnstileTheme = "light" | "dark" | "auto";
type TurnstileSize = "normal" | "compact";

type TurnstileRenderOptions = {
  sitekey: string;
  action: string;
  theme: TurnstileTheme;
  size: TurnstileSize;
  appearance: "always" | "execute" | "interaction-only";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
  "timeout-callback": () => void;
};

type TurnstileApi = {
  render: (
    container: HTMLElement | string,
    options: TurnstileRenderOptions,
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __cynifyTurnstileLoader?: Promise<void>;
  }
}

const SCRIPT_ID = "cloudflare-turnstile-script";
const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Turnstile site keys are public by design (safe to ship in client bundles).
// Literal fallback mirrors src/integrations/supabase/db.ts's pattern: keeps
// the widget from silently sitting in its "error" state at module init when
// the build environment does not inline VITE_TURNSTILE_SITE_KEY.
const FALLBACK_SITE_KEY = "0x4AAAAAAEIonHAQu0bjdBGa";

function loadTurnstile(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("turnstile_browser_required"));
  }

  if (window.turnstile) return Promise.resolve();
  if (window.__cynifyTurnstileLoader) {
    return window.__cynifyTurnstileLoader;
  }

  window.__cynifyTurnstileLoader = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(
      SCRIPT_ID,
    ) as HTMLScriptElement | null;

    const waitForApi = () => {
      if (window.turnstile) {
        resolve();
        return;
      }

      let attempts = 0;
      const timer = window.setInterval(() => {
        attempts += 1;
        if (window.turnstile) {
          window.clearInterval(timer);
          resolve();
        } else if (attempts >= 100) {
          window.clearInterval(timer);
          reject(new Error("turnstile_load_timeout"));
        }
      }, 50);
    };

    if (existing) {
      if (window.turnstile) resolve();
      else {
        existing.addEventListener("load", waitForApi, { once: true });
        existing.addEventListener(
          "error",
          () => reject(new Error("turnstile_load_failed")),
          { once: true },
        );
        waitForApi();
      }
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = waitForApi;
    script.onerror = () => reject(new Error("turnstile_load_failed"));
    document.head.appendChild(script);
  });

  return window.__cynifyTurnstileLoader;
}

export function getTurnstileMessage(lang?: string): string {
  const normalized =
    lang?.toLowerCase() ??
    (typeof document !== "undefined"
      ? document.documentElement.lang.toLowerCase()
      : "en");

  if (normalized.startsWith("tr")) {
    return "Lütfen güvenlik doğrulamasının tamamlanmasını bekleyin.";
  }
  if (normalized.startsWith("fr")) {
    return "Veuillez attendre la fin de la vérification de sécurité.";
  }
  return "Please wait for the security verification to complete.";
}

type TurnstileWidgetProps = {
  action: "demo_request" | "site_chat";
  onTokenChange: (token: string | null) => void;
  resetKey?: number;
  theme?: TurnstileTheme;
  compact?: boolean;
  className?: string;
  lang?: string;
};

const TurnstileWidget = ({
  action,
  onTokenChange,
  resetKey = 0,
  theme = "auto",
  compact = false,
  className = "",
  lang,
}: TurnstileWidgetProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onTokenChange);
  const widgetIdRef = useRef<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    callbackRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    let cancelled = false;
    const siteKey =
      import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || FALLBACK_SITE_KEY;

    callbackRef.current(null);
    setStatus("loading");

    if (!siteKey) {
      setStatus("error");
      return;
    }

    const renderWidget = async () => {
      try {
        await loadTurnstile();
        if (cancelled || !containerRef.current || !window.turnstile) return;

        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // The widget may already have been removed by a previous render.
          }
          widgetIdRef.current = null;
        }

        containerRef.current.replaceChildren();

        const widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme,
          size: compact ? "compact" : "normal",
          appearance: "interaction-only",
          callback: (token) => {
            if (cancelled) return;
            callbackRef.current(token);
            setStatus("ready");
          },
          "expired-callback": () => {
            if (cancelled) return;
            callbackRef.current(null);
            setStatus("loading");
          },
          "error-callback": () => {
            if (cancelled) return;
            callbackRef.current(null);
            setStatus("error");
          },
          "timeout-callback": () => {
            if (cancelled) return;
            callbackRef.current(null);
            setStatus("error");
          },
        });

        widgetIdRef.current = widgetId;
      } catch {
        if (cancelled) return;
        callbackRef.current(null);
        setStatus("error");
      }
    };

    void renderWidget();

    return () => {
      cancelled = true;
      callbackRef.current(null);

      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup failures.
        }
      }
      widgetIdRef.current = null;
    };
  }, [action, compact, resetKey, theme]);

  return (
    <div className={className}>
      <div
        ref={containerRef}
        aria-label="Cloudflare Turnstile security verification"
        className="min-h-[1px]"
      />
      {status === "loading" && (
        <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
          {getTurnstileMessage(lang)}
        </p>
      )}
      {status === "error" && (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {lang?.startsWith("tr")
            ? "Güvenlik doğrulaması yüklenemedi. Sayfayı yenileyip tekrar deneyin."
            : lang?.startsWith("fr")
              ? "La vérification de sécurité n’a pas pu être chargée. Actualisez la page."
              : "Security verification could not load. Refresh the page and try again."}
        </p>
      )}
    </div>
  );
};

export default TurnstileWidget;
