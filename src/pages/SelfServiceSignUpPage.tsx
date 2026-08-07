import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Boxes, ShieldCheck, FileCheck2, CheckCircle2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import lockupWhite from "@/assets/cynify_lockup_white.png.asset.json";
import markWhite from "@/assets/cynify_mark_white.png.asset.json";

/**
 * Self-service signup UI foundation.
 * DORMANT: intentionally not wired to any public route yet. Activation happens
 * once authenticated /app routing enforces organisation membership + onboarding.
 */

interface Copy {
  kicker: string;
  sideText: string;
  featureInventory: string;
  featureInventoryDesc: string;
  featureEvidence: string;
  featureEvidenceDesc: string;
  featureReports: string;
  featureReportsDesc: string;
  title: string;
  subtitle: string;
  fullName: string;
  fullNamePlaceholder: string;
  email: string;
  password: string;
  confirmPassword: string;
  showPassword: string;
  hidePassword: string;
  submit: string;
  submitting: string;
  noEvidence: string;
  haveAccount: string;
  signIn: string;
  backToHome: string;
  errNameRequired: string;
  errEmailRequired: string;
  errEmailInvalid: string;
  errPasswordRequired: string;
  errConfirmRequired: string;
  errMismatch: string;
  pendingTitle: string;
  pendingBody: string;
  createdTitle: string;
  createdBody: string;
}

const COPY: Record<Language, Copy> = {
  tr: {
    kicker: "Cynify AI Yönetişim Çalışma Alanı",
    sideText:
      "Kuruluşunuzdaki yapay zekâ sistemlerini görünür kılın, kontrolleri kanıtla ilişkilendirin ve incelemeye hazır raporlar üretin.",
    featureInventory: "Yapay Zekâ Sistem Envanteri",
    featureInventoryDesc: "Hangi sistemlerin kullanıldığını, sahiplerini ve riskin nerede olduğunu görün.",
    featureEvidence: "Kanıta Dayalı Kontroller",
    featureEvidenceDesc: "Politikaları, incelemeleri ve sözleşmeleri kontrollerle ilişkilendirin.",
    featureReports: "İncelemeye Hazır Raporlar",
    featureReportsDesc: "Değerlendirme ve bulguları sürümlenmiş raporlara dönüştürün.",
    title: "Hesap oluşturun",
    subtitle: "Çalışma alanı kurulumu hesabınız oluşturulduktan sonra devam eder.",
    fullName: "Ad soyad",
    fullNamePlaceholder: "Ad Soyad",
    email: "Kurumsal e-posta",
    password: "Parola",
    confirmPassword: "Parola tekrar",
    showPassword: "Parolayı göster",
    hidePassword: "Parolayı gizle",
    submit: "Hesap oluştur",
    submitting: "Oluşturuluyor…",
    noEvidence: "Hesap oluşturmak için kanıt veya kurum içi belge gerekmez.",
    haveAccount: "Zaten hesabınız var mı?",
    signIn: "Giriş yapın",
    backToHome: "Ana sayfaya dön",
    errNameRequired: "Lütfen adınızı ve soyadınızı girin.",
    errEmailRequired: "Lütfen e-posta adresinizi girin.",
    errEmailInvalid: "Lütfen geçerli bir e-posta adresi girin.",
    errPasswordRequired: "Lütfen bir parola girin.",
    errConfirmRequired: "Lütfen parolayı tekrar girin.",
    errMismatch: "Parolalar eşleşmiyor.",
    pendingTitle: "Hesap talebiniz alındı",
    pendingBody:
      "Doğrulama mesajı için girdiğiniz e-posta adresini kontrol edin. Mesaj görünmezse spam klasörüne de bakın.",
    createdTitle: "Hesabınız oluşturuldu",
    createdBody: "Çalışma alanı kurulumu giriş ve etkinleştirme sonrasında devam edecek.",
  },
  en: {
    kicker: "Cynify AI Governance Workspace",
    sideText:
      "Make the AI systems in your organisation visible, connect controls to evidence and produce review-ready reports.",
    featureInventory: "AI Systems Inventory",
    featureInventoryDesc: "Know which AI systems are in use, who owns them and where risk sits.",
    featureEvidence: "Evidence-Backed Controls",
    featureEvidenceDesc: "Link governance claims to policies, reviews and contracts.",
    featureReports: "Review-Ready Reports",
    featureReportsDesc: "Turn assessments, findings and remediation into versioned reports.",
    title: "Create your account",
    subtitle: "Workspace setup continues after your account is created.",
    fullName: "Full name",
    fullNamePlaceholder: "Jane Doe",
    email: "Work email",
    password: "Password",
    confirmPassword: "Confirm password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    submit: "Create account",
    submitting: "Creating…",
    noEvidence: "No evidence or internal documents are required to create your account.",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
    backToHome: "Back to home",
    errNameRequired: "Please enter your full name.",
    errEmailRequired: "Please enter your email address.",
    errEmailInvalid: "Please enter a valid email address.",
    errPasswordRequired: "Please enter a password.",
    errConfirmRequired: "Please confirm your password.",
    errMismatch: "Passwords do not match.",
    pendingTitle: "Account request received",
    pendingBody:
      "Check the email address you entered for the verification message. If it does not appear, check your spam folder.",
    createdTitle: "Account created",
    createdBody: "Workspace setup will continue after sign-in and activation.",
  },
  fr: {
    kicker: "Espace de gouvernance de l'IA Cynify",
    sideText:
      "Rendez visibles les systèmes d'IA de votre organisation, reliez les contrôles aux preuves et produisez des rapports prêts à être examinés.",
    featureInventory: "Inventaire des systèmes d'IA",
    featureInventoryDesc: "Sachez quels systèmes sont utilisés, qui en est responsable et où se situe le risque.",
    featureEvidence: "Contrôles étayés par des preuves",
    featureEvidenceDesc: "Reliez les engagements de gouvernance aux politiques, revues et contrats.",
    featureReports: "Rapports prêts à l'examen",
    featureReportsDesc: "Transformez évaluations, constats et remédiations en rapports versionnés.",
    title: "Créer votre compte",
    subtitle: "La configuration de l'espace de travail se poursuit après la création du compte.",
    fullName: "Nom complet",
    fullNamePlaceholder: "Jean Dupont",
    email: "E-mail professionnel",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    submit: "Créer le compte",
    submitting: "Création…",
    noEvidence: "Aucune preuve ni document interne n'est nécessaire pour créer votre compte.",
    haveAccount: "Vous avez déjà un compte ?",
    signIn: "Se connecter",
    backToHome: "Retour à l'accueil",
    errNameRequired: "Veuillez saisir votre nom complet.",
    errEmailRequired: "Veuillez saisir votre adresse e-mail.",
    errEmailInvalid: "Veuillez saisir une adresse e-mail valide.",
    errPasswordRequired: "Veuillez saisir un mot de passe.",
    errConfirmRequired: "Veuillez confirmer le mot de passe.",
    errMismatch: "Les mots de passe ne correspondent pas.",
    pendingTitle: "Demande de compte reçue",
    pendingBody:
      "Consultez l'adresse e-mail saisie pour le message de vérification. S'il n'apparaît pas, vérifiez vos courriers indésirables.",
    createdTitle: "Compte créé",
    createdBody: "La configuration de l'espace de travail se poursuivra après la connexion et l'activation.",
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 400 400" fill="none" preserveAspectRatio="xMidYMid slice">
      <g stroke="hsl(var(--cynify-teal))" strokeWidth="0.6">
        <path d="M60 300 L140 220 L240 260 L330 170" />
        <path d="M140 220 L170 110 L280 90" />
        <path d="M240 260 L280 90" />
      </g>
      <g fill="hsl(var(--cynify-teal))">
        {[[60, 300], [140, 220], [240, 260], [330, 170], [170, 110], [280, 90]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.2" />
        ))}
      </g>
    </svg>
  </div>
);

type SuccessState = "pending" | "created";

const SelfServiceSignUpPage = () => {
  const { signUp } = useAuth();
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const validate = (): string | null => {
    if (!fullName.trim()) return c.errNameRequired;
    if (!email.trim()) return c.errEmailRequired;
    if (!EMAIL_RE.test(email.trim())) return c.errEmailInvalid;
    if (!password) return c.errPasswordRequired;
    if (!confirmPassword) return c.errConfirmRequired;
    if (password !== confirmPassword) return c.errMismatch;
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { requiresEmailConfirmation } = await signUp(email.trim(), password, {
        displayName: fullName.trim(),
      });
      setSuccess(requiresEmailConfirmation ? "pending" : "created");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : c.errEmailInvalid);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background overflow-x-hidden">
      <section className="relative bg-cynify-navy lg:w-1/2 px-6 py-10 sm:px-10 lg:px-14 lg:py-16 flex items-center">
        <GovernanceBackdrop />
        <div className="relative w-full max-w-lg mx-auto lg:mx-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img src={markWhite.url} alt="Cynify" width={32} height={32} className="h-8 w-8 shrink-0 object-contain sm:hidden" />
            <img src={lockupWhite.url} alt="Cynify" width={150} height={38} className="hidden h-9 w-auto object-contain sm:block" />
            <span className="min-w-0 border-l border-primary-foreground/20 pl-2.5 text-[10px] uppercase tracking-[0.14em] text-primary-foreground/60 sm:pl-3 sm:text-[11px] sm:tracking-[0.16em]">
              AI Governance Workspace
            </span>
          </div>

          <p className="mt-6 lg:mt-10 text-sm sm:text-base lg:text-lg leading-relaxed text-primary-foreground/75">
            {c.sideText}
          </p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Frameworks">
            {["EU AI Act", "KVKK", "GDPR", "Evidence-backed"].map((f) => (
              <li
                key={f}
                className="rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.06] px-3 py-1 text-[11px] font-medium text-primary-foreground/70"
              >
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8 hidden lg:grid gap-3">
            {[
              { icon: Boxes, label: c.featureInventory, desc: c.featureInventoryDesc },
              { icon: ShieldCheck, label: c.featureEvidence, desc: c.featureEvidenceDesc },
              { icon: FileCheck2, label: c.featureReports, desc: c.featureReportsDesc },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-4 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.05] p-4 backdrop-blur-[2px]"
              >
                <div className="h-10 w-10 shrink-0 rounded-xl bg-cynify-teal/15 border border-cynify-teal/25 flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary-foreground">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-primary-foreground/60">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-[0_24px_60px_-32px_hsl(var(--cynify-navy)/0.45)]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{c.kicker}</p>

            {success ? (
              <div role="status" aria-live="polite" className="mt-4">
                <div className="h-11 w-11 rounded-2xl bg-cynify-teal/12 border border-cynify-teal/25 flex items-center justify-center">
                  {success === "pending" ? (
                    <MailCheck className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                  )}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-4">
                  {success === "pending" ? c.pendingTitle : c.createdTitle}
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground mt-2">
                  {success === "pending" ? c.pendingBody : c.createdBody}
                </p>
              </div>
            ) : (
              <>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-2">{c.title}</h1>
                <p className="text-sm text-muted-foreground mt-1.5 mb-7">{c.subtitle}</p>

                {error && (
                  <div role="alert" className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </div>
                )}

                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  <div>
                    <label htmlFor="signup-name" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.fullName}
                    </label>
                    <Input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      className="h-11 rounded-xl"
                      placeholder={c.fullNamePlaceholder}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.email}
                    </label>
                    <Input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      className="h-11 rounded-xl"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-password" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.password}
                    </label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        className="h-11 rounded-xl pr-11"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? c.hidePassword : c.showPassword}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-confirm" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.confirmPassword}
                    </label>
                    <div className="relative">
                      <Input
                        id="signup-confirm"
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        className="h-11 rounded-xl pr-11"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={showConfirm ? c.hidePassword : c.showPassword}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setShowConfirm(!showConfirm)}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button className="w-full h-11 rounded-xl" size="lg" type="submit" disabled={loading}>
                    {loading ? c.submitting : c.submit}
                  </Button>
                </form>

                <p className="text-xs leading-relaxed text-muted-foreground text-center mt-6">{c.noEvidence}</p>
              </>
            )}
          </div>

          <p className="text-xs text-center mt-5 text-muted-foreground">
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
              {c.backToHome}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SelfServiceSignUpPage;
