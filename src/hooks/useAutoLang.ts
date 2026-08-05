import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Auto-switches language based on URL prefix.
 * /tr/* routes → Turkish, all others → English.
 */
export function useAutoLang() {
  const { pathname } = useLocation();
  const { lang, setLang } = useLanguage();

  useEffect(() => {
    const shouldBeTr = pathname.startsWith("/tr/") || pathname === "/tr";
    if (shouldBeTr && lang !== "tr") setLang("tr");
    else if (!shouldBeTr && lang === "tr") setLang("en");
  }, [pathname, lang, setLang]);
}
