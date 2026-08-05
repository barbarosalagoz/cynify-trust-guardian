import { useEffect, useState } from "react";

type Token = { text: string; redact?: boolean };

const LINES: Record<"tr" | "en" | "fr", Token[][]> = {
  tr: [
    [
      { text: "Bu müşteri için özet çıkar: " },
      { text: "Ayşe Yıldırım", redact: true },
      { text: ", telefon " },
      { text: "+90 532 118 44 07", redact: true },
    ],
    [
      { text: "Şu sözleşmeyi sadeleştir — taraf: " },
      { text: "Klinik Vista Ltd.", redact: true },
      { text: ", vergi no " },
      { text: "4471908245", redact: true },
    ],
    [
      { text: "Bu başvuruyu değerlendir: " },
      { text: "Mehmet Aras", redact: true },
      { text: ", TC " },
      { text: "12345678901", redact: true },
    ],
  ],
  en: [
    [
      { text: "Summarise this customer for me: " },
      { text: "Ayşe Yıldırım", redact: true },
      { text: ", phone " },
      { text: "+90 532 118 44 07", redact: true },
    ],
    [
      { text: "Simplify this contract — party: " },
      { text: "Klinik Vista Ltd.", redact: true },
      { text: ", tax no " },
      { text: "4471908245", redact: true },
    ],
    [
      { text: "Review this application: " },
      { text: "Mehmet Aras", redact: true },
      { text: ", ID " },
      { text: "12345678901", redact: true },
    ],
  ],
  fr: [
    [
      { text: "Fais-moi une synthèse sur ce client : " },
      { text: "Ayşe Yıldırım", redact: true },
      { text: ", téléphone " },
      { text: "+90 532 118 44 07", redact: true },
    ],
    [
      { text: "Simplifie ce contrat — partie : " },
      { text: "Klinik Vista Ltd.", redact: true },
      { text: ", n° fiscal " },
      { text: "4471908245", redact: true },
    ],
    [
      { text: "Évalue cette candidature : " },
      { text: "Mehmet Aras", redact: true },
      { text: ", n° d'identité " },
      { text: "12345678901", redact: true },
    ],
  ],
};

const RedactedLine = ({ lang }: { lang: "tr" | "en" | "fr" }) => {
  const lines = LINES[lang];
  const [index, setIndex] = useState(0);
  const [redacted, setRedacted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setRedacted(true);
      return;
    }
    setRedacted(false);
    const hide = window.setTimeout(() => setRedacted(true), 2200);
    const next = window.setTimeout(() => setIndex((i) => (i + 1) % lines.length), 6800);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(next);
    };
  }, [index, reduced, lines.length]);

  const line = lines[index];

  return (
    <figure className="relative rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-5 shadow-glow backdrop-blur-md sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 -top-px h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
      />
      <figcaption className="mb-4 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-primary-foreground/50">
        <span>{lang === "tr" ? "Kurumsal sohbet asistanı" : lang === "fr" ? "Assistant conversationnel d'entreprise" : "Company chat assistant"}</span>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 normal-case tracking-normal text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {lang === "tr" ? "izleniyor" : lang === "fr" ? "sous surveillance" : "monitored"}
        </span>
      </figcaption>

      <div className="min-h-[112px] rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.08] p-4 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06)] sm:p-5">
        <p className="text-[15px] leading-[1.8] text-primary-foreground/90 md:text-base">
          {line.map((tok, i) =>
            tok.redact ? (
              <span key={i} className="relative inline-block rounded-[3px] px-0.5 align-baseline">
                <span className={`transition-opacity duration-500 ${redacted ? "opacity-0" : "opacity-100"}`}>{tok.text}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-[2px] left-0 w-full origin-left rounded-[3px] bg-primary-foreground/85 transition-transform duration-[1100ms] ease-out"
                  style={{ transform: redacted ? "scaleX(1)" : "scaleX(0)" }}
                />
              </span>
            ) : (
              <span key={i}>{tok.text}</span>
            ),
          )}
        </p>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-primary-foreground/60">
        {lang === "tr"
          ? "Kişisel veri isteme girdiği anda bir işleme faaliyeti başlar."
          : lang === "fr"
            ? "Dès qu'une donnée personnelle entre dans une requête, le traitement a commencé."
            : "The moment personal data enters a prompt, processing has started."}
      </p>
      <span className="sr-only">
        {lang === "tr"
          ? "Örnek gösterim: bir istem içindeki kişisel veriler karartılıyor."
          : lang === "fr"
            ? "Illustration : des données personnelles masquées à l'intérieur d'une requête."
            : "Illustration: personal data inside a prompt being redacted."}
      </span>
    </figure>
  );
};

export default RedactedLine;