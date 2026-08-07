import { useState, type FormEvent } from "react";
import { Building2, CheckCircle2, FileCheck2, Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useOrganization } from "@/contexts/OrganizationContext";
import lockupWhite from "@/assets/cynify_lockup_white.png.asset.json";
import markWhite from "@/assets/cynify_mark_white.png.asset.json";

/**
 * Organisation/workspace bootstrap UI.
 * DORMANT: intentionally not routed and not mounted yet. Workspace creation is
 * delegated entirely to OrganizationContext.createOrganization().
 */

type WorkspaceLocale = "tr" | "en" | "fr";

interface Copy {
  kicker: string;
  sideText: string;
  pointBoundary: string;
  pointBoundaryDesc: string;
  pointEvidence: string;
  pointEvidenceDesc: string;
  pointReports: string;
  pointReportsDesc: string;
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  slugLabel: string;
  slugHelp: string;
  countryLabel: string;
  countryHelp: string;
  localeLabel: string;
  localeHelp: string;
  submit: string;
  submitting: string;
  optional: string;
  errNameRequired: string;
  errNameLength: string;
  errSlugRequired: string;
  errSlugFormat: string;
  errCountryFormat: string;
  successTitle: string;
  successBody: string;
}

const COPY: Record<Language, Copy> = {
  tr: {
    kicker: "Cynify AI Yönetişim Çalışma Alanı",
    sideText:
      "Çalışma alanınız; değerlendirmeler, kanıtlar ve yönetişim çalışmaları için kuruluş sınırını tanımlar.",
    pointBoundary: "Kuruluş Sınırı",
    pointBoundaryDesc: "Tüm kayıtlar tek bir kuruluş kapsamında toplanır.",
    pointEvidence: "Kanıta Dayalı Kayıt",
    pointEvidenceDesc: "Politikalar, incelemeler ve sözleşmeler kontrollere bağlanır.",
    pointReports: "Sürümlenmiş Raporlar",
    pointReportsDesc: "Değerlendirme ve bulgular incelemeye hazır çıktılara dönüşür.",
    title: "Çalışma alanınızı oluşturun",
    subtitle: "Bu adım kuruluşunuzu tanımlar. Yönetişim kurulumu sonraki adımda devam eder.",
    nameLabel: "Kuruluş adı",
    namePlaceholder: "Örnek Teknoloji A.Ş.",
    slugLabel: "Çalışma alanı kısa adı",
    slugHelp: "Yalnızca küçük harf, rakam ve tire. Kuruluş adından otomatik türetilir.",
    countryLabel: "Ülke kodu",
    countryHelp: "İki harfli ülke kodu, örneğin TR.",
    localeLabel: "Varsayılan çalışma alanı dili",
    localeHelp: "Çalışma alanı içeriği için varsayılan dil.",
    submit: "Çalışma alanı oluştur",
    submitting: "Oluşturuluyor…",
    optional: "İsteğe bağlı",
    errNameRequired: "Lütfen kuruluş adını girin.",
    errNameLength: "Kuruluş adı 2 ile 200 karakter arasında olmalıdır.",
    errSlugRequired: "Lütfen bir çalışma alanı kısa adı girin.",
    errSlugFormat:
      "Kısa ad 2-63 karakter olmalı; küçük harf, rakam ve tire içerebilir, harf veya rakamla başlamalı ve tire ile bitmemelidir.",
    errCountryFormat: "Ülke kodu tam olarak iki harf olmalıdır.",
    successTitle: "Çalışma alanı oluşturuldu",
    successBody: "Yönetişim kurulumu bir sonraki adımda devam edecek.",
  },
  en: {
    kicker: "Cynify AI Governance Workspace",
    sideText:
      "Your workspace defines the organisation boundary for assessments, evidence and governance work.",
    pointBoundary: "Organisation Boundary",
    pointBoundaryDesc: "All records are scoped to a single organisation.",
    pointEvidence: "Evidence-Backed Record",
    pointEvidenceDesc: "Policies, reviews and contracts link to controls.",
    pointReports: "Versioned Reports",
    pointReportsDesc: "Assessments and findings become review-ready output.",
    title: "Create your workspace",
    subtitle: "This step defines your organisation. Governance setup continues in the next step.",
    nameLabel: "Organisation name",
    namePlaceholder: "Example Technologies Ltd.",
    slugLabel: "Workspace slug",
    slugHelp: "Lowercase letters, numbers and hyphens only. Derived from the organisation name.",
    countryLabel: "Country code",
    countryHelp: "Two-letter country code, for example TR.",
    localeLabel: "Default workspace language",
    localeHelp: "The default language for workspace content.",
    submit: "Create workspace",
    submitting: "Creating…",
    optional: "Optional",
    errNameRequired: "Please enter the organisation name.",
    errNameLength: "Organisation name must be between 2 and 200 characters.",
    errSlugRequired: "Please enter a workspace slug.",
    errSlugFormat:
      "The slug must be 2-63 characters using lowercase letters, numbers and hyphens, start with a letter or number and not end with a hyphen.",
    errCountryFormat: "The country code must be exactly two letters.",
    successTitle: "Workspace created",
    successBody: "Governance setup will continue in the next step.",
  },
  fr: {
    kicker: "Espace de gouvernance de l'IA Cynify",
    sideText:
      "Votre espace de travail définit le périmètre de l'organisation pour les évaluations, les preuves et les travaux de gouvernance.",
    pointBoundary: "Périmètre de l'organisation",
    pointBoundaryDesc: "Tous les enregistrements sont rattachés à une seule organisation.",
    pointEvidence: "Registre étayé par des preuves",
    pointEvidenceDesc: "Politiques, revues et contrats sont reliés aux contrôles.",
    pointReports: "Rapports versionnés",
    pointReportsDesc: "Évaluations et constats deviennent des livrables prêts à l'examen.",
    title: "Créez votre espace de travail",
    subtitle:
      "Cette étape définit votre organisation. La configuration de la gouvernance se poursuit à l'étape suivante.",
    nameLabel: "Nom de l'organisation",
    namePlaceholder: "Exemple Technologies SAS",
    slugLabel: "Identifiant de l'espace de travail",
    slugHelp: "Minuscules, chiffres et traits d'union uniquement. Dérivé du nom de l'organisation.",
    countryLabel: "Code pays",
    countryHelp: "Code pays à deux lettres, par exemple TR.",
    localeLabel: "Langue par défaut de l'espace de travail",
    localeHelp: "La langue par défaut du contenu de l'espace de travail.",
    submit: "Créer l'espace de travail",
    submitting: "Création…",
    optional: "Facultatif",
    errNameRequired: "Veuillez saisir le nom de l'organisation.",
    errNameLength: "Le nom de l'organisation doit comporter entre 2 et 200 caractères.",
    errSlugRequired: "Veuillez saisir un identifiant d'espace de travail.",
    errSlugFormat:
      "L'identifiant doit comporter 2 à 63 caractères en minuscules, chiffres et traits d'union, commencer par une lettre ou un chiffre et ne pas se terminer par un trait d'union.",
    errCountryFormat: "Le code pays doit comporter exactement deux lettres.",
    successTitle: "Espace de travail créé",
    successBody: "La configuration de la gouvernance se poursuivra à l'étape suivante.",
  },
};

const LOCALE_OPTIONS: ReadonlyArray<{ value: WorkspaceLocale; label: string }> = [
  { value: "tr", label: "Türkçe" },
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
];

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/;
const COUNTRY_RE = /^[A-Za-z]{2}$/;

const TURKISH_MAP: Record<string, string> = {
  ç: "c", Ç: "c",
  ğ: "g", Ğ: "g",
  ı: "i", İ: "i",
  ö: "o", Ö: "o",
  ş: "s", Ş: "s",
  ü: "u", Ü: "u",
};

/** Local, non-authoritative slug helper. Uniqueness is owned by the backend. */
export function slugify(input: string): string {
  const mapped = input
    .trim()
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TURKISH_MAP[ch] ?? ch)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  let slug = mapped
    .replace(/[\s_./\\]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");

  if (slug.length > 63) slug = slug.slice(0, 63);
  return slug.replace(/-+$/g, "");
}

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

type FieldKey = "name" | "slug" | "country";

const OrganizationSetupPage = () => {
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;
  const { createOrganization } = useOrganization();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [defaultLocale, setDefaultLocale] = useState<WorkspaceLocale>(
    lang === "en" || lang === "fr" ? lang : "tr",
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState<FieldKey | null>(null);
  const [created, setCreated] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSlugChange = (value: string) => {
    setSlugTouched(true);
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  };

  const handleCountryChange = (value: string) => {
    setCountryCode(value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2));
  };

  const validate = (): { message: string; field: FieldKey } | null => {
    const trimmedName = name.trim();
    if (!trimmedName) return { message: c.errNameRequired, field: "name" };
    if (trimmedName.length < 2 || trimmedName.length > 200) {
      return { message: c.errNameLength, field: "name" };
    }
    const trimmedSlug = slug.trim();
    if (!trimmedSlug) return { message: c.errSlugRequired, field: "slug" };
    if (!SLUG_RE.test(trimmedSlug)) return { message: c.errSlugFormat, field: "slug" };

    const trimmedCountry = countryCode.trim();
    if (trimmedCountry && !COUNTRY_RE.test(trimmedCountry)) {
      return { message: c.errCountryFormat, field: "country" };
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInvalidField(null);

    const problem = validate();
    if (problem) {
      setError(problem.message);
      setInvalidField(problem.field);
      return;
    }

    setSubmitting(true);
    try {
      const trimmedCountry = countryCode.trim();
      await createOrganization({
        name: name.trim(),
        slug: slug.trim(),
        defaultLocale,
        ...(trimmedCountry ? { countryCode: trimmedCountry.toUpperCase() } : {}),
      });
      setCreated(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : c.errSlugFormat);
    } finally {
      setSubmitting(false);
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

          <div className="mt-8 hidden lg:grid gap-3">
            {[
              { icon: Layers, label: c.pointBoundary, desc: c.pointBoundaryDesc },
              { icon: ShieldCheck, label: c.pointEvidence, desc: c.pointEvidenceDesc },
              { icon: FileCheck2, label: c.pointReports, desc: c.pointReportsDesc },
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

            {created ? (
              <div role="status" aria-live="polite" className="mt-4">
                <div className="h-11 w-11 rounded-2xl bg-cynify-teal/12 border border-cynify-teal/25 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-4">
                  {c.successTitle}
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground mt-2">{c.successBody}</p>
              </div>
            ) : (
              <>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-cynify-teal/12 border border-cynify-teal/25 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">{c.title}</h1>
                </div>
                <p className="text-sm text-muted-foreground mt-2 mb-7">{c.subtitle}</p>

                {error && (
                  <div role="alert" className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </div>
                )}

                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  <div>
                    <label htmlFor="org-name" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.nameLabel}
                    </label>
                    <Input
                      id="org-name"
                      type="text"
                      autoComplete="organization"
                      maxLength={200}
                      className="h-11 rounded-xl"
                      placeholder={c.namePlaceholder}
                      value={name}
                      aria-invalid={invalidField === "name"}
                      onChange={(e) => handleNameChange(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="org-slug" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.slugLabel}
                    </label>
                    <Input
                      id="org-slug"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={63}
                      className="h-11 rounded-xl font-mono text-sm"
                      placeholder="example-technologies"
                      value={slug}
                      aria-invalid={invalidField === "slug"}
                      aria-describedby="org-slug-help"
                      onChange={(e) => handleSlugChange(e.target.value)}
                    />
                    <p id="org-slug-help" className="mt-1.5 text-xs text-muted-foreground">
                      {c.slugHelp}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="org-country" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.countryLabel}{" "}
                      <span className="font-normal text-muted-foreground">({c.optional})</span>
                    </label>
                    <Input
                      id="org-country"
                      type="text"
                      autoComplete="country"
                      maxLength={2}
                      className="h-11 w-28 rounded-xl uppercase tracking-[0.2em]"
                      placeholder="TR"
                      value={countryCode}
                      aria-invalid={invalidField === "country"}
                      aria-describedby="org-country-help"
                      onChange={(e) => handleCountryChange(e.target.value)}
                    />
                    <p id="org-country-help" className="mt-1.5 text-xs text-muted-foreground">
                      {c.countryHelp}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="org-locale" className="text-sm font-medium text-foreground mb-1.5 block">
                      {c.localeLabel}
                    </label>
                    <select
                      id="org-locale"
                      className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      value={defaultLocale}
                      aria-describedby="org-locale-help"
                      onChange={(e) => {
                        const next = e.target.value;
                        if (next === "tr" || next === "en" || next === "fr") setDefaultLocale(next);
                      }}
                    >
                      {LOCALE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <p id="org-locale-help" className="mt-1.5 text-xs text-muted-foreground">
                      {c.localeHelp}
                    </p>
                  </div>

                  <Button className="w-full h-11 rounded-xl" size="lg" type="submit" disabled={submitting}>
                    {submitting ? c.submitting : c.submit}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrganizationSetupPage;
