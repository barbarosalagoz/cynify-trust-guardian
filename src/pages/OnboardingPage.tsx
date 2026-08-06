import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, Loader2, LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import logoCynify from "@/assets/logo-cynify-ai.png";

const copy = {
  tr: {
    title: "Güvenli çalışma alanınızı oluşturun",
    description:
      "Kurum bilgilerinizi doğrulayın. Cynify, kurumunuzu ve ilk sahip üyeliğinizi tek ve güvenli bir işlemle oluşturacaktır.",
    organizationName: "Kurum adı",
    organizationPlaceholder: "Örn. Acme Teknoloji A.Ş.",
    displayName: "Ad soyad",
    displayNamePlaceholder: "Adınız ve soyadınız",
    countryCode: "Ülke kodu",
    locale: "Çalışma alanı dili",
    create: "Çalışma alanını oluştur",
    creating: "Oluşturuluyor...",
    signOut: "Çıkış yap",
    securityTitle: "Güvenli başlangıç",
    securityDescription:
      "İlk kullanıcı kurum sahibi olarak atanır. Diğer ekip üyeleri daha sonra kontrollü rollerle davet edilir.",
    nextTitle: "Bir sonraki adım",
    nextDescription:
      "Çalışma alanı açıldıktan sonra ilk AI sisteminizi ekleyip yönetişim değerlendirmesine başlayacaksınız.",
    errorOrganization: "Kurum adı 2 ile 200 karakter arasında olmalıdır.",
    errorName: "Ad soyad en az 2 karakter olmalıdır.",
    errorCountry: "Ülke kodu iki harften oluşmalıdır.",
    errorGeneral: "Çalışma alanı oluşturulamadı. Lütfen tekrar deneyin.",
    checking: "Mevcut çalışma alanı kontrol ediliyor...",
  },
  en: {
    title: "Create your secure workspace",
    description:
      "Confirm your organization details. Cynify will create the organization and first owner membership in one secure transaction.",
    organizationName: "Organization name",
    organizationPlaceholder: "e.g. Acme Technologies",
    displayName: "Full name",
    displayNamePlaceholder: "Your full name",
    countryCode: "Country code",
    locale: "Workspace language",
    create: "Create workspace",
    creating: "Creating...",
    signOut: "Sign out",
    securityTitle: "Secure foundation",
    securityDescription:
      "The first user becomes the organization owner. Additional team members can later be invited with controlled roles.",
    nextTitle: "What happens next",
    nextDescription:
      "After launch, you will add your first AI system and begin the governance assessment.",
    errorOrganization: "Organization name must contain between 2 and 200 characters.",
    errorName: "Full name must contain at least 2 characters.",
    errorCountry: "Country code must contain exactly two letters.",
    errorGeneral: "The workspace could not be created. Please try again.",
    checking: "Checking for an existing workspace...",
  },
  fr: {
    title: "Créez votre espace sécurisé",
    description:
      "Confirmez les informations de votre organisation. Cynify créera l’organisation et le premier propriétaire en une transaction sécurisée.",
    organizationName: "Nom de l’organisation",
    organizationPlaceholder: "Ex. Acme Technologies",
    displayName: "Nom complet",
    displayNamePlaceholder: "Votre nom complet",
    countryCode: "Code pays",
    locale: "Langue de l’espace",
    create: "Créer l’espace",
    creating: "Création...",
    signOut: "Se déconnecter",
    securityTitle: "Fondation sécurisée",
    securityDescription:
      "Le premier utilisateur devient propriétaire. Les autres membres pourront ensuite être invités avec des rôles contrôlés.",
    nextTitle: "Étape suivante",
    nextDescription:
      "Après le lancement, vous ajouterez votre premier système d’IA et commencerez l’évaluation de gouvernance.",
    errorOrganization: "Le nom doit contenir entre 2 et 200 caractères.",
    errorName: "Le nom complet doit contenir au moins 2 caractères.",
    errorCountry: "Le code pays doit contenir exactement deux lettres.",
    errorGeneral: "L’espace n’a pas pu être créé. Réessayez.",
    checking: "Recherche d’un espace existant...",
  },
} as const satisfies Record<Language, Record<string, string>>;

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

function metadataString(metadata: Record<string, unknown>, key: string): string {
  const value = metadata[key];
  return typeof value === "string" ? value : "";
}

const OnboardingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { lang, setLang } = useLanguage();
  const c = copy[lang];

  const metadata = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const storedLocale = metadataString(metadata, "default_locale");
  const initialLocale: Language =
    storedLocale === "en" || storedLocale === "fr" || storedLocale === "tr"
      ? storedLocale
      : lang;

  const [organizationName, setOrganizationName] = useState(() =>
    metadataString(metadata, "organization_name"),
  );
  const [displayName, setDisplayName] = useState(() =>
    metadataString(metadata, "display_name"),
  );
  const [countryCode, setCountryCode] = useState(() =>
    metadataString(metadata, "country_code") || (lang === "tr" ? "TR" : ""),
  );
  const [defaultLocale, setDefaultLocale] = useState<Language>(initialLocale);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function checkExistingMembership() {
      if (!user) {
        if (!cancelled) setChecking(false);
        return;
      }

      const { data } = await supabase
        .from("organization_memberships")
        .select("organization_id")
        .eq("user_id", user.id)
        .eq("status", "active")
        .limit(1);

      if (cancelled) return;

      if (data && data.length > 0) {
        navigate("/app", { replace: true });
        return;
      }

      setChecking(false);
    }

    void checkExistingMembership();

    return () => {
      cancelled = true;
    };
  }, [navigate, user]);

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleCreateWorkspace = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedOrganizationName = organizationName.trim();
    const normalizedDisplayName = displayName.trim();
    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (
      normalizedOrganizationName.length < 2 ||
      normalizedOrganizationName.length > 200
    ) {
      setError(c.errorOrganization);
      return;
    }

    if (normalizedDisplayName.length < 2) {
      setError(c.errorName);
      return;
    }

    if (!/^[A-Z]{2}$/.test(normalizedCountryCode)) {
      setError(c.errorCountry);
      return;
    }

    setLoading(true);

    try {
      const organizationSlug = slugifyOrganizationName(normalizedOrganizationName);

      const { error: rpcError } = await supabase.rpc(
        "create_organization_for_current_user",
        {
          p_name: normalizedOrganizationName,
          p_slug: organizationSlug,
          p_country_code: normalizedCountryCode,
          p_default_locale: defaultLocale,
          p_display_name: normalizedDisplayName,
        },
      );

      if (rpcError) throw rpcError;

      await queryClient.invalidateQueries({
        queryKey: ["current-workspace", user?.id],
      });

      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          ...metadata,
          display_name: normalizedDisplayName,
          organization_name: normalizedOrganizationName,
          organization_slug: organizationSlug,
          country_code: normalizedCountryCode,
          default_locale: defaultLocale,
        },
      });

      if (metadataError) {
        console.warn("Workspace created, but user metadata could not be refreshed.", metadataError);
      }

      setLang(defaultLocale);
      navigate("/app", { replace: true });
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : "";
      setError(message || c.errorGeneral);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          {c.checking}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/90 px-5 py-3 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="inline-flex rounded-lg bg-[#0b1437] px-3 py-2">
            <img src={logoCynify} alt="Cynify" className="h-7 w-auto object-contain" />
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            {c.signOut}
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[1fr_360px] lg:px-8 lg:py-16">
        <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Building2 className="h-6 w-6 text-primary" />
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground">{c.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {c.description}
          </p>

          {error && (
            <div className="mt-6 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleCreateWorkspace}>
            <div>
              <Label htmlFor="onboarding-organization">{c.organizationName}</Label>
              <Input
                id="onboarding-organization"
                value={organizationName}
                onChange={(event) => setOrganizationName(event.target.value)}
                placeholder={c.organizationPlaceholder}
                className="mt-1.5"
                maxLength={200}
                autoComplete="organization"
              />
            </div>

            <div>
              <Label htmlFor="onboarding-display-name">{c.displayName}</Label>
              <Input
                id="onboarding-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={c.displayNamePlaceholder}
                className="mt-1.5"
                autoComplete="name"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="onboarding-country">{c.countryCode}</Label>
                <Input
                  id="onboarding-country"
                  value={countryCode}
                  onChange={(event) =>
                    setCountryCode(event.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase())
                  }
                  className="mt-1.5 uppercase"
                  maxLength={2}
                  autoComplete="country"
                />
              </div>

              <div>
                <Label>{c.locale}</Label>
                <Select
                  value={defaultLocale}
                  onValueChange={(value) => setDefaultLocale(value as Language)}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tr">Türkçe</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {c.creating}
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  {c.create}
                </>
              )}
            </Button>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <LockKeyhole className="h-5 w-5 text-primary" />
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
              {c.securityTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {c.securityDescription}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
              <ShieldCheck className="h-5 w-5 text-accent" />
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
              {c.nextTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {c.nextDescription}
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default OnboardingPage;