import { useEffect, useState } from "react";

type Token = { text: string; redact?: boolean };

const LINES: Record<"tr" | "en", Token[][]> = {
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
};

const RedactedLine = ({ lang }: { lang: "tr" | "en" }) => {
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
    <figure className="rounded-2xl border border-primary-foreground/12 bg-primary-foreground/[0.05] p-5 backdrop-blur-sm sm:p-6">
      <figcaption className="mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-primary-foreground/45">
        <span>{lang === "tr" ? "Kurumsal sohbet asistanı" : "Company chat assistant"}</span>
        <span className="flex items-center gap-1.5 normal-case tracking-normal text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {lang === "tr" ? "izleniyor" : "monitored"}
        </span>
      </figcaption>

      <div className="min-h-[96px] rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.06] p-4">
        <p className="text-[15px] leading-relaxed text-primary-foreground/90 md:text-base">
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

      <p className="mt-3 text-xs text-primary-foreground/55">
        {lang === "tr"
          ? "Kişisel veri isteme girdiği anda bir işleme faaliyeti başlar."
          : "The moment personal data enters a prompt, processing has started."}
      </p>
      <span className="sr-only">
        {lang === "tr"
          ? "Örnek gösterim: bir istem içindeki kişisel veriler karartılıyor."
          : "Illustration: personal data inside a prompt being redacted."}
      </span>
    </figure>
  );
};

export default RedactedLine;