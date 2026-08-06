import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import logoCynify from "@/assets/logo-cynify.svg";

const copy = {
  en: {
    sideHeadline: "Build evidence-backed AI governance from one workspace",
    sideDescription:
      "Inventory AI systems, run governance assessments, collect evidence, manage findings and prepare defensible reports mapped to the EU AI Act, KVKK and GDPR.",
    bullets: [
      "AI systems inventory and ownership",
      "Governance assessments and control mapping",
      "Evidence, findings and remediation",
      "Versioned reports and audit trail",
    ],
    title: "Create your Cynify Workspace",
    message:
      "Workspace self-registration is being prepared. During early access, new workspaces are created by invitation.",
    cta: "Request Workspace Access",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
    backHome: "← Back to homepage",
  },
  tr: {
    sideHeadline: "Kanıta dayalı AI yönetişimini tek çalışma alanından kurun",
    sideDescription:
      "AI sistemlerinizi envanterleyin, yönetişim değerlendirmeleri yürütün, kanıt toplayın, bulguları yönetin ve AB AI Yasası, KVKK ve GDPR ile eşleştirilmiş savunulabilir raporlar hazırlayın.",
    bullets: [
      "AI sistem envanteri ve sahiplik",
      "Yönetişim değerlendirmeleri ve kontrol eşleştirme",
      "Kanıt, bulgular ve düzeltici aksiyonlar",
      "Sürümlenmiş raporlar ve denetim izi",
    ],
    title: "Cynify Çalışma Alanınızı Oluşturun",
    message:
      "Çalışma alanı için self-servis kayıt hazırlanıyor. Erken erişim döneminde yeni çalışma alanları davet ile oluşturulmaktadır.",
    cta: "Çalışma Alanı Erişimi Talep Edin",
    haveAccount: "Zaten hesabınız var mı?",
    signIn: "Giriş yapın",
    backHome: "← Ana sayfaya dön",
  },
  fr: {
    sideHeadline: "Construisez une gouvernance de l'IA fondée sur des preuves, depuis un seul espace de travail",
    sideDescription:
      "Inventoriez vos systèmes d'IA, réalisez des évaluations de gouvernance, collectez des preuves, gérez les constats et préparez des rapports défendables alignés sur le règlement européen sur l'IA, la KVKK et le RGPD.",
    bullets: [
      "Inventaire des systèmes d'IA et responsabilités",
      "Évaluations de gouvernance et cartographie des contrôles",
      "Preuves, constats et remédiation",
      "Rapports versionnés et piste d'audit",
    ],
    title: "Créez votre espace de travail Cynify",
    message:
      "L'inscription autonome à un espace de travail est en préparation. Pendant l'accès anticipé, les nouveaux espaces de travail sont créés sur invitation.",
    cta: "Demander l'accès à un espace de travail",
    haveAccount: "Vous avez déjà un compte ?",
    signIn: "Se connecter",
    backHome: "← Retour à l'accueil",
  },
} as const;

const SignUpPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden items-center justify-center p-16">
        <div className="absolute inset-0 opacity-10" aria-hidden="true">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-20 right-20 w-56 h-56 rounded-full bg-primary blur-3xl" />
        </div>

        <div className="relative max-w-md">
          <img src={logoCynify} alt="Cynify" className="h-[72px] w-auto mb-10 object-contain" />
          <h1 className="font-display text-3xl font-bold text-primary-foreground leading-tight mb-4">
            {c.sideHeadline}
          </h1>
          <p className="text-primary-foreground/70 leading-relaxed">{c.sideDescription}</p>
          <ul className="mt-10 space-y-3">
            {c.bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm text-primary-foreground/80">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-foreground/60" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <img src={logoCynify} alt="Cynify" className="h-[52px] w-auto object-contain" />
          </div>

          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>

          <h2 className="font-display text-2xl font-bold text-foreground mb-2">{c.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-8">{c.message}</p>

          <Button asChild className="w-full" size="lg">
            <Link to="/contact" className="focus-visible:outline-none">
              {c.cta}
            </Link>
          </Button>

          <p className="text-xs text-center mt-6 text-muted-foreground">
            {c.haveAccount}{" "}
            <Link
              to="/login"
              className="text-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {c.signIn}
            </Link>
          </p>
          <p className="text-xs text-center mt-2">
            <Link
              to="/"
              className="text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {c.backHome}
            </Link>
          </p>

          <div className="mt-10 lg:hidden">
            <ul className="space-y-2">
              {c.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary/70" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SignUpPage;
