import { useLanguage } from "@/contexts/LanguageContext";
import { MessageSquare, FolderUp, Building2, HeartPulse } from "lucide-react";

const steps = [
  { icon: MessageSquare, key: "s1" },
  { icon: FolderUp, key: "s2" },
  { icon: Building2, key: "s3" },
  { icon: HeartPulse, key: "s4" },
];

const UseCaseSection = () => {
  const { t } = useLanguage();
  return (
    <section id="use-case" className="section-padding bg-muted/40">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("useCase.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t("useCase.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("useCase.description")}</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {steps.map((s) => (
            <div key={s.key} className="card-elevated p-6 relative">
              <span className="text-xs font-semibold tracking-[0.18em] text-primary/70">
                {t(`useCase.steps.${s.key}.num`)}
              </span>
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center my-4">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-1.5">
                {t(`useCase.steps.${s.key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(`useCase.steps.${s.key}.desc`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UseCaseSection;