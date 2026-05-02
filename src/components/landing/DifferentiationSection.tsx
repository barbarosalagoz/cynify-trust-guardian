import { Settings2, Eye, ShieldCheck, TrendingUp } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const cards = [
  { icon: Settings2, key: "a" },
  { icon: Eye, key: "b" },
  { icon: ShieldCheck, key: "c" },
  { icon: TrendingUp, key: "d" },
];

const DifferentiationSection = () => {
  const { t } = useLanguage();
  return (
    <section className="section-padding bg-muted/40">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("differentiation.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t("differentiation.title")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {cards.map((c) => (
            <div key={c.key} className="card-elevated p-6">
              <div className="h-10 w-10 rounded-lg bg-accent/15 flex items-center justify-center mb-4">
                <c.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2 text-sm">{t(`differentiation.cards.${c.key}.title`)}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{t(`differentiation.cards.${c.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DifferentiationSection;