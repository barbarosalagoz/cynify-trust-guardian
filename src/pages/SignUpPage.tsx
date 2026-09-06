import { lockupWhite, markWhite } from "@/assets/brand";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Boxes, ClipboardCheck, FileCheck2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const GovernanceBackdrop = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-[0.10]"
      style={{
        backgroundImage:
          "linear-gradient(to right, hsl(var(--primary-foreground)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary-foreground)) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
        maskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 75%)",
      }}
    />
    <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-cynify-teal/20 blur-3xl" />
    <div className="absolute bottom-[-6rem] right-[-4rem] h-72 w-72 rounded-full bg-cynify-sky/30 blur-3xl" />
  </div>
);

const copy = {
  en: {
    sideHeadline: "A workspace for your assessment; the deliverable is a report",
    sideDescription:
      "Cynify prepares attributed governance reports mapped to the EU AI Act, KVKK and GDPR. Workspace accounts are created by invitation for customers during an engagement; they hold your account and, as features ship, your assessment status.",
    bullets: [
      "Invitation-only during early access",
      "Reports delivered by e-mail within 3 business days",
      "EU AI Act (Articles 4 and 50), KVKK and GDPR mapping",
      "Secure sign-in with password recovery",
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
    sideHeadline: "Değerlendirmeniz için bir çalışma alanı; teslimat bir rapor",
    sideDescription:
      "Cynify, AB Yapay Zekâ Yasası, KVKK ve GDPR ile eşleştirilmiş atıflı yönetişim raporları hazırlar. Çalışma alanı hesapları, bir çalışma süresince müşteriler için davetle oluşturulur; hesabınızı ve özellikler yayınlandıkça değerlendirme durumunuzu tutar.",
    bullets: [
      "Erken erişimde yalnızca davetle",
      "Raporlar 3 iş günü içinde e-postayla teslim edilir",
      "AB Yapay Zekâ Yasası (Madde 4 ve 50), KVKK ve GDPR eşlemesi",
      "Şifre kurtarmalı güvenli giriş",
    ],
    title: "Cynify Çalışma Alanınızı Oluşturun",
    message:
      "Çalışma alanı için self-servis kayıt hazırlanıyor. Erken erişim döneminde yeni çalışma alanları davet ile oluşturulmaktadır.",
    cta: "Çalışma Alanı Erişimi Talep Edin",
    haveAccount: "Zaten hesabınız var mı?",
    signIn: "Giriş yapın",
    backHome: "← Ana sayfaya dön",
  },
} as const;

const bulletIcons = [Boxes, ClipboardCheck, ShieldCheck, FileCheck2];
const frameworks = ["EU AI Act", "KVKK", "GDPR"];

const supportingNote = {
  en: "Existing customers can continue to sign in normally.",
  tr: "Mevcut müşteriler normal şekilde giriş yapmaya devam edebilir.",
} as const;

const SignUpPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background overflow-x-hidden">
      <section className="relative bg-cynify-navy lg:w-1/2 px-6 py-10 sm:px-10 lg:px-14 lg:py-16 flex items-center">
        <GovernanceBackdrop />
        <div className="relative w-full max-w-lg mx-auto lg:mx-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img src={markWhite} role="img" alt="Cynify" width={32} height={32} className="h-8 w-8 shrink-0 object-contain sm:hidden" />
            <img src={lockupWhite} role="img" alt="Cynify" width={150} height={38} className="hidden h-9 w-auto object-contain sm:block" />
            <span className="min-w-0 border-l border-primary-foreground/20 pl-2.5 text-[10px] uppercase tracking-[0.14em] text-primary-foreground/60 sm:pl-3 sm:text-[11px] sm:tracking-[0.16em]">
              Cynify Workspace
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-foreground leading-tight mt-6 lg:mt-10">
            {c.sideHeadline}
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-primary-foreground/70">{c.sideDescription}</p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Frameworks">
            {frameworks.map((f) => (
              <li
                key={f}
                className="rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-3 py-1 text-[11px] font-medium text-primary-foreground/70"
              >
                {f}
              </li>
            ))}
          </ul>

          <ul className="mt-8 hidden lg:grid gap-3">
            {c.bullets.map((b, i) => {
              const Icon = bulletIcons[i] ?? ShieldCheck;
              return (
                <li
                  key={b}
                  className="flex items-center gap-4 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.05] p-4"
                >
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-cynify-teal/15 border border-cynify-teal/25 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-primary-foreground/90">{b}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <main className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-[0_24px_60px_-32px_hsl(var(--cynify-navy)/0.45)]">
            <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center mb-5">
              <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>

            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Cynify Workspace
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-2 mb-3">{c.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{c.message}</p>
            <p className="text-xs text-muted-foreground/80 leading-relaxed mt-3 mb-7">
              {supportingNote[lang] ?? supportingNote.en}
            </p>

            <Button asChild className="w-full h-11 rounded-xl" size="lg">
              <Link to="/contact" className="focus-visible:outline-none">
                {c.cta}
              </Link>
            </Button>
          </div>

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

          <div className="mt-8 lg:hidden">
            <ul className="space-y-2">
              {c.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary/70" aria-hidden="true" />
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
