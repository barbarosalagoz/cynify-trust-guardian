import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Building2, ShieldCheck, ClipboardCheck, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/db";
import type { Database } from "@/integrations/supabase/database.types";
import { useOrganization } from "@/contexts/OrganizationContext";
import { useLanguage, type Language } from "@/contexts/LanguageContext";

/**
 * Canonical AI Governance Workspace Setup.
 * Configures organisation governance defaults, then completes onboarding via
 * OrganizationContext.completeOnboarding(). This page never routes or redirects.
 */

const RETENTION_MIN = 30;
const RETENTION_MAX = 3650;

const copy: Record<Language, Record<string, string>> = {
  en: {
    eyebrow: "Workspace setup",
    title: "AI governance workspace setup",
    subtitle: "Confirm your organisation and set governance defaults for this workspace.",
    loading: "Loading workspace…",
    noOrgTitle: "Organisation workspace required",
    noOrgBody: "An organisation workspace must be created before governance setup can continue.",
    doneTitle: "Workspace setup complete",
    doneBody: "Governance configuration can continue inside the workspace.",
    blockedTitle: "Setup in progress",
    blockedBody: "Workspace setup is waiting for an organisation owner or administrator.",
    s1: "Organisation",
    s2: "Governance defaults",
    s3: "Review & complete",
    orgName: "Organisation name",
    orgSlug: "Workspace slug",
    orgCountry: "Country code",
    orgLocale: "Workspace language",
    notSet: "Not set",
    retention: "Data retention period (days)",
    retentionHelp: "Between 30 and 3650 days.",
    retentionError: "Enter a whole number between 30 and 3650.",
    mfa: "Require MFA for privileged workspace access",
    mfaHelp: "Recorded as a governance policy preference for privileged access.",
    llm: "AI-assisted narrative generation",
    llmHelp: "Allows AI-assisted narrative features where available.",
    sod: "Separation of duties",
    sodHelp: "Maintains reviewer and approver independence where supported.",
    domains: "Allowed email domains (optional)",
    domainsHelp: "Comma-separated, e.g. company.com, subsidiary.eu. Do not enter email addresses.",
    domainsError: "Enter valid domains only, separated by commas.",
    reviewBody: "After setup, you can begin your first AI governance assessment from the workspace.",
    submit: "Complete workspace setup",
    submitting: "Saving…",
    retry: "Retry",
    errLoad: "Unable to load governance settings.",
    errSave: "Unable to save organisation governance settings.",
    errComplete: "Unable to complete organisation onboarding.",
  },
  tr: {
    eyebrow: "Çalışma alanı kurulumu",
    title: "Yapay zekâ yönetişimi çalışma alanı kurulumu",
    subtitle: "Kuruluşunuzu doğrulayın ve bu çalışma alanı için yönetişim varsayılanlarını belirleyin.",
    loading: "Çalışma alanı yükleniyor…",
    noOrgTitle: "Kuruluş çalışma alanı gerekli",
    noOrgBody: "Yönetişim kurulumuna devam edebilmek için önce bir kuruluş çalışma alanı oluşturulmalıdır.",
    doneTitle: "Çalışma alanı kurulumu tamamlandı",
    doneBody: "Yönetişim yapılandırmasına çalışma alanı içinden devam edebilirsiniz.",
    blockedTitle: "Kurulum sürüyor",
    blockedBody: "Çalışma alanı kurulumu bir kuruluş sahibi veya yöneticisini bekliyor.",
    s1: "Kuruluş",
    s2: "Yönetişim varsayılanları",
    s3: "Gözden geçir ve tamamla",
    orgName: "Kuruluş adı",
    orgSlug: "Çalışma alanı kısa adı",
    orgCountry: "Ülke kodu",
    orgLocale: "Çalışma alanı dili",
    notSet: "Belirtilmemiş",
    retention: "Veri saklama süresi (gün)",
    retentionHelp: "30 ile 3650 gün arasında olmalıdır.",
    retentionError: "30 ile 3650 arasında tam sayı girin.",
    mfa: "Ayrıcalıklı çalışma alanı erişimi için MFA zorunlu olsun",
    mfaHelp: "Ayrıcalıklı erişim için yönetişim politikası tercihi olarak kaydedilir.",
    llm: "Yapay zekâ destekli anlatı oluşturma",
    llmHelp: "Uygun olduğu yerlerde yapay zekâ destekli anlatı özelliklerine izin verir.",
    sod: "Görevler ayrılığı",
    sodHelp: "Desteklendiği yerlerde inceleyen ve onaylayan bağımsızlığını korur.",
    domains: "İzin verilen e-posta alan adları (isteğe bağlı)",
    domainsHelp: "Virgülle ayırın, örn. company.com, subsidiary.eu. E-posta adresi girmeyin.",
    domainsError: "Yalnızca geçerli alan adlarını virgülle ayırarak girin.",
    reviewBody: "Kurulumdan sonra ilk yapay zekâ yönetişimi değerlendirmenizi çalışma alanından başlatabilirsiniz.",
    submit: "Çalışma alanı kurulumunu tamamla",
    submitting: "Kaydediliyor…",
    retry: "Yeniden dene",
    errLoad: "Yönetişim ayarları yüklenemedi.",
    errSave: "Kuruluş yönetişim ayarları kaydedilemedi.",
    errComplete: "Kuruluş kurulumu tamamlanamadı.",
  },
  fr: {
    eyebrow: "Configuration de l'espace de travail",
    title: "Configuration de l'espace de gouvernance de l'IA",
    subtitle: "Confirmez votre organisation et définissez les valeurs de gouvernance par défaut.",
    loading: "Chargement de l'espace de travail…",
    noOrgTitle: "Espace d'organisation requis",
    noOrgBody: "Un espace d'organisation doit être créé avant de poursuivre la configuration de la gouvernance.",
    doneTitle: "Configuration terminée",
    doneBody: "La configuration de la gouvernance peut se poursuivre dans l'espace de travail.",
    blockedTitle: "Configuration en cours",
    blockedBody: "La configuration attend un propriétaire ou un administrateur de l'organisation.",
    s1: "Organisation",
    s2: "Valeurs de gouvernance par défaut",
    s3: "Vérifier et terminer",
    orgName: "Nom de l'organisation",
    orgSlug: "Identifiant de l'espace",
    orgCountry: "Code pays",
    orgLocale: "Langue de l'espace",
    notSet: "Non défini",
    retention: "Durée de conservation des données (jours)",
    retentionHelp: "Entre 30 et 3650 jours.",
    retentionError: "Saisissez un nombre entier entre 30 et 3650.",
    mfa: "Exiger la MFA pour les accès privilégiés",
    mfaHelp: "Enregistré comme préférence de politique de gouvernance pour les accès privilégiés.",
    llm: "Génération de récits assistée par IA",
    llmHelp: "Autorise les fonctionnalités de récit assistées par IA lorsqu'elles sont disponibles.",
    sod: "Séparation des tâches",
    sodHelp: "Maintient l'indépendance entre relecteur et approbateur lorsque cela est pris en charge.",
    domains: "Domaines de messagerie autorisés (facultatif)",
    domainsHelp: "Séparés par des virgules, p. ex. company.com, subsidiary.eu. N'indiquez pas d'adresses e-mail.",
    domainsError: "Saisissez uniquement des domaines valides, séparés par des virgules.",
    reviewBody: "Après la configuration, vous pourrez lancer votre première évaluation de gouvernance de l'IA.",
    submit: "Terminer la configuration",
    submitting: "Enregistrement…",
    retry: "Réessayer",
    errLoad: "Impossible de charger les paramètres de gouvernance.",
    errSave: "Impossible d'enregistrer les paramètres de gouvernance de l'organisation.",
    errComplete: "Impossible de finaliser la configuration de l'organisation.",
  },
};

const DOMAIN_RE = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;

function normalizeDomains(raw: string): { domains: string[]; valid: boolean } {
  const parts = raw
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter((p) => p.length > 0);
  const domains: string[] = [];
  let valid = true;
  for (const p of parts) {
    if (/\s|@|\/|:|\*/.test(p) || !p.includes(".") || !DOMAIN_RE.test(p)) {
      valid = false;
      continue;
    }
    if (!domains.includes(p)) domains.push(p);
  }
  return { domains, valid };
}

type OrganizationSettingsRow = Database["public"]["Tables"]["organization_settings"]["Row"];
type OrganizationSettingsInsert = Database["public"]["Tables"]["organization_settings"]["Insert"];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 md:py-16">{children}</div>
    </div>
  );
}

function InfoCard({ title, body, icon }: { title: string; body: string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-6">
        <div className="mt-0.5 shrink-0 text-primary">{icon}</div>
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{body}</p>
        </div>
      </CardContent>
    </Card>
  );
}

const OnboardingPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const {
    loading,
    error,
    currentOrganization,
    currentMembership,
    onboardingCompleted,
    canCompleteOnboarding,
    completeOnboarding,
  } = useOrganization();

  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState(false);
  const [existingSettings, setExistingSettings] = useState<OrganizationSettingsRow | null>(null);
  const [retention, setRetention] = useState("");
  const [mfa, setMfa] = useState(false);
  const [llm, setLlm] = useState(false);
  const [sod, setSod] = useState(true);
  const [domainsInput, setDomainsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const orgId = currentOrganization?.id ?? null;
  const eligible = canCompleteOnboarding && !!currentOrganization;
  const genRef = useRef(0);

  useEffect(() => {
    if (!currentOrganization) return;
    setRetention(String(currentOrganization.data_retention_days ?? 365));
    setMfa(Boolean(currentOrganization.require_mfa_privileged));
    setLlm(Boolean(currentOrganization.llm_narrative_enabled));
  }, [currentOrganization]);

  useEffect(() => {
    if (!orgId || !eligible) return;
    const generation = ++genRef.current;
    let cancelled = false;
    setSettingsLoading(true);
    setSettingsError(false);

    void (async () => {
      const { data, error: settingsFetchError } = await supabase
        .from("organization_settings")
        .select("*")
        .eq("organization_id", orgId)
        .maybeSingle();

      if (cancelled || genRef.current !== generation) return;

      if (settingsFetchError) {
        setExistingSettings(null);
        setSettingsError(true);
        setSettingsLoading(false);
        return;
      }

      if (data) {
        setExistingSettings(data);
        setSod(Boolean(data.separation_of_duties));
        setDomainsInput((data.allowed_email_domains ?? []).join(", "));
      } else {
        setExistingSettings(null);
        setSod(true);
        setDomainsInput("");
      }
      setSettingsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [orgId, eligible, reloadKey]);

  const retentionValue = Number(retention);
  const retentionValid =
    /^\d+$/.test(retention.trim()) &&
    Number.isInteger(retentionValue) &&
    retentionValue >= RETENTION_MIN &&
    retentionValue <= RETENTION_MAX;

  const domainsResult = useMemo(() => normalizeDomains(domainsInput), [domainsInput]);
  const domainsValid = domainsResult.valid;
  const formValid = retentionValid && domainsValid;

  const handleSubmit = useCallback(async () => {
    if (!currentOrganization || !canCompleteOnboarding || submitting || !formValid) return;
    setSubmitting(true);
    setFormError(null);

    try {
      const { error: orgError } = await supabase
        .from("organizations")
        .update({
          data_retention_days: retentionValue,
          require_mfa_privileged: mfa,
          llm_narrative_enabled: llm,
        })
        .eq("id", currentOrganization.id);
      if (orgError) throw new Error("save");

      const payload: OrganizationSettingsInsert = {
        organization_id: currentOrganization.id,
        separation_of_duties: sod,
        allowed_email_domains: domainsResult.domains,
      };
      if (existingSettings) {
        payload.evidence_max_file_bytes = existingSettings.evidence_max_file_bytes;
        payload.evidence_allowed_mime_types = existingSettings.evidence_allowed_mime_types;
        payload.report_download_ttl_seconds = existingSettings.report_download_ttl_seconds;
        payload.settings = existingSettings.settings;
      }

      const { error: settingsUpsertError } = await supabase
        .from("organization_settings")
        .upsert(payload, { onConflict: "organization_id" });
      if (settingsUpsertError) throw new Error("save");

      try {
        await completeOnboarding();
      } catch {
        setFormError(c.errComplete);
        return;
      }
    } catch {
      setFormError(c.errSave);
    } finally {
      setSubmitting(false);
    }
  }, [
    currentOrganization,
    canCompleteOnboarding,
    submitting,
    formValid,
    retentionValue,
    mfa,
    llm,
    sod,
    domainsResult,
    existingSettings,
    completeOnboarding,
    c,
  ]);

  if (loading) {
    return (
      <Shell>
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span className="text-sm">{c.loading}</span>
        </div>
      </Shell>
    );
  }

  if (!currentOrganization) {
    return (
      <Shell>
        <InfoCard title={c.noOrgTitle} body={error ?? c.noOrgBody} icon={<Building2 className="h-6 w-6" />} />
      </Shell>
    );
  }

  if (onboardingCompleted) {
    return (
      <Shell>
        <InfoCard title={c.doneTitle} body={c.doneBody} icon={<CheckCircle2 className="h-6 w-6" />} />
      </Shell>
    );
  }

  if (!canCompleteOnboarding || !currentMembership) {
    return (
      <Shell>
        <InfoCard title={c.blockedTitle} body={c.blockedBody} icon={<ShieldCheck className="h-6 w-6" />} />
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="text-xs font-medium uppercase tracking-widest text-primary">{c.eyebrow}</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-foreground md:text-3xl">{c.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{c.subtitle}</p>

      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 space-y-0">
            <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">{c.s1}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {[
              { label: c.orgName, value: currentOrganization.name },
              { label: c.orgSlug, value: currentOrganization.slug },
              { label: c.orgCountry, value: currentOrganization.country_code || c.notSet },
              { label: c.orgLocale, value: currentOrganization.default_locale },
            ].map((f) => (
              <div key={f.label} className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">{f.label}</p>
                <p className="mt-1 text-sm font-medium text-foreground">{f.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 space-y-0">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">{c.s2}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {settingsLoading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {c.loading}
              </div>
            )}

            {settingsError && (
              <div className="flex items-start justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-sm text-destructive">{c.errLoad}</p>
                <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                  {c.retry}
                </Button>
              </div>
            )}

            <div>
              <Label htmlFor="retention">{c.retention}</Label>
              <Input
                id="retention"
                inputMode="numeric"
                className="mt-1.5 max-w-xs"
                value={retention}
                onChange={(e) => setRetention(e.target.value)}
                aria-invalid={!retentionValid}
                aria-describedby="retention-help"
              />
              <p id="retention-help" className={`mt-1.5 text-xs ${retentionValid ? "text-muted-foreground" : "text-destructive"}`}>
                {retentionValid ? c.retentionHelp : c.retentionError}
              </p>
            </div>

            {[
              { id: "mfa", label: c.mfa, help: c.mfaHelp, checked: mfa, set: setMfa },
              { id: "llm", label: c.llm, help: c.llmHelp, checked: llm, set: setLlm },
              { id: "sod", label: c.sod, help: c.sodHelp, checked: sod, set: setSod },
            ].map((row) => (
              <div key={row.id} className="flex items-start justify-between gap-4 rounded-lg bg-muted/40 p-3">
                <div>
                  <Label htmlFor={row.id} className="text-sm font-medium">{row.label}</Label>
                  <p className="mt-1 text-xs text-muted-foreground">{row.help}</p>
                </div>
                <Switch id={row.id} checked={row.checked} onCheckedChange={row.set} />
              </div>
            ))}

            <div>
              <Label htmlFor="domains">{c.domains}</Label>
              <Input
                id="domains"
                className="mt-1.5"
                placeholder="company.com, subsidiary.eu"
                value={domainsInput}
                onChange={(e) => setDomainsInput(e.target.value)}
                aria-invalid={!domainsValid}
                aria-describedby="domains-help"
              />
              <p id="domains-help" className={`mt-1.5 text-xs ${domainsValid ? "text-muted-foreground" : "text-destructive"}`}>
                {domainsValid ? c.domainsHelp : c.domainsError}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 space-y-0">
            <ClipboardCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">{c.s3}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{c.reviewBody}</p>

            {formError && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <p className="text-sm text-destructive">{formError}</p>
              </div>
            )}

            <Button
              size="lg"
              className="w-full sm:w-auto"
              disabled={settingsLoading || settingsError || submitting || !formValid || !canCompleteOnboarding}
              onClick={() => void handleSubmit()}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  {c.submitting}
                </>
              ) : (
                c.submit
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
};

export default OnboardingPage;
