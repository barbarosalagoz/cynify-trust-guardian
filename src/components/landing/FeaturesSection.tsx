import { Shield, FileText, Users, ClipboardCheck, Clock, AlertCircle, Building2, BarChart3, Upload, Lock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const featureKeys = [
  { icon: Upload, key: "intake" },
  { icon: FileText, key: "vault" },
  { icon: ClipboardCheck, key: "consent" },
  { icon: Clock, key: "retention" },
  { icon: AlertCircle, key: "incident" },
  { icon: Building2, key: "vendor" },
  { icon: Shield, key: "evidence" },
  { icon: BarChart3, key: "readiness" },
  { icon: Users, key: "roles" },
  { icon: Lock, key: "security" },
];

const FeaturesSection = () => {
  const { t } = useLanguage();

  return (
    <section id="solution" className="section-padding section-dark">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("features.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("features.title")}
          </h2>
          <p className="text-muted-foreground text-lg">
            {t("features.description")}
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {featureKeys.slice(0, 6).map((f, i) => (
            <div key={i} className="card-elevated p-5 text-center group">
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-sm mb-1.5">{t(`features.items.${f.key}.title`)}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{t(`features.items.${f.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
