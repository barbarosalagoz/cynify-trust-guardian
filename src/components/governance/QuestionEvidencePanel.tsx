import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Plus,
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
import type { Language } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type EvidenceFile = Database["public"]["Tables"]["evidence_files"]["Row"];
type EvidenceScanStatus =
  Database["public"]["Enums"]["evidence_scan_status"];
type EvidenceReviewStatus =
  Database["public"]["Enums"]["evidence_review_status"];

type Confidentiality = "internal" | "confidential" | "restricted";

interface QuestionEvidencePanelProps {
  organizationId: string;
  assessmentId: string;
  responseId: string;
  editable: boolean;
  uiLang: Language;
}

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
  documentType: string;
  confidentiality: Confidentiality;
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
  documentType: "",
  confidentiality: "confidential",
};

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
    title: "Bu yanıta bağlı kanıtlar",
    description:
      "Bu sorunun yanıtını destekleyen dosyalar assessment ve response kapsamına güvenli biçimde bağlanır.",
    add: "Kanıt ekle",
    close: "Vazgeç",
    file: "Dosya",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX veya XLSX · En fazla 10 MB",
    documentType: "Belge türü",
    documentTypePlaceholder: "Örn. AI araç envanteri",
    confidentiality: "Gizlilik",
    internal: "Kurum içi",
    confidential: "Gizli",
    restricted: "Kısıtlı",
    upload: "Bu yanıta yükle",
    uploading: "Yükleniyor...",
    requiredFile: "Yüklenecek dosyayı seçin.",
    invalidType: "Bu dosya türüne izin verilmiyor.",
    invalidSize: "Dosya 1 bayt ile 10 MB arasında olmalıdır.",
    invalidName: "Dosya adı 255 karakterden uzun olamaz.",
    uploadError: "Kanıt bu yanıta yüklenemedi.",
    uploadSuccess:
      "Kanıt yanıta bağlandı. Güvenlik taraması tamamlanana kadar indirilemez.",
    loadError: "Bu yanıta bağlı kanıtlar yüklenemedi.",
    empty: "Bu yanıta henüz kanıt bağlanmadı.",
    locked:
      "Değerlendirme salt okunur durumda olduğu için yeni kanıt yüklenemez.",
    download: "İndir",
    unavailable: "Güvenlik taraması tamamlanmadan indirilemez",
    size: "Boyut",
    hashPending: "SHA-256 tarama servisi tarafından oluşturulacak",
  },
  en: {
    title: "Evidence linked to this response",
    description:
      "Files supporting this answer are securely linked within the assessment and response scope.",
    add: "Add evidence",
    close: "Cancel",
    file: "File",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX, or XLSX · Maximum 10 MB",
    documentType: "Document type",
    documentTypePlaceholder: "For example, AI tool inventory",
    confidentiality: "Confidentiality",
    internal: "Internal",
    confidential: "Confidential",
    restricted: "Restricted",
    upload: "Upload to this response",
    uploading: "Uploading...",
    requiredFile: "Select a file to upload.",
    invalidType: "This file type is not allowed.",
    invalidSize: "The file must be between 1 byte and 10 MB.",
    invalidName: "The filename cannot exceed 255 characters.",
    uploadError: "Evidence could not be uploaded to this response.",
    uploadSuccess:
      "Evidence was linked to the response. It cannot be downloaded until the security scan is complete.",
    loadError: "Evidence linked to this response could not be loaded.",
    empty: "No evidence is linked to this response yet.",
    locked:
      "New evidence cannot be uploaded while the assessment is read-only.",
    download: "Download",
    unavailable: "Unavailable until the security scan is complete",
    size: "Size",
    hashPending: "SHA-256 will be produced by the scanning service",
  },
  fr: {
    title: "Preuves associées à cette réponse",
    description:
      "Les fichiers qui appuient cette réponse sont associés de manière sécurisée à l’évaluation et à la réponse.",
    add: "Ajouter une preuve",
    close: "Annuler",
    file: "Fichier",
    fileHint: "PDF, PNG, JPG, TXT, CSV, DOCX ou XLSX · Maximum 10 Mo",
    documentType: "Type de document",
    documentTypePlaceholder: "Par exemple, inventaire des outils d’IA",
    confidentiality: "Confidentialité",
    internal: "Interne",
    confidential: "Confidentiel",
    restricted: "Restreint",
    upload: "Téléverser pour cette réponse",
    uploading: "Téléversement...",
    requiredFile: "Sélectionnez un fichier à téléverser.",
    invalidType: "Ce type de fichier n’est pas autorisé.",
    invalidSize: "Le fichier doit contenir entre 1 octet et 10 Mo.",
    invalidName: "Le nom du fichier ne peut pas dépasser 255 caractères.",
    uploadError: "La preuve n’a pas pu être associée à cette réponse.",
    uploadSuccess:
      "La preuve a été associée à la réponse. Elle reste indisponible jusqu’à la fin de l’analyse de sécurité.",
    loadError:
      "Impossible de charger les preuves associées à cette réponse.",
    empty: "Aucune preuve n’est encore associée à cette réponse.",
    locked:
      "Aucune nouvelle preuve ne peut être téléversée lorsque l’évaluation est en lecture seule.",
    download: "Télécharger",
    unavailable: "Indisponible avant la fin de l’analyse de sécurité",
    size: "Taille",
    hashPending: "Le SHA-256 sera produit par le service d’analyse",
  },
} as const;

function declaredMimeType(file: File): string | null {
  const browserType = file.type.trim().toLowerCase().split(";")[0];
  if (ALLOWED_MIME_TYPES.has(browserType)) return browserType;

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME_TYPES[extension] ?? null;
}

function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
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

export default function QuestionEvidencePanel({
  organizationId,
  assessmentId,
  responseId,
  editable,
  uiLang,
}: QuestionEvidencePanelProps) {
  const { data: workspace } = useCurrentWorkspace();
  const queryClient = useQueryClient();
  const c = copy[uiLang];

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<UploadForm>(EMPTY_FORM);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const roleCanUpload =
    workspace?.role === "owner" ||
    workspace?.role === "admin" ||
    workspace?.role === "auditor" ||
    workspace?.role === "reviewer" ||
    workspace?.role === "contributor";

  const canUpload =
    editable &&
    roleCanUpload &&
    workspace?.organizationId === organizationId;

  const evidenceQuery = useQuery({
    queryKey: [
      "question-evidence",
      organizationId,
      assessmentId,
      responseId,
    ],
    enabled: Boolean(organizationId && assessmentId && responseId),
    queryFn: async (): Promise<EvidenceFile[]> => {
      const linksResult = await supabase
        .from("response_evidence_links")
        .select("evidence_id")
        .eq("organization_id", organizationId)
        .eq("response_id", responseId);

      if (linksResult.error) throw linksResult.error;

      const evidenceIds = (linksResult.data ?? []).map(
        (link) => link.evidence_id,
      );

      if (evidenceIds.length === 0) return [];

      const evidenceResult = await supabase
        .from("evidence_files")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("assessment_id", assessmentId)
        .in("id", evidenceIds)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (evidenceResult.error) throw evidenceResult.error;
      return evidenceResult.data ?? [];
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!form.file) {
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

      const reservationResult = await supabase.rpc(
        "create_evidence_upload_for_current_user",
        {
          p_organization_id: organizationId,
          p_original_name: file.name,
          p_declared_mime_type: mimeType,
          p_size_bytes: file.size,
          p_assessment_id: assessmentId,
          p_response_id: responseId,
          p_document_type: form.documentType.trim() || null,
          p_confidentiality: form.confidentiality,
          p_issued_at: null,
          p_review_due_at: null,
          p_expires_at: null,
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
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "question-evidence",
            organizationId,
            assessmentId,
            responseId,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: ["evidence-files", organizationId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["governance-dashboard", organizationId],
        }),
      ]);

      setForm(EMPTY_FORM);
      setFileInputKey((current) => current + 1);
      setErrorMessage("");
      setMessage(c.uploadSuccess);
      setFormOpen(false);
    },
    onError: (caught: unknown) => {
      setMessage("");
      setErrorMessage(
        caught instanceof Error ? caught.message : c.uploadError,
      );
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
      if (!data?.signedUrl) throw new Error(c.unavailable);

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
      setMessage("");
      setErrorMessage(
        caught instanceof Error ? caught.message : c.unavailable,
      );
    },
  });

  const evidenceFiles = evidenceQuery.data ?? [];

  const pendingCount = useMemo(
    () =>
      evidenceFiles.filter(
        (evidence) => evidence.scan_status !== "clean",
      ).length,
    [evidenceFiles],
  );

  const closeForm = () => {
    if (uploadMutation.isPending) return;
    setForm(EMPTY_FORM);
    setFileInputKey((current) => current + 1);
    setErrorMessage("");
    setFormOpen(false);
  };

  return (
    <section className="mt-4 rounded-xl border bg-muted/20 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {c.title}
            </h3>
            <Badge variant="outline" className="text-[10px]">
              {evidenceFiles.length}
            </Badge>
            {pendingCount > 0 ? (
              <Badge
                variant="outline"
                className="border-primary/20 bg-primary/5 text-[10px] text-primary"
              >
                {pendingCount} {scanStatusLabels[uiLang].pending}
              </Badge>
            ) : null}
          </div>

          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {c.description}
          </p>
        </div>

        {canUpload && !formOpen ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setMessage("");
              setErrorMessage("");
              setFormOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            {c.add}
          </Button>
        ) : null}
      </div>

      {!editable ? (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{c.locked}</p>
        </div>
      ) : null}

      {evidenceQuery.isLoading ? (
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          {c.title}
        </div>
      ) : evidenceQuery.error ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{c.loadError}</p>
        </div>
      ) : null}

      {message ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[hsl(var(--cynify-success))]/25 bg-[hsl(var(--cynify-success))]/10 p-3 text-xs text-[hsl(var(--cynify-success))]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{message}</p>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      {formOpen && canUpload ? (
        <form
          className="mt-4 space-y-4 rounded-xl border bg-background p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setMessage("");
            setErrorMessage("");
            uploadMutation.mutate();
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                {c.add}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {c.fileHint}
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeForm}
              disabled={uploadMutation.isPending}
              aria-label={c.close}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div>
            <Label htmlFor={`question-evidence-file-${responseId}`}>
              {c.file}
            </Label>
            <Input
              key={fileInputKey}
              id={`question-evidence-file-${responseId}`}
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor={`question-evidence-document-type-${responseId}`}
              >
                {c.documentType}
              </Label>
              <Input
                id={`question-evidence-document-type-${responseId}`}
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
              <Label
                htmlFor={`question-evidence-confidentiality-${responseId}`}
              >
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
                  id={`question-evidence-confidentiality-${responseId}`}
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
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={uploadMutation.isPending}
            >
              {c.close}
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
      ) : null}

      {!evidenceQuery.isLoading &&
      !evidenceQuery.error &&
      evidenceFiles.length === 0 ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          <FileText className="h-4 w-4 shrink-0" />
          <p>{c.empty}</p>
        </div>
      ) : null}

      {evidenceFiles.length > 0 ? (
        <div className="mt-4 grid gap-3">
          {evidenceFiles.map((evidence) => {
            const downloadable = evidence.scan_status === "clean";

            return (
              <article
                key={evidence.id}
                className="rounded-xl border bg-background p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-foreground">
                      {evidence.original_name}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${scanStatusClass(
                          evidence.scan_status,
                        )}`}
                      >
                        {scanStatusLabels[uiLang][evidence.scan_status]}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${reviewStatusClass(
                          evidence.review_status,
                        )}`}
                      >
                        {
                          reviewStatusLabels[uiLang][
                            evidence.review_status
                          ]
                        }
                      </Badge>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      !downloadable || downloadMutation.isPending
                    }
                    title={
                      downloadable ? c.download : c.unavailable
                    }
                    onClick={() => {
                      setMessage("");
                      setErrorMessage("");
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

                <div className="mt-3 grid gap-2 text-[11px] text-muted-foreground sm:grid-cols-2">
                  <span>
                    {c.size}: {formatBytes(evidence.size_bytes)}
                  </span>
                  <span>
                    {evidence.document_type ??
                      c.documentTypePlaceholder}
                  </span>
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
        </div>
      ) : null}
    </section>
  );
}