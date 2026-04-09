import { AlertTriangle, MessageSquare, FolderOpen, Eye, Clock, FileWarning } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const problemKeys = [
  { icon: MessageSquare, key: "whatsapp" },
  { icon: FolderOpen, key: "scattered" },
  { icon: Eye, key: "noAccess" },
  { icon: Clock, key: "noRetention" },
  { icon: FileWarning, key: "noAudit" },
  { icon: AlertTriangle, key: "noIncident" },
];

const ProblemSection = () => {
  const { t } = useLanguage();

  return (
    <section className="section-padding bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("problem.label")}</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("problem.title")}
          </h2>
          <p className="text-muted-foreground text-lg">
            {t("problem.description")}
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problemKeys.map((p, i) => (
            <div key={i} className="card-elevated p-6 group">
              <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center mb-4 group-hover:bg-destructive/20 transition-colors">
                <p.icon className="h-5 w-5 text-destructive" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2">{t(`problem.items.${p.key}.title`)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(`problem.items.${p.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
