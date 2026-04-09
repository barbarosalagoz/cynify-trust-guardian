import {
  Users, FileText, ClipboardCheck, ArrowRightLeft, Clock,
  AlertTriangle, Building2, Shield, BarChart3, FileBarChart,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const moduleKeys = [
  { icon: Users, key: "intake" },
  { icon: FileText, key: "documents" },
  { icon: ClipboardCheck, key: "consent" },
  { icon: ArrowRightLeft, key: "status" },
  { icon: Clock, key: "retention" },
  { icon: AlertTriangle, key: "incident" },
  { icon: Building2, key: "vendor" },
  { icon: Shield, key: "evidence" },
  { icon: BarChart3, key: "readiness" },
  { icon: FileBarChart, key: "reports" },
];

const ModulesSection = () => {
  const { t } = useLanguage();

  return (
    <section id="modules" className="section-padding bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("modules.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("modules.title")}
          </h2>
          <p className="text-muted-foreground text-lg">
            {t("modules.description")}
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-5 max-w-5xl mx-auto">
          {moduleKeys.map((m, i) => (
            <div key={i} className="card-elevated p-6 flex items-start gap-4 group">
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                <m.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold text-foreground mb-1">{t(`modules.items.${m.key}.title`)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(`modules.items.${m.key}.desc`)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ModulesSection;
