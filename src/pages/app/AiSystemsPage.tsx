import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCircle2,
  Database,
  Edit3,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type AiSystem = Database["public"]["Tables"]["ai_systems"]["Row"];
type AiSystemInsert = Database["public"]["Tables"]["ai_systems"]["Insert"];
type AiSystemUpdate = Database["public"]["Tables"]["ai_systems"]["Update"];
type AiSystemStatus = Database["public"]["Enums"]["ai_system_status"];

type ProviderTrainingSetting = "unknown" | "yes" | "no" | "configurable";

interface FormState {
  name: string;
  providerName: string;
  businessPurpose: string;
  departments: string;
  modelName: string;
  modelVersion: string;
  deploymentModel: string;
  userPopulation: string;
  countriesOfUse: string;
  dataCategories: string;
  humanOversight: string;
  providerTrainsOnInput: ProviderTrainingSetting;
  retentionConfiguration: string;
  dataResidency: string;
  status: AiSystemStatus;
  aiActRole: string;
  aiActClassification: string;
  nextReviewAt: string;
  processesPersonalData: boolean;
  processesSpecialCategoryData: boolean;
  processesConfidentialData: boolean;
  automatedDecision: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  providerName: "",
  businessPurpose: "",
  departments: "",
  modelName: "",
  modelVersion: "",
  deploymentModel: "",
  userPopulation: "",
  countriesOfUse: "",
  dataCategories: "",
  humanOversight: "",
  providerTrainsOnInput: "unknown",
  retentionConfiguration: "",
  dataResidency: "",
  status: "discovered",
  aiActRole: "",
  aiActClassification: "",
  nextReviewAt: "",
  processesPersonalData: false,
  processesSpecialCategoryData: false,
  processesConfidentialData: false,
  automatedDecision: false,
};

const statusLabels: Record<Language, Record<AiSystemStatus, string>> = {
  tr: {
    discovered: "Keşfedildi",
    pending_review: "İnceleme bekliyor",
    approved: "Onaylandı",
    approved_with_restrictions: "Kısıtlı onay",
    rejected: "Reddedildi",
    suspended: "Askıya alındı",
    retired: "Kullanımdan kaldırıldı",
  },
  en: {
    discovered: "Discovered",
    pending_review: "Pending review",
    approved: "Approved",
    approved_with_restrictions: "Approved with restrictions",
    rejected: "Rejected",
    suspended: "Suspended",
    retired: "Retired",
  },
  fr: {
    discovered: "Découvert",
    pending_review: "En attente de revue",
    approved: "Approuvé",
    approved_with_restrictions: "Approuvé avec restrictions",
    rejected: "Rejeté",
    suspended: "Suspendu",
    retired: "Retiré",
  },
};

const copy = {
  tr: {
    title: "AI Sistemleri",
    description:
      "Kurumunuzun kullandığı, geliştirdiği veya üçüncü taraflardan aldığı AI sistemlerini gerçek envanterde yönetin.",
    add: "AI sistemi ekle",
    edit: "Sistemi düzenle",
    createTitle: "Yeni AI sistemi",
    editTitle: "AI sistemini düzenle",
    save: "Kaydet",
    saving: "Kaydediliyor...",
    cancel: "Vazgeç",
    delete: "Sil",
    search: "Sistem, sağlayıcı veya kullanım amacı ara...",
    allStatuses: "Tüm durumlar",
    total: "Toplam sistem",
    pending: "İnceleme bekleyen",
    personalData: "Kişisel veri işleyen",
    reviewDue: "İncelemesi yaklaşan",
    emptyTitle: "Henüz AI sistemi eklenmedi",
    emptyDescription:
      "İlk sistemi ekleyerek kurumunuzun gerçek AI envanterini oluşturmaya başlayın.",
    noResults: "Arama ve filtrelerle eşleşen sistem bulunamadı.",
    loading: "AI sistemleri yükleniyor...",
    loadError: "AI sistemleri yüklenemedi.",
    permission:
      "Bu rol sistemleri görüntüleyebilir; ekleme, düzenleme ve silme yetkisi bulunmuyor.",
    formRequired: "Sistem adı ve iş amacı zorunludur.",
    operationError: "İşlem tamamlanamadı.",
    deleteConfirm: "Bu AI sistemini kalıcı olarak silmek istediğinizden emin misiniz?",
    name: "Sistem / araç adı",
    provider: "Sağlayıcı",
    purpose: "İş amacı",
    departments: "Departmanlar",
    departmentsHint: "Virgülle ayırın",
    modelName: "Model adı",
    modelVersion: "Model sürümü",
    deployment: "Dağıtım modeli",
    population: "Kullanıcı kitlesi",
    countries: "Kullanıldığı ülkeler",
    countriesHint: "Virgülle ayırın",
    dataCategories: "Veri kategorileri",
    dataCategoriesHint: "Virgülle ayırın",
    oversight: "İnsan gözetimi",
    training: "Sağlayıcının girdilerle eğitim durumu",
    retention: "Veri saklama yapılandırması",
    residency: "Veri yerleşimi",
    residencyHint: "Virgülle ayırın",
    status: "Durum",
    aiActRole: "EU AI Act rolü",
    classification: "AI Act sınıflandırması",
    nextReview: "Sonraki inceleme tarihi",
    personalDataFlag: "Kişisel veri işler",
    specialDataFlag: "Özel nitelikli veri işler",
    confidentialFlag: "Gizli veri işler",
    automatedFlag: "Otomatik karar verir",
    unknown: "Bilinmiyor",
    yes: "Evet",
    no: "Hayır",
    configurable: "Yapılandırılabilir",
    ownerOnly: "Kurum kapsamlı canlı veri",
    updated: "Güncellendi",
    reviewNotSet: "İnceleme tarihi yok",
    providerNotSet: "Sağlayıcı belirtilmedi",
    departmentNotSet: "Departman belirtilmedi",
    purposeNotSet: "İş amacı belirtilmedi",
    systemCount: "sistem",
  },
  en: {
    title: "AI Systems",
    description:
      "Manage the live inventory of AI systems your organization uses, develops, or obtains from third parties.",
    add: "Add AI system",
    edit: "Edit system",
    createTitle: "New AI system",
    editTitle: "Edit AI system",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    delete: "Delete",
    search: "Search systems, providers, or business purpose...",
    allStatuses: "All statuses",
    total: "Total systems",
    pending: "Pending review",
    personalData: "Processing personal data",
    reviewDue: "Review approaching",
    emptyTitle: "No AI systems yet",
    emptyDescription:
      "Add the first system to begin building your organization's live AI inventory.",
    noResults: "No systems match the current search and filters.",
    loading: "Loading AI systems...",
    loadError: "AI systems could not be loaded.",
    permission:
      "This role can view systems but does not have permission to add, edit, or delete them.",
    formRequired: "System name and business purpose are required.",
    operationError: "The operation could not be completed.",
    deleteConfirm: "Are you sure you want to permanently delete this AI system?",
    name: "System / tool name",
    provider: "Provider",
    purpose: "Business purpose",
    departments: "Departments",
    departmentsHint: "Separate with commas",
    modelName: "Model name",
    modelVersion: "Model version",
    deployment: "Deployment model",
    population: "User population",
    countries: "Countries of use",
    countriesHint: "Separate with commas",
    dataCategories: "Data categories",
    dataCategoriesHint: "Separate with commas",
    oversight: "Human oversight",
    training: "Provider training on inputs",
    retention: "Retention configuration",
    residency: "Data residency",
    residencyHint: "Separate with commas",
    status: "Status",
    aiActRole: "EU AI Act role",
    classification: "AI Act classification",
    nextReview: "Next review date",
    personalDataFlag: "Processes personal data",
    specialDataFlag: "Processes special-category data",
    confidentialFlag: "Processes confidential data",
    automatedFlag: "Makes automated decisions",
    unknown: "Unknown",
    yes: "Yes",
    no: "No",
    configurable: "Configurable",
    ownerOnly: "Organization-scoped live data",
    updated: "Updated",
    reviewNotSet: "No review date",
    providerNotSet: "Provider not specified",
    departmentNotSet: "Department not specified",
    purposeNotSet: "Business purpose not specified",
    systemCount: "systems",
  },
  fr: {
    title: "Systèmes d’IA",
    description:
      "Gérez l’inventaire réel des systèmes d’IA utilisés, développés ou fournis par des tiers.",
    add: "Ajouter un système",
    edit: "Modifier le système",
    createTitle: "Nouveau système d’IA",
    editTitle: "Modifier le système d’IA",
    save: "Enregistrer",
    saving: "Enregistrement...",
    cancel: "Annuler",
    delete: "Supprimer",
    search: "Rechercher un système, fournisseur ou usage...",
    allStatuses: "Tous les statuts",
    total: "Total des systèmes",
    pending: "En attente de revue",
    personalData: "Traitant des données personnelles",
    reviewDue: "Revue proche",
    emptyTitle: "Aucun système d’IA",
    emptyDescription:
      "Ajoutez le premier système pour constituer l’inventaire réel de votre organisation.",
    noResults: "Aucun système ne correspond aux filtres.",
    loading: "Chargement des systèmes...",
    loadError: "Impossible de charger les systèmes d’IA.",
    permission:
      "Ce rôle peut consulter les systèmes mais ne peut pas les ajouter, modifier ou supprimer.",
    formRequired: "Le nom du système et la finalité sont obligatoires.",
    operationError: "L’opération n’a pas pu être terminée.",
    deleteConfirm: "Voulez-vous vraiment supprimer définitivement ce système d’IA ?",
    name: "Nom du système / outil",
    provider: "Fournisseur",
    purpose: "Finalité métier",
    departments: "Départements",
    departmentsHint: "Séparez par des virgules",
    modelName: "Nom du modèle",
    modelVersion: "Version du modèle",
    deployment: "Mode de déploiement",
    population: "Population d’utilisateurs",
    countries: "Pays d’utilisation",
    countriesHint: "Séparez par des virgules",
    dataCategories: "Catégories de données",
    dataCategoriesHint: "Séparez par des virgules",
    oversight: "Supervision humaine",
    training: "Entraînement du fournisseur sur les entrées",
    retention: "Configuration de conservation",
    residency: "Localisation des données",
    residencyHint: "Séparez par des virgules",
    status: "Statut",
    aiActRole: "Rôle selon l’AI Act",
    classification: "Classification AI Act",
    nextReview: "Prochaine date de revue",
    personalDataFlag: "Traite des données personnelles",
    specialDataFlag: "Traite des données sensibles",
    confidentialFlag: "Traite des données confidentielles",
    automatedFlag: "Prend des décisions automatisées",
    unknown: "Inconnu",
    yes: "Oui",
    no: "Non",
    configurable: "Configurable",
    ownerOnly: "Données réelles limitées à l’organisation",
    updated: "Mis à jour",
    reviewNotSet: "Aucune date de revue",
    providerNotSet: "Fournisseur non renseigné",
    departmentNotSet: "Département non renseigné",
    purposeNotSet: "Finalité non renseignée",
    systemCount: "systèmes",
  },
} as const;

const statusOptions: AiSystemStatus[] = [
  "discovered",
  "pending_review",
  "approved",
  "approved_with_restrictions",
  "rejected",
  "suspended",
  "retired",
];

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function nullableText(value: string): string | null {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

function dateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

function formatDate(value: string | null, lang: Language): string | null {
  if (!value) return null;

  return new Intl.DateTimeFormat(
    lang === "tr" ? "tr-TR" : lang === "fr" ? "fr-FR" : "en-GB",
    { day: "2-digit", month: "short", year: "numeric" },
  ).format(new Date(value));
}

function statusClass(status: AiSystemStatus): string {
  if (status === "approved") {
    return "border-[hsl(var(--cynify-success))]/30 text-[hsl(var(--cynify-success))]";
  }

  if (status === "rejected" || status === "suspended") {
    return "border-destructive/30 text-destructive";
  }

  if (status === "pending_review" || status === "approved_with_restrictions") {
    return "border-[hsl(var(--cynify-warning))]/30 text-[hsl(var(--cynify-warning))]";
  }

  return "border-primary/25 text-primary";
}

export default function AiSystemsPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { data: workspace, isLoading: workspaceLoading } = useCurrentWorkspace();
  const queryClient = useQueryClient();
  const c = copy[lang];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AiSystemStatus | "all">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingSystem, setEditingSystem] = useState<AiSystem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const canManage =
    workspace?.role === "owner" ||
    workspace?.role === "admin" ||
    workspace?.role === "auditor" ||
    workspace?.role === "reviewer";

  const systemsQuery = useQuery({
    queryKey: ["ai-systems", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    queryFn: async (): Promise<AiSystem[]> => {
      if (!workspace) return [];

      const { data, error } = await supabase
        .from("ai_systems")
        .select("*")
        .eq("organization_id", workspace.organizationId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!workspace || !user) {
        throw new Error(c.operationError);
      }

      const name = form.name.trim();
      const businessPurpose = form.businessPurpose.trim();

      if (name.length < 2 || businessPurpose.length < 2) {
        throw new Error(c.formRequired);
      }

      const nextReviewAt = form.nextReviewAt
        ? new Date(`${form.nextReviewAt}T12:00:00`).toISOString()
        : null;

      const commonPayload: AiSystemUpdate = {
        name,
        provider_name: nullableText(form.providerName),
        business_purpose: businessPurpose,
        departments: splitList(form.departments),
        model_name: nullableText(form.modelName),
        model_version: nullableText(form.modelVersion),
        deployment_model: nullableText(form.deploymentModel),
        user_population: nullableText(form.userPopulation),
        countries_of_use: splitList(form.countriesOfUse),
        data_categories: splitList(form.dataCategories),
        processes_personal_data: form.processesPersonalData,
        processes_special_category_data: form.processesSpecialCategoryData,
        processes_confidential_data: form.processesConfidentialData,
        automated_decision: form.automatedDecision,
        human_oversight: nullableText(form.humanOversight),
        provider_trains_on_input: form.providerTrainsOnInput,
        retention_configuration: nullableText(form.retentionConfiguration),
        data_residency: splitList(form.dataResidency),
        status: form.status,
        ai_act_role: nullableText(form.aiActRole),
        ai_act_classification: nullableText(form.aiActClassification),
        next_review_at: nextReviewAt,
      };

      if (editingSystem) {
        const { error } = await supabase
          .from("ai_systems")
          .update(commonPayload)
          .eq("id", editingSystem.id)
          .eq("organization_id", workspace.organizationId);

        if (error) throw error;
        return;
      }

      const createPayload: AiSystemInsert = {
        organization_id: workspace.organizationId,
        created_by: user.id,
        business_owner: user.id,
        name,
        business_purpose: businessPurpose,
        provider_name: nullableText(form.providerName),
        departments: splitList(form.departments),
        model_name: nullableText(form.modelName),
        model_version: nullableText(form.modelVersion),
        deployment_model: nullableText(form.deploymentModel),
        user_population: nullableText(form.userPopulation),
        countries_of_use: splitList(form.countriesOfUse),
        data_categories: splitList(form.dataCategories),
        processes_personal_data: form.processesPersonalData,
        processes_special_category_data: form.processesSpecialCategoryData,
        processes_confidential_data: form.processesConfidentialData,
        automated_decision: form.automatedDecision,
        human_oversight: nullableText(form.humanOversight),
        provider_trains_on_input: form.providerTrainsOnInput,
        retention_configuration: nullableText(form.retentionConfiguration),
        data_residency: splitList(form.dataResidency),
        status: form.status,
        ai_act_role: nullableText(form.aiActRole),
        ai_act_classification: nullableText(form.aiActClassification),
        next_review_at: nextReviewAt,
      };

      const { error } = await supabase.from("ai_systems").insert(createPayload);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["ai-systems", workspace?.organizationId],
      });
      setEditingSystem(null);
      setForm(EMPTY_FORM);
      setFormError("");
      setFormOpen(false);
    },
    onError: (caught: unknown) => {
      setFormError(caught instanceof Error ? caught.message : c.operationError);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (system: AiSystem) => {
      if (!workspace) throw new Error(c.operationError);

      const { error } = await supabase
        .from("ai_systems")
        .delete()
        .eq("id", system.id)
        .eq("organization_id", workspace.organizationId);

      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["ai-systems", workspace?.organizationId],
      });
    },
  });

  const systems = systemsQuery.data ?? [];

  const filteredSystems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase(
      lang === "tr" ? "tr-TR" : undefined,
    );

    return systems.filter((system) => {
      if (statusFilter !== "all" && system.status !== statusFilter) {
        return false;
      }

      if (!normalizedSearch) return true;

      const haystack = [
        system.name,
        system.provider_name,
        system.business_purpose,
        system.model_name,
        system.departments.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase(lang === "tr" ? "tr-TR" : undefined);

      return haystack.includes(normalizedSearch);
    });
  }, [lang, search, statusFilter, systems]);

  const reviewThreshold = Date.now() + 30 * 24 * 60 * 60 * 1000;

  const summary = {
    total: systems.length,
    pending: systems.filter((system) => system.status === "pending_review").length,
    personalData: systems.filter((system) => system.processes_personal_data).length,
    reviewDue: systems.filter((system) => {
      if (!system.next_review_at) return false;
      const timestamp = new Date(system.next_review_at).getTime();
      return timestamp >= Date.now() && timestamp <= reviewThreshold;
    }).length,
  };

  const openCreateForm = () => {
    setEditingSystem(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(true);
  };

  const openEditForm = (system: AiSystem) => {
    setEditingSystem(system);
    setForm({
      name: system.name,
      providerName: system.provider_name ?? "",
      businessPurpose: system.business_purpose,
      departments: system.departments.join(", "),
      modelName: system.model_name ?? "",
      modelVersion: system.model_version ?? "",
      deploymentModel: system.deployment_model ?? "",
      userPopulation: system.user_population ?? "",
      countriesOfUse: system.countries_of_use.join(", "),
      dataCategories: system.data_categories.join(", "),
      humanOversight: system.human_oversight ?? "",
      providerTrainsOnInput:
        (system.provider_trains_on_input as ProviderTrainingSetting) ?? "unknown",
      retentionConfiguration: system.retention_configuration ?? "",
      dataResidency: system.data_residency.join(", "),
      status: system.status,
      aiActRole: system.ai_act_role ?? "",
      aiActClassification: system.ai_act_classification ?? "",
      nextReviewAt: dateInputValue(system.next_review_at),
      processesPersonalData: system.processes_personal_data,
      processesSpecialCategoryData: system.processes_special_category_data,
      processesConfidentialData: system.processes_confidential_data,
      automatedDecision: system.automated_decision,
    });
    setFormError("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    if (saveMutation.isPending) return;
    setEditingSystem(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(false);
  };

  const handleDelete = (system: AiSystem) => {
    if (!window.confirm(c.deleteConfirm)) return;
    deleteMutation.mutate(system);
  };

  if (workspaceLoading || systemsQuery.isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          {c.loading}
        </div>
      </div>
    );
  }

  if (systemsQuery.error) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-destructive">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5" />
          <p className="text-sm font-medium">{c.loadError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
              {c.ownerOnly}
            </Badge>
            {workspace && (
              <Badge variant="outline" className="bg-muted/40 text-muted-foreground">
                {workspace.name}
              </Badge>
            )}
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground">{c.title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {c.description}
          </p>
        </div>

        {canManage && !formOpen && (
          <Button type="button" size="lg" onClick={openCreateForm}>
            <Plus className="mr-2 h-4 w-4" />
            {c.add}
          </Button>
        )}
      </header>

      {!canManage && (
        <div className="rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm text-muted-foreground">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p>{c.permission}</p>
          </div>
        </div>
      )}

      {formOpen && canManage && (
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-foreground">
                {editingSystem ? c.editTitle : c.createTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {workspace?.name}
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeForm}
              disabled={saveMutation.isPending}
              aria-label={c.cancel}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {formError && (
            <div className="mt-5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {formError}
            </div>
          )}

          <form
            className="mt-6 space-y-6"
            onSubmit={(event) => {
              event.preventDefault();
              setFormError("");
              saveMutation.mutate();
            }}
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <Label htmlFor="ai-system-name">{c.name}</Label>
                <Input
                  id="ai-system-name"
                  className="mt-1.5"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  maxLength={200}
                  required
                />
              </div>

              <div>
                <Label htmlFor="ai-system-provider">{c.provider}</Label>
                <Input
                  id="ai-system-provider"
                  className="mt-1.5"
                  value={form.providerName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      providerName: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="ai-system-purpose">{c.purpose}</Label>
                <textarea
                  id="ai-system-purpose"
                  className="mt-1.5 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  value={form.businessPurpose}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      businessPurpose: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="ai-system-departments">{c.departments}</Label>
                <Input
                  id="ai-system-departments"
                  className="mt-1.5"
                  value={form.departments}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      departments: event.target.value,
                    }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">{c.departmentsHint}</p>
              </div>

              <div>
                <Label htmlFor="ai-system-deployment">{c.deployment}</Label>
                <Input
                  id="ai-system-deployment"
                  className="mt-1.5"
                  value={form.deploymentModel}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      deploymentModel: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-model">{c.modelName}</Label>
                <Input
                  id="ai-system-model"
                  className="mt-1.5"
                  value={form.modelName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      modelName: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-version">{c.modelVersion}</Label>
                <Input
                  id="ai-system-version"
                  className="mt-1.5"
                  value={form.modelVersion}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      modelVersion: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-population">{c.population}</Label>
                <Input
                  id="ai-system-population"
                  className="mt-1.5"
                  value={form.userPopulation}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      userPopulation: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-countries">{c.countries}</Label>
                <Input
                  id="ai-system-countries"
                  className="mt-1.5"
                  value={form.countriesOfUse}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      countriesOfUse: event.target.value,
                    }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">{c.countriesHint}</p>
              </div>

              <div>
                <Label htmlFor="ai-system-data-categories">{c.dataCategories}</Label>
                <Input
                  id="ai-system-data-categories"
                  className="mt-1.5"
                  value={form.dataCategories}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dataCategories: event.target.value,
                    }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  {c.dataCategoriesHint}
                </p>
              </div>

              <div>
                <Label htmlFor="ai-system-status">{c.status}</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    setForm((current) => ({
                      ...current,
                      status: value as AiSystemStatus,
                    }))
                  }
                >
                  <SelectTrigger id="ai-system-status" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {statusLabels[lang][status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="ai-system-training">{c.training}</Label>
                <Select
                  value={form.providerTrainsOnInput}
                  onValueChange={(value) =>
                    setForm((current) => ({
                      ...current,
                      providerTrainsOnInput: value as ProviderTrainingSetting,
                    }))
                  }
                >
                  <SelectTrigger id="ai-system-training" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unknown">{c.unknown}</SelectItem>
                    <SelectItem value="yes">{c.yes}</SelectItem>
                    <SelectItem value="no">{c.no}</SelectItem>
                    <SelectItem value="configurable">{c.configurable}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="ai-system-retention">{c.retention}</Label>
                <Input
                  id="ai-system-retention"
                  className="mt-1.5"
                  value={form.retentionConfiguration}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      retentionConfiguration: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-residency">{c.residency}</Label>
                <Input
                  id="ai-system-residency"
                  className="mt-1.5"
                  value={form.dataResidency}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dataResidency: event.target.value,
                    }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">{c.residencyHint}</p>
              </div>

              <div>
                <Label htmlFor="ai-system-ai-act-role">{c.aiActRole}</Label>
                <Input
                  id="ai-system-ai-act-role"
                  className="mt-1.5"
                  value={form.aiActRole}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      aiActRole: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-classification">{c.classification}</Label>
                <Input
                  id="ai-system-classification"
                  className="mt-1.5"
                  value={form.aiActClassification}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      aiActClassification: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="ai-system-next-review">{c.nextReview}</Label>
                <Input
                  id="ai-system-next-review"
                  type="date"
                  className="mt-1.5"
                  value={form.nextReviewAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      nextReviewAt: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="ai-system-oversight">{c.oversight}</Label>
                <textarea
                  id="ai-system-oversight"
                  className="mt-1.5 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  value={form.humanOversight}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      humanOversight: event.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  key: "processesPersonalData",
                  label: c.personalDataFlag,
                  checked: form.processesPersonalData,
                },
                {
                  key: "processesSpecialCategoryData",
                  label: c.specialDataFlag,
                  checked: form.processesSpecialCategoryData,
                },
                {
                  key: "processesConfidentialData",
                  label: c.confidentialFlag,
                  checked: form.processesConfidentialData,
                },
                {
                  key: "automatedDecision",
                  label: c.automatedFlag,
                  checked: form.automatedDecision,
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border bg-muted/25 p-4 text-sm text-foreground"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                    checked={item.checked}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [item.key]: event.target.checked,
                      }))
                    }
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                disabled={saveMutation.isPending}
              >
                {c.cancel}
              </Button>

              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {c.saving}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    {c.save}
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: c.total, value: summary.total, icon: Bot },
          { label: c.pending, value: summary.pending, icon: AlertTriangle },
          { label: c.personalData, value: summary.personalData, icon: Database },
          { label: c.reviewDue, value: summary.reviewDue, icon: CalendarClock },
        ].map((item) => (
          <div key={item.label} className="card-stat">
            <item.icon className="mb-2 h-5 w-5 text-primary" />
            <p className="font-display text-2xl font-bold text-foreground">{item.value}</p>
            <p className="mt-1 text-xs font-medium text-foreground">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border bg-card p-4 shadow-sm md:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_230px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={c.search}
              className="pl-9"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as AiSystemStatus | "all")
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{c.allStatuses}</SelectItem>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusLabels[lang][status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      {deleteMutation.error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {deleteMutation.error instanceof Error
            ? deleteMutation.error.message
            : c.operationError}
        </div>
      )}

      {systems.length === 0 ? (
        <section className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <Bot className="h-7 w-7 text-primary" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-foreground">
            {c.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {c.emptyDescription}
          </p>
          {canManage && (
            <Button type="button" className="mt-6" onClick={openCreateForm}>
              <Plus className="mr-2 h-4 w-4" />
              {c.add}
            </Button>
          )}
        </section>
      ) : filteredSystems.length === 0 ? (
        <section className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {c.noResults}
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {filteredSystems.map((system) => {
            const reviewDate = formatDate(system.next_review_at, lang);

            return (
              <article key={system.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-foreground">
                        {system.name}
                      </h2>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${statusClass(system.status)}`}
                      >
                        {statusLabels[lang][system.status]}
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {system.provider_name ?? c.providerNotSet}
                    </p>
                  </div>

                  {canManage && (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => openEditForm(system)}
                        aria-label={c.edit}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(system)}
                        disabled={deleteMutation.isPending}
                        aria-label={c.delete}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-foreground">
                  {system.business_purpose || c.purposeNotSet}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {system.processes_personal_data && (
                    <Badge variant="outline" className="text-[10px]">
                      {c.personalDataFlag}
                    </Badge>
                  )}
                  {system.processes_special_category_data && (
                    <Badge variant="outline" className="text-[10px]">
                      {c.specialDataFlag}
                    </Badge>
                  )}
                  {system.processes_confidential_data && (
                    <Badge variant="outline" className="text-[10px]">
                      {c.confidentialFlag}
                    </Badge>
                  )}
                  {system.automated_decision && (
                    <Badge variant="outline" className="text-[10px]">
                      {c.automatedFlag}
                    </Badge>
                  )}
                </div>

                <dl className="mt-5 grid gap-3 border-t pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">{c.departments}</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {system.departments.length > 0
                        ? system.departments.join(", ")
                        : c.departmentNotSet}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{c.nextReview}</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {reviewDate ?? c.reviewNotSet}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-[10px] text-muted-foreground">
                  {c.updated}:{" "}
                  {formatDate(system.updated_at, lang) ?? system.updated_at}
                </p>
              </article>
            );
          })}
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        {systems.length} {c.systemCount}
      </p>
    </div>
  );
}