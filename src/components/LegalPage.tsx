import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";

const LegalPage = ({
  prefix,
  sections,
}: {
  prefix: string;
  sections: { type: "intro" | "section" | "list"; titleKey?: string; descKey?: string; listKeys?: string[] }[];
}) => {
  const { t } = useLanguage();
  useAutoLang();

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNav />
      <main className="flex-1 pt-32 pb-20">
        <div className="container max-w-3xl">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            {t(`${prefix}.title`)}
          </h1>
          <p className="text-sm text-muted-foreground mb-8">{t(`${prefix}.lastUpdated`)}</p>
          {sections.map((s, i) => {
            if (s.type === "intro") {
              return (
                <p key={i} className="text-muted-foreground leading-relaxed mb-8">
                  {t(`${prefix}.intro`)}
                </p>
              );
            }
            return (
              <div key={i} className="mb-8">
                {s.titleKey && (
                  <h2 className="font-display text-lg font-semibold text-foreground mb-3">
                    {t(`${prefix}.${s.titleKey}`)}
                  </h2>
                )}
                {s.descKey && (
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    {t(`${prefix}.${s.descKey}`)}
                  </p>
                )}
                {s.listKeys && (
                  <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
                    {s.listKeys.map((k) => (
                      <li key={k}>{t(`${prefix}.${k}`)}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <ComplianceFooter />
    </div>
  );
};

export default LegalPage;
