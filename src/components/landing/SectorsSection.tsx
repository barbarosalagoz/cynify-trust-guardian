import { HeartPulse, Cloud, Factory, Briefcase, Building2, Layers } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const items = [
  { icon: HeartPulse, key: "health" },
  { icon: Cloud, key: "digital" },
  { icon: Factory, key: "manufacturing" },
  { icon: Briefcase, key: "professional" },
  { icon: Building2, key: "critical" },
  { icon: Layers, key: "sme" },
];

const SectorsSection = () => {
  const { t } = useLanguage();
  return (
    <section id="sectors" className="section-padding bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("sectors.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t("sectors.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("sectors.description")}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {items.map((s) => (
            <div key={s.key} className="card-elevated p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-sm leading-snug">{t(`sectors.items.${s.key}`)}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectorsSection;