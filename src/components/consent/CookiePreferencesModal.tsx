import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import CookieCategoryToggle from "./CookieCategoryToggle";
import { useCookieConsent } from "./CookieConsentProvider";
import { OPTIONAL_CATEGORIES, type ConsentCategories } from "@/lib/cookieConsent";
import { X } from "lucide-react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const CookiePreferencesModal = () => {
  const { modalOpen, closeModal, categories, savePreferences, acceptAll, rejectOptional, copy } = useCookieConsent();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<ConsentCategories>(categories);

  useEffect(() => {
    if (modalOpen) setDraft(categories);
  }, [modalOpen, categories]);

  useEffect(() => {
    if (!modalOpen) return;
    const node = dialogRef.current;
    node?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, closeModal]);

  if (!modalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-foreground/50 p-0 sm:items-center sm:p-6">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-modal-title"
        aria-describedby="cookie-modal-desc"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-background p-6 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="cookie-modal-title" className="font-display text-xl font-bold text-foreground">
            {copy.modal.title}
          </h2>
          <button
            type="button"
            onClick={closeModal}
            aria-label={copy.modal.close}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p id="cookie-modal-desc" className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {copy.modal.description}
        </p>

        <div className="mt-5 space-y-3">
          <CookieCategoryToggle
            id="cookie-cat-necessary"
            title={copy.modal.categories.necessary.title}
            description={copy.modal.categories.necessary.desc}
            checked
            disabled
            stateLabel={copy.modal.required}
          />
          {OPTIONAL_CATEGORIES.map((key) => (
            <CookieCategoryToggle
              key={key}
              id={`cookie-cat-${key}`}
              title={copy.modal.categories[key].title}
              description={copy.modal.categories[key].desc}
              checked={draft[key]}
              stateLabel={draft[key] ? copy.modal.on : copy.modal.off}
              onChange={(v) => setDraft((d) => ({ ...d, [key]: v }))}
            />
          ))}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{copy.modal.inactiveNote}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{copy.modal.versionNote}</p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button className="btn-cyan h-11 flex-1 rounded-full" onClick={() => savePreferences(draft)}>
            {copy.modal.save}
          </Button>
          <Button variant="outline" className="h-11 flex-1 rounded-full" onClick={acceptAll}>
            {copy.modal.acceptAll}
          </Button>
          <Button variant="outline" className="h-11 flex-1 rounded-full" onClick={rejectOptional}>
            {copy.modal.rejectOptional}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookiePreferencesModal;