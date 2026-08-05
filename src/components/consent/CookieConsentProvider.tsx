import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import copy from "@/i18n/cookie-consent-copy.json";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  buildRecord,
  clearOptionalCookies,
  DENIED_CATEGORIES,
  GRANTED_CATEGORIES,
  readConsent,
  writeConsent,
  type ConsentCategories,
  type ConsentRecord,
} from "@/lib/cookieConsent";

type ConsentCopy = (typeof copy)["en"];

interface CookieConsentValue {
  consent: ConsentRecord | null;
  categories: ConsentCategories;
  bannerVisible: boolean;
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (categories: ConsentCategories) => void;
  copy: ConsentCopy;
}

const CookieConsentContext = createContext<CookieConsentValue | null>(null);

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) throw new Error("useCookieConsent must be used within CookieConsentProvider");
  return ctx;
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [consent, setConsent] = useState<ConsentRecord | null>(() => readConsent());
  const [modalOpen, setModalOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  const activeCopy = (copy as Record<string, ConsentCopy>)[lang] ?? copy.en;

  const persist = useCallback((categories: ConsentCategories) => {
    const record = buildRecord(categories);
    writeConsent(record);
    setConsent(record);
    if (!categories.analytics && !categories.marketing) clearOptionalCookies();
  }, []);

  const openModal = useCallback(() => {
    openerRef.current = (document.activeElement as HTMLElement) ?? null;
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    const opener = openerRef.current;
    if (opener && document.contains(opener)) opener.focus();
  }, []);

  const acceptAll = useCallback(() => {
    persist(GRANTED_CATEGORIES);
    setModalOpen(false);
  }, [persist]);

  const rejectOptional = useCallback(() => {
    persist(DENIED_CATEGORIES);
    clearOptionalCookies();
    setModalOpen(false);
  }, [persist]);

  const savePreferences = useCallback(
    (categories: ConsentCategories) => {
      persist(categories);
      setModalOpen(false);
    },
    [persist],
  );

  // Scroll lock while the modal is open.
  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [modalOpen]);

  const value = useMemo<CookieConsentValue>(
    () => ({
      consent,
      categories: consent?.categories ?? DENIED_CATEGORIES,
      bannerVisible: consent === null,
      modalOpen,
      openModal,
      closeModal,
      acceptAll,
      rejectOptional,
      savePreferences,
      copy: activeCopy,
    }),
    [consent, modalOpen, openModal, closeModal, acceptAll, rejectOptional, savePreferences, activeCopy],
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}