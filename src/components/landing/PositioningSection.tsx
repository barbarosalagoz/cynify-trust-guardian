import { Compass, FileText, ScanSearch } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PositioningSection = () => {
  const { t } = useLanguage();
  const cards = [
    { icon: Compass, key: "a" },
    { icon: FileText, key: "b" },
    { icon: ScanSearch, key: "c" },
  ];
  return (
    <section className="section-padding bg-muted/40">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("positioning.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t("positioning.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("positioning.description")}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {cards.map((c) => (
            <div key={c.key} className="card-elevated p-7">
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <c.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2">{t(`positioning.${c.key}.title`)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(`positioning.${c.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PositioningSection;