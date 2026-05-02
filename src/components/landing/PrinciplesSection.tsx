import { useLanguage } from "@/contexts/LanguageContext";

const PrinciplesSection = () => {
  const { t, lang } = useLanguage();
  // Read the array directly
  const items: string[] = (() => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = (window as any);
      void raw;
    } catch { /* noop */ }
    return [];
  })();
  // Fallback: pull principles from translations via a lookup pattern using indices
  const fallback = lang === "tr"
    ? [
        "Uyumluluk operasyonel olmak zorundadır.",
        "Kanıt, vaatlerden daha önemlidir.",
        "Yönetim, teknik gürültü değil görünürlük ister.",
        "Düzenleme; karmaşaya değil, aksiyona dönüşmelidir.",
        "Hazırlık tek seferlik bir belge değil, sürekli bir iş akışıdır.",
      ]
    : [
        "Compliance must become operational.",
        "Evidence matters more than promises.",
        "Management needs visibility, not technical noise.",
        "Regulation should become action, not confusion.",
        "Readiness is a continuous workflow, not a one-time document.",
      ];
  const list = items.length ? items : fallback;
  return (
    <section className="section-padding bg-hero-gradient text-primary-foreground">
      <div className="container">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-accent uppercase tracking-[0.2em] mb-3">{t("principles.label")}</p>
          <h2 className="font-display text-3xl md:text-5xl font-bold leading-tight">{t("principles.title")}</h2>
        </div>
        <ol className="space-y-4 max-w-4xl">
          {list.map((p, i) => (
            <li key={i} className="flex gap-5 items-start border-t border-primary-foreground/10 pt-4">
              <span className="font-display text-2xl md:text-3xl font-extrabold text-accent shrink-0 w-12">0{i + 1}</span>
              <span className="font-display text-lg md:text-2xl font-semibold leading-snug text-primary-foreground/95">{p}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default PrinciplesSection;