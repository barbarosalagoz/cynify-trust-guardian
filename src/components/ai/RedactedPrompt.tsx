import { useEffect, useState } from "react";

type Token = { text: string; redact?: boolean };

const LINES: Record<"en" | "tr", Token[][]> = {
  en: [
    [
      { text: "Summarise this patient file for " },
      { text: "Ayşe Yıldırım", redact: true },
      { text: ", phone " },
      { text: "+90 532 118 44 07", redact: true },
    ],
    [
      { text: "Draft an invoice for " },
      { text: "Klinik Vista Ltd.", redact: true },
      { text: " — ID " },
      { text: "TR-4471-9082", redact: true },
    ],
  ],
  tr: [
    [
      { text: "Şu hastanın dosyasını özetle: " },
      { text: "Ayşe Yıldırım", redact: true },
      { text: ", telefon " },
      { text: "+90 532 118 44 07", redact: true },
    ],
    [
      { text: "Şu firmaya fatura taslağı hazırla: " },
      { text: "Klinik Vista Ltd.", redact: true },
      { text: " — kimlik " },
      { text: "TR-4471-9082", redact: true },
    ],
  ],
};

const RedactedPrompt = ({ lang = "en" }: { lang?: "en" | "tr" }) => {
  const lines = LINES[lang];
  const [index, setIndex] = useState(0);
  const [redacted, setRedacted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setRedacted(true);
      return;
    }
    setRedacted(false);
    const hide = window.setTimeout(() => setRedacted(true), 1600);
    const next = window.setTimeout(() => setIndex((i) => (i + 1) % lines.length), 5200);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(next);
    };
  }, [index, reduced, lines.length]);

  const line = lines[index];

  return (
    <div className="rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.05] backdrop-blur-sm p-5 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] uppercase tracking-[0.18em] text-primary-foreground/45">
          {lang === "tr" ? "Kurumsal sohbet asistanı" : "Company chat assistant"}
        </p>
        <span className="flex items-center gap-1.5 text-[10px] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {lang === "tr" ? "izleniyor" : "monitored"}
        </span>
      </div>

      <div
        className="rounded-xl bg-primary-foreground/[0.06] border border-primary-foreground/10 p-4 min-h-[104px]"
        aria-live="off"
      >
        <p className="text-sm md:text-[15px] leading-relaxed text-primary-foreground/85">
          {line.map((tok, i) =>
            tok.redact ? (
              <span
                key={i}
                className="relative inline-block align-baseline rounded-[3px] px-0.5"
              >
                <span
                  className={
                    redacted
                      ? "opacity-0 transition-opacity duration-300"
                      : "opacity-100 transition-opacity duration-300"
                  }
                >
                  {tok.text}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-[2px] left-0 rounded-[3px] bg-primary-foreground/85 origin-left transition-transform duration-700 ease-out"
                  style={{
                    width: "100%",
                    transform: redacted ? "scaleX(1)" : "scaleX(0)",
                  }}
                />
              </span>
            ) : (
              <span key={i}>{tok.text}</span>
            ),
          )}
        </p>
      </div>

      <p className="text-[11px] text-primary-foreground/55 mt-3">
        {lang === "tr"
          ? "Kişisel veriler istemden çıkarılır, olay kaydı tutulur."
          : "Personal data is stripped from the prompt and the event is logged."}
      </p>
      <span className="sr-only">
        {lang === "tr"
          ? "Örnek: bir istem içindeki kişisel veriler karartılıyor."
          : "Illustration: personal data inside a prompt being redacted."}
      </span>
    </div>
  );
};

export default RedactedPrompt;
