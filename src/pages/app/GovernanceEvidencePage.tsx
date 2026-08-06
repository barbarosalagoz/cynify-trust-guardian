import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FileText,
  Loader2,
  Search,
  ShieldCheck,
  Upload,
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
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type EvidenceFile = Database["public"]["Tables"]["evidence_files"]["Row"];
type Assessment = Database["public"]["Tables"]["assessments"]["Row"];
type EvidenceScanStatus =
  Database["public"]["Enums"]["evidence_scan_status"];
type EvidenceReviewStatus =
  Database["public"]["Enums"]["evidence_review_status"];

type AssessmentOption = Pick<Assessment, "id" | "name" | "status">;
type Confidentiality = "internal" | "confidential" | "restricted";

interface UploadReservation {
  evidence_id: string;
  storage_bucket: string;
  storage_path: string;
  scan_status: EvidenceScanStatus;
  review_status: EvidenceReviewStatus;
  max_size_bytes: number;
}

interface UploadForm {
  file: File | null;
  assessmentId: string;
  documentType: string;
  confidentiality: Confidentiality;
  issuedAt: string;
  reviewDueAt: string;
  expiresAt: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/plain",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const EXTENSION_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  txt: "text/plain",
  csv: "text/csv",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const EMPTY_FORM: UploadForm = {
  file: null,
  assessmentId: "none",
  documentType: "",
  confidentiality: "confidential",
  issuedAt: "",
  reviewDueAt: "",
  expiresAt: "",
};

const scanStatuses: EvidenceScanStatus[] = [
  "pending",
  "quarantined",
  "scanning",
  "clean",
  "infected",
  "failed",
];

const scanStatusLabels: Record<
  Language,
  Record<EvidenceScanStatus, string>
> = {
  tr: {
    pending: "Tarama bekliyor",
    quarantined: "Karantinada",
    scanning: "Taranıyor",
    clean: "Temiz",
    infected: "Zararlı dosya",
    failed: "Tarama başarısız",
  },
  en: {
    pending: "Scan pending",
    quarantined: "Quarantined",
    scanning: "Scanning",
    clean: "Clean",
    infected: "Malware detected",
    failed: "Scan failed",
  },
  fr: {
    pending: "Analyse en attente",
    quarantined: "En quarantaine",
    scanning: "Analyse en cours",
    clean: "Sain",
    infected: "Fichier malveillant",
    failed: "Échec de l’analyse",
  },
};

const reviewStatusLabels: Record<
  Language,
  Record<EvidenceReviewStatus, string>
> = {
  tr: {
    uploaded: "Yüklendi",
    under_review: "İnceleniyor",
    verified: "Doğrulandı",
    rejected: "Reddedildi",
    expired: "Süresi doldu",
    deleted: "Silindi",
  },
  en: {
    uploaded: "Uploaded",
    under_review: "Under review",
    verified: "Verified",
    rejected: "Rejected",
    expired: "Expired",
    deleted: "Deleted",
  },
  fr: {
    uploaded: "Téléversé",
    under_review: "En cours de revue",
    verified: "Vérifié",
    rejected: "Rejeté",
    expired: "Expiré",
    deleted: "Supprimé",
  },
};

const copy = {
  tr: {
    title: "Kanıtlar",
    description:
      "Politika, kayıt, onay ve teknik belgeleri kurum kapsamındaki özel depolamada yönetin.",
    organizationScoped: "Kurum kapsamlı özel depolama",
    add: "Kanıt yükle",
    uploadTitle: "Yeni kanıt yükle",
    uploadDescription:
      "Dosya önce özel alana yüklenir ve güvenilir tarama servisi temiz olarak işaretleyene kadar indirilemez.",
    file: "Dosya",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX veya XLSX · En fazla 10 MB",
    assessment: "İlişkili değerlendirme",
    noAssessment: "Değerlendirmeye bağlama",
    documentType: "Belge türü",
    documentTypePlaceholder: "Örn. AI kullanım politikası",
    confidentiality: "Gizlilik",
    internal: "Kurum içi",
    confidential: "Gizli",
    restricted: "Kısıtlı",
    issuedAt: "Düzenlenme tarihi",
    reviewDueAt: "İnceleme tarihi",
    expiresAt: "Geçerlilik sonu",
    upload: "Güvenli biçimde yükle",
    uploading: "Yükleniyor...",
    cancel: "Vazgeç",
    requiredFile: "Yüklenecek dosyayı seçin.",
    invalidType: "Bu dosya türüne izin verilmiyor.",
    invalidSize: "Dosya 1 bayt ile 10 MB arasında olmalıdır.",
    invalidName: "Dosya adı 255 karakterden uzun olamaz.",
    invalidDates: "İnceleme ve geçerlilik tarihleri düzenlenme tarihinden önce olamaz.",
    uploadError: "Kanıt yüklenemedi.",
    uploadSuccess:
      "Dosya yüklendi. Güvenlik taraması tamamlanana kadar indirilemez.",
    loading: "Kanıtlar yükleniyor...",
    loadError: "Kanıtlar yüklenemedi.",
    downloadError: "Güvenli indirme bağlantısı oluşturulamadı.",
    download: "İndir",
    unavailable: "Tarama tamamlanmadan indirme kapalıdır",
    search: "Dosya adı, belge türü veya değerlendirme ara...",
    allScanStatuses: "Tüm tarama durumları",
    total: "Toplam kanıt",
    waiting: "Tarama bekleyen",
    clean: "Temiz dosya",
    verified: "Doğrulanmış",
    emptyTitle: "Henüz kanıt yüklenmedi",
    emptyDescription:
      "İlk belgeyi yükleyerek değerlendirmeleri gerçek kanıtlarla desteklemeye başlayın.",
    noResults: "Arama ve filtrelerle eşleşen kanıt bulunamadı.",
    assessmentNotLinked: "Değerlendirmeye bağlı değil",
    documentTypeNotSet: "Belge türü belirtilmedi",
    created: "Yüklendi",
    size: "Boyut",
    issued: "Düzenlenme",
    reviewDue: "İnceleme",
    expires: "Geçerlilik sonu",
    hashPending: "SHA-256 tarama servisi tarafından oluşturulacak",
    privateNotice:
      "Dosyalar herkese açık değildir. Pending, quarantined, scanning, infected ve failed durumlarındaki nesneler Storage RLS tarafından indirilemez.",
    permission:
      "Bu rol kanıtları görüntüleyebilir ancak yeni dosya yükleyemez.",
  },
  en: {
    title: "Evidence",
    description:
      "Manage policies, records, approvals, and technical documents in organization-scoped private storage.",
    organizationScoped: "Organization-scoped private storage",
    add: "Upload evidence",
    uploadTitle: "Upload new evidence",
    uploadDescription:
      "The file is placed in private storage and remains unavailable for download until a trusted scanner marks it clean.",
    file: "File",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX, or XLSX · Maximum 10 MB",
    assessment: "Related assessment",
    noAssessment: "Do not link to an assessment",
    documentType: "Document type",
    documentTypePlaceholder: "For example, AI use policy",
    confidentiality: "Confidentiality",
    internal: "Internal",
    confidential: "Confidential",
    restricted: "Restricted",
    issuedAt: "Issue date",
    reviewDueAt: "Review date",
    expiresAt: "Expiry date",
    upload: "Upload securely",
    uploading: "Uploading...",
    cancel: "Cancel",
    requiredFile: "Select a file to upload.",
    invalidType: "This file type is not allowed.",
    invalidSize: "The file must be between 1 byte and 10 MB.",
    invalidName: "The filename cannot exceed 255 characters.",
    invalidDates: "Review and expiry dates cannot be earlier than the issue date.",
    uploadError: "Evidence could not be uploaded.",
    uploadSuccess:
      "The file was uploaded. It cannot be downloaded until the security scan is complete.",
    loading: "Loading evidence...",
    loadError: "Evidence could not be loaded.",
    downloadError: "A secure download link could not be created.",
    download: "Download",
    unavailable: "Download is disabled until scanning is complete",
    search: "Search filename, document type, or assessment...",
    allScanStatuses: "All scan statuses",
    total: "Total evidence",
    waiting: "Awaiting scan",
    clean: "Clean files",
    verified: "Verified",
    emptyTitle: "No evidence uploaded yet",
    emptyDescription:
      "Upload the first document to support assessments with real evidence.",
    noResults: "No evidence matches the current search and filters.",
    assessmentNotLinked: "Not linked to an assessment",
    documentTypeNotSet: "Document type not specified",
    created: "Uploaded",
    size: "Size",
    issued: "Issued",
    reviewDue: "Review",
    expires: "Expires",
    hashPending: "SHA-256 will be produced by the scanning service",
    privateNotice:
      "Files are never public. Objects in pending, quarantined, scanning, infected, or failed states cannot be downloaded under Storage RLS.",
    permission:
      "This role can view evidence but cannot upload new files.",
  },
  fr: {
    title: "Preuves",
    description:
      "Gérez les politiques, dossiers, validations et documents techniques dans un stockage privé limité à l’organisation.",
    organizationScoped: "Stockage privé limité à l’organisation",
    add: "Téléverser une preuve",
    uploadTitle: "Téléverser une nouvelle preuve",
    uploadDescription:
      "Le fichier est placé dans un stockage privé et reste indisponible jusqu’à ce qu’un service d’analyse fiable le marque comme sain.",
    file: "Fichier",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX ou XLSX · Maximum 10 Mo",
    assessment: "Évaluation associée",
    noAssessment: "Ne pas associer à une évaluation",
    documentType: "Type de document",
    documentTypePlaceholder: "Par exemple, politique d’utilisation de l’IA",
    confidentiality: "Confidentialité",
    internal: "Interne",
    confidential: "Confidentiel",
    restricted: "Restreint",
    issuedAt: "Date d’émission",
    reviewDueAt: "Date de revue",
    expiresAt: "Date d’expiration",
    upload: "Téléverser en sécurité",
    uploading: "Téléversement...",
    cancel: "Annuler",
    requiredFile: "Sélectionnez un fichier à téléverser.",
    invalidType: "Ce type de fichier n’est pas autorisé.",
    invalidSize: "Le fichier doit contenir entre 1 octet et 10 Mo.",
    invalidName: "Le nom du fichier ne peut pas dépasser 255 caractères.",
    invalidDates:
      "Les dates de revue et d’expiration ne peuvent pas précéder la date d’émission.",
    uploadError: "La preuve n’a pas pu être téléversée.",
    uploadSuccess:
      "Le fichier a été téléversé. Il reste indisponible jusqu’à la fin de l’analyse de sécurité.",
    loading: "Chargement des preuves...",
    loadError: "Impossible de charger les preuves.",
    downloadError: "Impossible de créer un lien de téléchargement sécurisé.",
    download: "Télécharger",
    unavailable: "Téléchargement désactivé avant la fin de l’analyse",
    search: "Rechercher un fichier, type de document ou une évaluation...",
    allScanStatuses: "Tous les statuts d’analyse",
    total: "Total des preuves",
    waiting: "En attente d’analyse",
    clean: "Fichiers sains",
    verified: "Vérifiées",
    emptyTitle: "Aucune preuve téléversée",
    emptyDescription:
      "Téléversez le premier document pour appuyer les évaluations par des preuves réelles.",
    noResults: "Aucune preuve ne correspond aux filtres.",
    assessmentNotLinked: "Non associée à une évaluation",
    documentTypeNotSet: "Type de document non renseigné",
    created: "Téléversé",
    size: "Taille",
    issued: "Émis",
    reviewDue: "Revue",
    expires: "Expiration",
    hashPending: "Le SHA-256 sera produit par le service d’analyse",
    privateNotice:
      "Les fichiers ne sont jamais publics. Les objets en attente, quarantaine, analyse, infectés ou en échec ne peuvent pas être téléchargés selon les règles RLS.",
    permission:
      "Ce rôle peut consulter les preuves mais ne peut pas téléverser de fichiers.",
  },
} as const;

function formatDate(value: string | null, lang: Language): string | null {
  if (!value) return null;

  return new Intl.DateTimeFormat(
    lang === "tr" ? "tr-TR" : lang === "fr" ? "fr-FR" : "en-GB",
    { day: "2-digit", month: "short", year: "numeric" },
  ).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

function formatDateTime(value: string, lang: Language): string {
  return new Intl.DateTimeFormat(
    lang === "tr" ? "tr-TR" : lang === "fr" ? "fr-FR" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(new Date(value));
}

function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function declaredMimeType(file: File): string | null {
  const browserType = file.type.trim().toLowerCase().split(";")[0];
  if (ALLOWED_MIME_TYPES.has(browserType)) return browserType;

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME_TYPES[extension] ?? null;
}

function scanStatusClass(status: EvidenceScanStatus): string {
  if (status === "clean") {
    return "border-[hsl(var(--cynify-success))]/30 bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))]";
  }

  if (status === "infected" || status === "failed") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }

  if (status === "quarantined" || status === "scanning") {
    return "border-[hsl(var(--cynify-warning))]/30 bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))]";
  }

  return "border-primary/20 bg-primary/5 text-primary";
}

function reviewStatusClass(status: EvidenceReviewStatus): string {
  if (status === "verified") {
    return "border-[hsl(var(--cynify-success))]/30 text-[hsl(var(--cynify-success))]";
  }

  if (status === "rejected" || status === "expired") {
    return "border-destructive/30 text-destructive";
  }

  return "border-muted-foreground/20 text-muted-foreground";
}

function parseUploadReservation(value: unknown): UploadReservation {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid upload reservation response.");
  }

  const record = value as Record<string, unknown>;

  if (
    typeof record.evidence_id !== "string" ||
    typeof record.storage_bucket !== "string" ||
    typeof record.storage_path !== "string" ||
    typeof record.scan_status !== "string" ||
    typeof record.review_status !== "string" ||
    typeof record.max_size_bytes !== "number"
  ) {
    throw new Error("Invalid upload reservation response.");
  }

  return record as unknown as UploadReservation;
}

export default function GovernanceEvidencePage() {
  const { lang } = useLanguage();
  const { data: workspace, isLoading: workspaceLoading } =
    useCurrentWorkspace();
  const queryClient = useQueryClient();
  const c = copy[lang];

  const [search, setSearch] = useState("");
  const [scanFilter, setScanFilter] =
    useState<EvidenceScanStatus | "all">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<UploadForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [pageMessage, setPageMessage] = useState("");
  const [pageError, setPageError] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  const canUpload =
    workspace?.role === "owner" ||
    workspace?.role === "admin" ||
    workspace?.role === "auditor" ||
    workspace?.role === "reviewer" ||
    workspace?.role === "contributor";

  const assessmentsQuery = useQuery({
    queryKey: ["evidence-assessments", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    queryFn: async (): Promise<AssessmentOption[]> => {
      if (!workspace) return [];

      const { data, error } = await supabase
        .from("assessments")
        .select("id, name, status")
        .eq("organization_id", workspace.organizationId)
        .is("archived_at", null)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const evidenceQuery = useQuery({
    queryKey: ["evidence-files", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    queryFn: async (): Promise<EvidenceFile[]> => {
      if (!workspace) return [];

      const { data, error } = await supabase
        .from("evidence_files")
        .select("*")
        .eq("organization_id", workspace.organizationId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!workspace || !form.file) {
        throw new Error(c.requiredFile);
      }

      const file = form.file;
      const mimeType = declaredMimeType(file);

      if (!mimeType) {
        throw new Error(c.invalidType);
      }

      if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
        throw new Error(c.invalidSize);
      }

      if (file.name.length > 255) {
        throw new Error(c.invalidName);
      }

      if (
        form.issuedAt &&
        ((form.reviewDueAt && form.reviewDueAt < form.issuedAt) ||
          (form.expiresAt && form.expiresAt < form.issuedAt))
      ) {
        throw new Error(c.invalidDates);
      }

      const reservationResult = await supabase.rpc(
        "create_evidence_upload_for_current_user",
        {
          p_organization_id: workspace.organizationId,
          p_original_name: file.name,
          p_declared_mime_type: mimeType,
          p_size_bytes: file.size,
          p_assessment_id:
            form.assessmentId === "none" ? null : form.assessmentId,
          p_response_id: null,
          p_document_type: form.documentType.trim() || null,
          p_confidentiality: form.confidentiality,
          p_issued_at: form.issuedAt || null,
          p_review_due_at: form.reviewDueAt || null,
          p_expires_at: form.expiresAt || null,
        },
      );

      if (reservationResult.error) {
        throw reservationResult.error;
      }

      const reservation = parseUploadReservation(reservationResult.data);

      const uploadResult = await supabase.storage
        .from(reservation.storage_bucket)
        .upload(reservation.storage_path, file, {
          contentType: mimeType,
          upsert: false,
        });

      if (uploadResult.error) {
        await supabase.rpc("cancel_evidence_upload_for_current_user", {
          p_evidence_id: reservation.evidence_id,
        });

        throw uploadResult.error;
      }

      return reservation;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["evidence-files", workspace?.organizationId],
      });

      setForm(EMPTY_FORM);
      setFormError("");
      setPageError("");
      setPageMessage(c.uploadSuccess);
      setFileInputKey((current) => current + 1);
      setFormOpen(false);
    },
    onError: (caught: unknown) => {
      setFormError(caught instanceof Error ? caught.message : c.uploadError);
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (evidence: EvidenceFile) => {
      if (evidence.scan_status !== "clean") {
        throw new Error(c.unavailable);
      }

      const { data, error } = await supabase.storage
        .from(evidence.storage_bucket)
        .createSignedUrl(evidence.storage_path, 60);

      if (error) throw error;
      if (!data?.signedUrl) throw new Error(c.downloadError);

      return data.signedUrl;
    },
    onSuccess: (signedUrl) => {
      const anchor = document.createElement("a");
      anchor.href = signedUrl;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    },
    onError: (caught: unknown) => {
      setPageError(
        caught instanceof Error ? caught.message : c.downloadError,
      );
    },
  });

  const assessments = assessmentsQuery.data ?? [];
  const evidenceFiles = evidenceQuery.data ?? [];

  const assessmentNameMap = useMemo(
    () =>
      new Map(
        assessments.map((assessment) => [assessment.id, assessment.name]),
      ),
    [assessments],
  );

  const filteredEvidence = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLocaleLowerCase(lang === "tr" ? "tr-TR" : undefined);

    return evidenceFiles.filter((evidence) => {
      if (
        scanFilter !== "all" &&
        evidence.scan_status !== scanFilter
      ) {
        return false;
      }

      if (!normalizedSearch) return true;

      const assessmentName = evidence.assessment_id
        ? assessmentNameMap.get(evidence.assessment_id)
        : "";

      const haystack = [
        evidence.original_name,
        evidence.document_type,
        assessmentName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase(lang === "tr" ? "tr-TR" : undefined);

      return haystack.includes(normalizedSearch);
    });
  }, [
    assessmentNameMap,
    evidenceFiles,
    lang,
    scanFilter,
    search,
  ]);

  const summary = {
    total: evidenceFiles.length,
    waiting: evidenceFiles.filter((evidence) =>
      ["pending", "quarantined", "scanning"].includes(
        evidence.scan_status,
      ),
    ).length,
    clean: evidenceFiles.filter(
      (evidence) => evidence.scan_status === "clean",
    ).length,
    verified: evidenceFiles.filter(
      (evidence) => evidence.review_status === "verified",
    ).length,
  };

  const closeForm = () => {
    if (uploadMutation.isPending) return;
    setForm(EMPTY_FORM);
    setFormError("");
    setFileInputKey((current) => current + 1);
    setFormOpen(false);
  };

  if (
    workspaceLoading ||
    assessmentsQuery.isLoading ||
    evidenceQuery.isLoading
  ) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          {c.loading}
        </div>
      </div>
    );
  }

  if (assessmentsQuery.error || evidenceQuery.error) {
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
            <Badge
              variant="outline"
              className="border-primary/20 bg-primary/5 text-primary"
            >
              {c.organizationScoped}
            </Badge>

            {workspace ? (
              <Badge
                variant="outline"
                className="bg-muted/40 text-muted-foreground"
              >
                {workspace.name}
              </Badge>
            ) : null}
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground">
            {c.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {c.description}
          </p>
        </div>

        {canUpload && !formOpen ? (
          <Button
            type="button"
            size="lg"
            onClick={() => {
              setPageMessage("");
              setPageError("");
              setFormError("");
              setFormOpen(true);
            }}
          >
            <Upload className="mr-2 h-4 w-4" />
            {c.add}
          </Button>
        ) : null}
      </header>

      <section className="rounded-xl border border-primary/15 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {c.privateNotice}
          </p>
        </div>
      </section>

      {!canUpload ? (
        <section className="rounded-xl border bg-muted/25 p-4 text-sm text-muted-foreground">
          {c.permission}
        </section>
      ) : null}

      {pageMessage ? (
        <section className="rounded-xl border border-[hsl(var(--cynify-success))]/25 bg-[hsl(var(--cynify-success))]/10 p-4 text-sm text-[hsl(var(--cynify-success))]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{pageMessage}</p>
          </div>
        </section>
      ) : null}

      {pageError ? (
        <section className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{pageError}</p>
          </div>
        </section>
      ) : null}

      {formOpen && canUpload ? (
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-foreground">
                {c.uploadTitle}
              </h2>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {c.uploadDescription}
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeForm}
              disabled={uploadMutation.isPending}
              aria-label={c.cancel}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {formError ? (
            <div className="mt-5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {formError}
            </div>
          ) : null}

          <form
            className="mt-6 space-y-6"
            onSubmit={(event) => {
              event.preventDefault();
              setFormError("");
              setPageMessage("");
              setPageError("");
              uploadMutation.mutate();
            }}
          >
            <div>
              <Label htmlFor="evidence-file">{c.file}</Label>
              <Input
                key={fileInputKey}
                id="evidence-file"
                type="file"
                className="mt-1.5"
                accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.docx,.xlsx"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    file: event.target.files?.[0] ?? null,
                  }))
                }
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {c.fileHint}
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <Label htmlFor="evidence-assessment">
                  {c.assessment}
                </Label>
                <Select
                  value={form.assessmentId}
                  onValueChange={(value) =>
                    setForm((current) => ({
                      ...current,
                      assessmentId: value,
                    }))
                  }
                >
                  <SelectTrigger
                    id="evidence-assessment"
                    className="mt-1.5"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      {c.noAssessment}
                    </SelectItem>
                    {assessments.map((assessment) => (
                      <SelectItem
                        key={assessment.id}
                        value={assessment.id}
                      >
                        {assessment.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="evidence-document-type">
                  {c.documentType}
                </Label>
                <Input
                  id="evidence-document-type"
                  className="mt-1.5"
                  value={form.documentType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      documentType: event.target.value,
                    }))
                  }
                  placeholder={c.documentTypePlaceholder}
                  maxLength={100}
                />
              </div>

              <div>
                <Label htmlFor="evidence-confidentiality">
                  {c.confidentiality}
                </Label>
                <Select
                  value={form.confidentiality}
                  onValueChange={(value) =>
                    setForm((current) => ({
                      ...current,
                      confidentiality: value as Confidentiality,
                    }))
                  }
                >
                  <SelectTrigger
                    id="evidence-confidentiality"
                    className="mt-1.5"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">
                      {c.internal}
                    </SelectItem>
                    <SelectItem value="confidential">
                      {c.confidential}
                    </SelectItem>
                    <SelectItem value="restricted">
                      {c.restricted}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="evidence-issued-at">
                  {c.issuedAt}
                </Label>
                <Input
                  id="evidence-issued-at"
                  type="date"
                  className="mt-1.5"
                  value={form.issuedAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      issuedAt: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="evidence-review-due">
                  {c.reviewDueAt}
                </Label>
                <Input
                  id="evidence-review-due"
                  type="date"
                  className="mt-1.5"
                  value={form.reviewDueAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      reviewDueAt: event.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <Label htmlFor="evidence-expires-at">
                  {c.expiresAt}
                </Label>
                <Input
                  id="evidence-expires-at"
                  type="date"
                  className="mt-1.5"
                  value={form.expiresAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      expiresAt: event.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                disabled={uploadMutation.isPending}
              >
                {c.cancel}
              </Button>

              <Button
                type="submit"
                disabled={uploadMutation.isPending}
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {c.uploading}
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    {c.upload}
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: c.total, value: summary.total, icon: Database },
          { label: c.waiting, value: summary.waiting, icon: Clock },
          { label: c.clean, value: summary.clean, icon: ShieldCheck },
          { label: c.verified, value: summary.verified, icon: CheckCircle2 },
        ].map((item) => (
          <div key={item.label} className="card-stat">
            <item.icon className="mb-2 h-5 w-5 text-primary" />
            <p className="font-display text-2xl font-bold text-foreground">
              {item.value}
            </p>
            <p className="mt-1 text-xs font-medium text-foreground">
              {item.label}
            </p>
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
            value={scanFilter}
            onValueChange={(value) =>
              setScanFilter(value as EvidenceScanStatus | "all")
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {c.allScanStatuses}
              </SelectItem>
              {scanStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {scanStatusLabels[lang][status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      {evidenceFiles.length === 0 ? (
        <section className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <FileText className="h-7 w-7 text-primary" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-foreground">
            {c.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {c.emptyDescription}
          </p>
          {canUpload ? (
            <Button
              type="button"
              className="mt-6"
              onClick={() => {
                setPageMessage("");
                setPageError("");
                setFormError("");
                setFormOpen(true);
              }}
            >
              <Upload className="mr-2 h-4 w-4" />
              {c.add}
            </Button>
          ) : null}
        </section>
      ) : filteredEvidence.length === 0 ? (
        <section className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {c.noResults}
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {filteredEvidence.map((evidence) => {
            const assessmentName = evidence.assessment_id
              ? assessmentNameMap.get(evidence.assessment_id)
              : null;
            const issuedAt = formatDate(evidence.issued_at, lang);
            const reviewDueAt = formatDate(
              evidence.review_due_at,
              lang,
            );
            const expiresAt = formatDate(evidence.expires_at, lang);
            const downloadable = evidence.scan_status === "clean";

            return (
              <article
                key={evidence.id}
                className="rounded-2xl border bg-card p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="min-w-0 break-words font-display text-lg font-semibold text-foreground">
                        {evidence.original_name}
                      </h2>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${scanStatusClass(
                          evidence.scan_status,
                        )}`}
                      >
                        {scanStatusLabels[lang][evidence.scan_status]}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${reviewStatusClass(
                          evidence.review_status,
                        )}`}
                      >
                        {
                          reviewStatusLabels[lang][
                            evidence.review_status
                          ]
                        }
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {evidence.document_type ??
                        c.documentTypeNotSet}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      !downloadable ||
                      downloadMutation.isPending
                    }
                    title={
                      downloadable ? c.download : c.unavailable
                    }
                    onClick={() => {
                      setPageMessage("");
                      setPageError("");
                      downloadMutation.mutate(evidence);
                    }}
                  >
                    {downloadMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">
                      {c.download}
                    </span>
                  </Button>
                </div>

                <div className="mt-4 rounded-xl bg-muted/30 p-4">
                  <p className="text-sm font-medium text-foreground">
                    {assessmentName ?? c.assessmentNotLinked}
                  </p>

                  <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                    <span>
                      {c.size}: {formatBytes(evidence.size_bytes)}
                    </span>
                    <span>
                      {c.created}:{" "}
                      {formatDateTime(evidence.created_at, lang)}
                    </span>
                    {issuedAt ? (
                      <span>
                        {c.issued}: {issuedAt}
                      </span>
                    ) : null}
                    {reviewDueAt ? (
                      <span>
                        {c.reviewDue}: {reviewDueAt}
                      </span>
                    ) : null}
                    {expiresAt ? (
                      <span>
                        {c.expires}: {expiresAt}
                      </span>
                    ) : null}
                    <span className="capitalize">
                      {c.confidentiality}:{" "}
                      {
                        {
                          internal: c.internal,
                          confidential: c.confidential,
                          restricted: c.restricted,
                        }[
                          evidence.confidentiality as Confidentiality
                        ]
                      }
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    {evidence.sha256
                      ? `SHA-256: ${evidence.sha256}`
                      : c.hashPending}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}