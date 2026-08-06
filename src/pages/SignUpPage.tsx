import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Eye, EyeOff, MailCheck, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import logoCynify from "@/assets/logo-cynify-ai.png";

const copy = {
  tr: {
    sideTitle: "AI yönetişimi çalışma alanınızı güvenle kurun",
    sideDescription:
      "Kurumunuzu oluşturun, AI sistemlerinizi envanterleyin ve yönetişim çalışmalarınızı denetlenebilir tek bir alanda yönetin.",
    benefits: [
      "Kurum bazlı güvenli veri izolasyonu",
      "Rol tabanlı erişim ve denetim izi",
      "AI risk, kanıt ve aksiyon yönetimi",
      "Yönetim ve denetim için yapılandırılmış raporlama",
    ],
    stepOne: "1. Kurum",
    stepTwo: "2. Hesabınız",
    organizationTitle: "Kurumunuzu tanımlayın",
    organizationDescription: "Çalışma alanınız için temel kurum bilgilerini girin.",
    organizationName: "Kurum adı",
    organizationPlaceholder: "Örn. Acme Teknoloji A.Ş.",
    countryCode: "Ülke kodu",
    countryPlaceholder: "TR",
    countryHint: "İki harfli ISO ülke kodu kullanın.",
    continue: "Devam et",
    accountTitle: "Yönetici hesabınızı oluşturun",
    accountDescription: "Bu kullanıcı kurumun ilk sahibi olacaktır.",
    fullName: "Ad soyad",
    fullNamePlaceholder: "Adınız ve soyadınız",
    email: "İş e-postası",
    emailPlaceholder: "siz@kurum.com",
    password: "Parola",
    passwordPlaceholder: "En az 12 karakter",
    passwordHint: "Büyük harf, küçük harf, rakam ve özel karakter kullanın.",
    back: "Geri",
    create: "Hesabı oluştur",
    creating: "Oluşturuluyor...",
    selectedPlan: "Seçilen başlangıç yolu",
    standardPlan: "Standart",
    premiumPlan: "Premium",
    already: "Zaten hesabınız var mı?",
    signIn: "Giriş yapın",
    privacyPrefix: "Kayıt olarak",
    privacyLink: "Gizlilik ve KVKK Aydınlatma Metni'ni",
    privacySuffix: "okuduğunuzu kabul edersiniz.",
    verificationTitle: "E-postanızı doğrulayın",
    verificationDescription:
      "Doğrulama bağlantısını gönderdik. Bağlantıya tıkladığınızda güvenli kurum kurulumuna devam edeceksiniz.",
    sentTo: "Gönderilen adres",
    goToLogin: "Giriş ekranına dön",
    errorOrganization: "Kurum adı 2 ile 200 karakter arasında olmalıdır.",
    errorCountry: "Ülke kodu iki harften oluşmalıdır.",
    errorName: "Ad soyad en az 2 karakter olmalıdır.",
    errorEmail: "Geçerli bir e-posta adresi girin.",
    errorPassword:
      "Parola en az 12 karakter olmalı; büyük harf, küçük harf, rakam ve özel karakter içermelidir.",
    errorGeneral: "Hesap oluşturulamadı. Lütfen tekrar deneyin.",
  },
  en: {
    sideTitle: "Set up your AI governance workspace securely",
    sideDescription:
      "Create your organization, inventory AI systems, and manage governance work in one auditable workspace.",
    benefits: [
      "Secure organization-level data isolation",
      "Role-based access and audit trails",
      "AI risk, evidence, and action management",
      "Structured reporting for management and audits",
    ],
    stepOne: "1. Organization",
    stepTwo: "2. Your account",
    organizationTitle: "Define your organization",
    organizationDescription: "Enter the core details for your workspace.",
    organizationName: "Organization name",
    organizationPlaceholder: "e.g. Acme Technologies",
    countryCode: "Country code",
    countryPlaceholder: "TR",
    countryHint: "Use a two-letter ISO country code.",
    continue: "Continue",
    accountTitle: "Create your administrator account",
    accountDescription: "This user will become the first organization owner.",
    fullName: "Full name",
    fullNamePlaceholder: "Your full name",
    email: "Work email",
    emailPlaceholder: "you@organization.com",
    password: "Password",
    passwordPlaceholder: "At least 12 characters",
    passwordHint: "Use uppercase, lowercase, numbers, and a special character.",
    back: "Back",
    create: "Create account",
    creating: "Creating...",
    selectedPlan: "Selected onboarding path",
    standardPlan: "Standard",
    premiumPlan: "Premium",
    already: "Already have an account?",
    signIn: "Sign in",
    privacyPrefix: "By registering, you acknowledge the",
    privacyLink: "Privacy Notice",
    privacySuffix: ".",
    verificationTitle: "Verify your email",
    verificationDescription:
      "We sent a confirmation link. After you open it, you will continue to secure organization setup.",
    sentTo: "Sent to",
    goToLogin: "Return to sign in",
    errorOrganization: "Organization name must contain between 2 and 200 characters.",
    errorCountry: "Country code must contain exactly two letters.",
    errorName: "Full name must contain at least 2 characters.",
    errorEmail: "Enter a valid email address.",
    errorPassword:
      "Password must be at least 12 characters and include uppercase, lowercase, a number, and a special character.",
    errorGeneral: "The account could not be created. Please try again.",
  },
  fr: {
    sideTitle: "Configurez votre espace de gouvernance de l’IA en toute sécurité",
    sideDescription:
      "Créez votre organisation, inventoriez les systèmes d’IA et gérez la gouvernance dans un espace auditable.",
    benefits: [
      "Isolation sécurisée des données par organisation",
      "Accès par rôle et piste d’audit",
      "Gestion des risques, preuves et actions liés à l’IA",
      "Rapports structurés pour la direction et les audits",
    ],
    stepOne: "1. Organisation",
    stepTwo: "2. Votre compte",
    organizationTitle: "Définissez votre organisation",
    organizationDescription: "Saisissez les informations essentielles de votre espace.",
    organizationName: "Nom de l’organisation",
    organizationPlaceholder: "Ex. Acme Technologies",
    countryCode: "Code pays",
    countryPlaceholder: "FR",
    countryHint: "Utilisez un code ISO à deux lettres.",
    continue: "Continuer",
    accountTitle: "Créez votre compte administrateur",
    accountDescription: "Cet utilisateur deviendra le premier propriétaire de l’organisation.",
    fullName: "Nom complet",
    fullNamePlaceholder: "Votre nom complet",
    email: "E-mail professionnel",
    emailPlaceholder: "vous@organisation.com",
    password: "Mot de passe",
    passwordPlaceholder: "Au moins 12 caractères",
    passwordHint: "Utilisez majuscules, minuscules, chiffres et un caractère spécial.",
    back: "Retour",
    create: "Créer le compte",
    creating: "Création...",
    selectedPlan: "Parcours sélectionné",
    standardPlan: "Standard",
    premiumPlan: "Premium",
    already: "Vous avez déjà un compte ?",
    signIn: "Se connecter",
    privacyPrefix: "En vous inscrivant, vous reconnaissez avoir lu la",
    privacyLink: "Politique de confidentialité",
    privacySuffix: ".",
    verificationTitle: "Vérifiez votre e-mail",
    verificationDescription:
      "Nous avons envoyé un lien de confirmation. Après l’avoir ouvert, vous poursuivrez la configuration sécurisée.",
    sentTo: "Envoyé à",
    goToLogin: "Retour à la connexion",
    errorOrganization: "Le nom doit contenir entre 2 et 200 caractères.",
    errorCountry: "Le code pays doit contenir exactement deux lettres.",
    errorName: "Le nom complet doit contenir au moins 2 caractères.",
    errorEmail: "Saisissez une adresse e-mail valide.",
    errorPassword:
      "Le mot de passe doit contenir au moins 12 caractères, avec majuscule, minuscule, chiffre et caractère spécial.",
    errorGeneral: "Le compte n’a pas pu être créé. Réessayez.",
  },
} as const satisfies Record<Language, Record<string, string | readonly string[]>>;

function slugifyOrganizationName(value: string): string {
  const slug = value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 63)
    .replace(/-+$/g, "");

  return slug.length >= 2 ? slug : "organization";
}

function privacyPath(lang: Language): string {
  if (lang === "tr") return "/tr/gizlilik-ve-kvkk-aydinlatma-metni";
  if (lang === "fr") return "/fr/politique-de-confidentialite";
  return "/en/privacy-notice";
}

const SignUpPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang];
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedPlan = searchParams.get("plan");
  const plan = requestedPlan === "premium" ? "premium" : "standard";

  const [step, setStep] = useState<1 | 2>(1);
  const [organizationName, setOrganizationName] = useState("");
  const [countryCode, setCountryCode] = useState(lang === "tr" ? "TR" : "");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  const validateOrganizationStep = (): boolean => {
    const trimmedName = organizationName.trim();
    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (trimmedName.length < 2 || trimmedName.length > 200) {
      setError(c.errorOrganization as string);
      return false;
    }

    if (!/^[A-Z]{2}$/.test(normalizedCountryCode)) {
      setError(c.errorCountry as string);
      return false;
    }

    setCountryCode(normalizedCountryCode);
    setError("");
    return true;
  };

  const handleContinue = () => {
    if (validateOrganizationStep()) setStep(2);
  };

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();

    if (trimmedName.length < 2) {
      setError(c.errorName as string);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(c.errorEmail as string);
      return;
    }

    const passwordIsStrong =
      password.length >= 12 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password);

    if (!passwordIsStrong) {
      setError(c.errorPassword as string);
      return;
    }

    if (!validateOrganizationStep()) return;

    setLoading(true);

    try {
      const organizationSlug = slugifyOrganizationName(organizationName);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: new URL("/onboarding", window.location.origin).toString(),
          data: {
            display_name: trimmedName,
            organization_name: organizationName.trim(),
            organization_slug: organizationSlug,
            country_code: countryCode.trim().toUpperCase(),
            default_locale: lang,
            selected_plan: plan,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data.session) {
        navigate("/onboarding", { replace: true });
        return;
      }

      setSubmittedEmail(normalizedEmail);
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : "";
      setError(message || (c.errorGeneral as string));
    } finally {
      setLoading(false);
    }
  };

  if (submittedEmail) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <MailCheck className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {c.verificationTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {c.verificationDescription}
          </p>
          <div className="mt-5 rounded-xl border bg-muted/40 p-4">
            <p className="text-xs text-muted-foreground">{c.sentTo}</p>
            <p className="mt-1 break-all text-sm font-semibold text-foreground">
              {submittedEmail}
            </p>
          </div>
          <Button asChild className="mt-6 w-full" size="lg">
            <Link to="/login">{c.goToLogin}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:flex lg:w-[44%] bg-hero-gradient relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-20 right-10 h-56 w-56 rounded-full bg-primary blur-3xl" />
        </div>

        <div className="relative max-w-md">
          <img src={logoCynify} alt="Cynify" className="h-14 w-auto object-contain" />
          <h1 className="mt-8 font-display text-3xl font-bold leading-tight text-primary-foreground">
            {c.sideTitle}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/70">
            {c.sideDescription}
          </p>

          <div className="mt-8 space-y-4">
            {(c.benefits as readonly string[]).map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                  <ShieldCheck className="h-4 w-4 text-primary-foreground/75" />
                </div>
                <span className="text-sm text-primary-foreground/75">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center overflow-auto p-6 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 inline-flex rounded-xl bg-[#0b1437] px-4 py-3 lg:hidden">
            <img
              src={logoCynify}
              alt="Cynify"
              className="h-8 w-auto object-contain"
            />
          </div>

          <div className="mb-6 rounded-xl border bg-card p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {c.selectedPlan}
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {plan === "premium" ? c.premiumPlan : c.standardPlan}
            </p>
          </div>

          <div className="mb-7 grid grid-cols-2 gap-2">
            <div className={`rounded-lg border p-3 ${step === 1 ? "border-primary bg-primary/5" : "bg-card"}`}>
              <Building2 className={`mb-2 h-4 w-4 ${step === 1 ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-xs font-semibold text-foreground">{c.stepOne}</p>
            </div>
            <div className={`rounded-lg border p-3 ${step === 2 ? "border-primary bg-primary/5" : "bg-card"}`}>
              <ShieldCheck className={`mb-2 h-4 w-4 ${step === 2 ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-xs font-semibold text-foreground">{c.stepTwo}</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {step === 1 ? (
            <section>
              <h2 className="font-display text-2xl font-bold text-foreground">
                {c.organizationTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {c.organizationDescription}
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="organization-name">{c.organizationName}</Label>
                  <Input
                    id="organization-name"
                    value={organizationName}
                    onChange={(event) => setOrganizationName(event.target.value)}
                    placeholder={c.organizationPlaceholder as string}
                    className="mt-1.5"
                    maxLength={200}
                    autoComplete="organization"
                  />
                </div>

                <div>
                  <Label htmlFor="country-code">{c.countryCode}</Label>
                  <Input
                    id="country-code"
                    value={countryCode}
                    onChange={(event) =>
                      setCountryCode(event.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase())
                    }
                    placeholder={c.countryPlaceholder as string}
                    className="mt-1.5 uppercase"
                    maxLength={2}
                    autoComplete="country"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">{c.countryHint}</p>
                </div>

                <Button type="button" size="lg" className="w-full" onClick={handleContinue}>
                  {c.continue}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </section>
          ) : (
            <form onSubmit={handleSignUp}>
              <h2 className="font-display text-2xl font-bold text-foreground">
                {c.accountTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {c.accountDescription}
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="full-name">{c.fullName}</Label>
                  <Input
                    id="full-name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder={c.fullNamePlaceholder as string}
                    className="mt-1.5"
                    autoComplete="name"
                  />
                </div>

                <div>
                  <Label htmlFor="signup-email">{c.email}</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={c.emailPlaceholder as string}
                    className="mt-1.5"
                    autoComplete="email"
                    inputMode="email"
                  />
                </div>

                <div>
                  <Label htmlFor="signup-password">{c.password}</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={c.passwordPlaceholder as string}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{c.passwordHint}</p>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    disabled={loading}
                    onClick={() => {
                      setError("");
                      setStep(1);
                    }}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.back}
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={loading}>
                    {loading ? c.creating : c.create}
                  </Button>
                </div>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            {c.already}{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              {c.signIn}
            </Link>
          </p>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
            {c.privacyPrefix}{" "}
            <Link to={privacyPath(lang)} className="underline hover:text-foreground">
              {c.privacyLink}
            </Link>
            {c.privacySuffix}
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignUpPage;