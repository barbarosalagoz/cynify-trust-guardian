import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Loader2,
  Save,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import QuestionEvidencePanel from "@/components/governance/QuestionEvidencePanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Assessment = Database["public"]["Tables"]["assessments"]["Row"];
type AssessmentCategory =
  Database["public"]["Tables"]["assessment_categories"]["Row"];
type AssessmentQuestion =
  Database["public"]["Tables"]["assessment_questions"]["Row"];
type AssessmentResponse =
  Database["public"]["Tables"]["assessment_responses"]["Row"];
type ResponseValue = Database["public"]["Enums"]["response_value"];
type AssessmentStatus = Database["public"]["Enums"]["assessment_status"];

interface AssessmentDetailData {
  assessment: Assessment;
  categories: AssessmentCategory[];
  questions: AssessmentQuestion[];
  responses: AssessmentResponse[];
}

interface AssessmentCategoryScore {
  category_id: string;
  key: string;
  position: number;
  weight: number;
  title: unknown;
  maturity: number;
  coverage: number;
  total_question_count: number;
  applicable_question_count: number;
  answered_count: number;
  not_assessed_count: number;
  not_applicable_count: number;
}

interface AssessmentScore {
  assessment_id: string;
  organization_id: string;
  assessment_status: AssessmentStatus;
  template_key: string;
  template_version: string;
  scoring_engine_version: string;
  overall_maturity: number;
  overall_coverage: number;
  inherent_exposure: "high" | "medium" | "low";
  total_question_count: number;
  answered_count: number;
  not_assessed_count: number;
  not_applicable_count: number;
  categories: AssessmentCategoryScore[];
}

const copy = {
  tr: {
    back: "Değerlendirmelere dön",
    cancel: "Vazgeç",
    live: "Canlı kurum verisi",
    progress: "Genel ilerleme",
    answered: "yanıtlandı",
    categories: "Kategoriler",
    categoryProgress: "kategori ilerlemesi",
    question: "Soru",
    guidance: "Değerlendirme rehberi",
    evidence: "Önerilen kanıt",
    response: "Yanıt",
    notes: "Notlar",
    notesPlaceholder:
      "Mevcut uygulamayı, eksikleri veya planlanan iyileştirmeyi açıklayın...",
    naReason: "Uygulanamaz gerekçesi",
    naPlaceholder:
      "Bu kontrolün neden uygulanabilir olmadığını en az 10 karakterle açıklayın...",
    naHelp: "Uygulanamaz yanıtı için en az 10 karakterlik gerekçe zorunludur.",
    save: "Yanıtı kaydet",
    saving: "Kaydediliyor...",
    saved: "Kaydedildi",
    noChanges: "Kaydedilmemiş değişiklik yok",
    saveError: "Yanıt kaydedilemedi.",
    conflict:
      "Bu yanıt başka bir yerde değiştirilmiş olabilir. Sayfayı yenileyip yeniden deneyin.",
    previous: "Önceki kategori",
    next: "Sonraki kategori",
    loadError: "Değerlendirme soruları yüklenemedi.",
    notFound: "Değerlendirme bulunamadı.",
    locked:
      "Bu değerlendirme artık düzenlenebilir durumda değil. Yanıtlar salt okunur gösteriliyor.",
    required: "Zorunlu",
    optional: "İsteğe bağlı",
    submit: "Değerlendirmeyi gönder",
    submitTitle: "Değerlendirmeyi göndermek üzeresiniz",
    submitDescription:
      "Gönderim sırasında tüm zorunlu sorular kontrol edilir. Başarılı gönderimden sonra yanıtlar kilitlenir ve değerlendirme salt okunur olur.",
    submitConfirm: "Gönder ve kilitle",
    submitting: "Gönderiliyor...",
    submittedSuccess:
      "Değerlendirme başarıyla gönderildi ve salt okunur duruma geçti.",
    submissionError: "Değerlendirme gönderilemedi.",
    remainingRequired:
      "Gönderim için tüm zorunlu sorular yanıtlanmalıdır.",
    scorePanelTitle: "Canlı yönetişim skoru",
    scorePanelDescription:
      "Puanlar yanıtlarınız ve yayınlanmış şablon ağırlıkları kullanılarak sunucu tarafında hesaplanır.",
    maturity: "Yönetişim olgunluğu",
    coverage: "Değerlendirme kapsamı",
    inherentExposure: "Doğal risk",
    categoryScores: "Kategori puanları",
    notAssessed: "Değerlendirilmedi",
    notApplicable: "Uygulanamaz",
    scoreLoading: "Puanlar hesaplanıyor...",
    scoreError: "Puanlama sonucu yüklenemedi.",
    scoreVersion: "Puanlama motoru",
    risk: {
      high: "Yüksek",
      medium: "Orta",
      low: "Düşük",
    },
    status: {
      draft: "Taslak",
      in_progress: "Devam ediyor",
      submitted: "Gönderildi",
      under_review: "İncelemede",
      approved: "Onaylandı",
      closed: "Kapandı",
      archived: "Arşivlendi",
    },
    responseLabels: {
      implemented: "Uygulandı",
      partial: "Kısmen uygulandı",
      not_implemented: "Uygulanmadı",
      not_assessed: "Değerlendirilmedi",
      not_applicable: "Uygulanamaz",
    },
  },
  en: {
    back: "Back to assessments",
    cancel: "Cancel",
    live: "Live organization data",
    progress: "Overall progress",
    answered: "answered",
    categories: "Categories",
    categoryProgress: "category progress",
    question: "Question",
    guidance: "Assessment guidance",
    evidence: "Suggested evidence",
    response: "Response",
    notes: "Notes",
    notesPlaceholder:
      "Describe the current practice, gaps, or planned improvement...",
    naReason: "Not-applicable justification",
    naPlaceholder:
      "Explain in at least 10 characters why this control is not applicable...",
    naHelp:
      "A justification of at least 10 characters is required for not-applicable responses.",
    save: "Save response",
    saving: "Saving...",
    saved: "Saved",
    noChanges: "No unsaved changes",
    saveError: "The response could not be saved.",
    conflict:
      "This response may have changed elsewhere. Refresh the page and try again.",
    previous: "Previous category",
    next: "Next category",
    loadError: "Assessment questions could not be loaded.",
    notFound: "Assessment not found.",
    locked:
      "This assessment is no longer editable. Responses are shown as read-only.",
    required: "Required",
    optional: "Optional",
    submit: "Submit assessment",
    submitTitle: "You are about to submit this assessment",
    submitDescription:
      "All required questions are validated during submission. After a successful submission, responses are locked and become read-only.",
    submitConfirm: "Submit and lock",
    submitting: "Submitting...",
    submittedSuccess:
      "The assessment was submitted successfully and is now read-only.",
    submissionError: "The assessment could not be submitted.",
    remainingRequired:
      "All required questions must be answered before submission.",
    scorePanelTitle: "Live governance score",
    scorePanelDescription:
      "Scores are calculated server-side from your responses and the published template weights.",
    maturity: "Governance maturity",
    coverage: "Assessment coverage",
    inherentExposure: "Inherent exposure",
    categoryScores: "Category scores",
    notAssessed: "Not assessed",
    notApplicable: "Not applicable",
    scoreLoading: "Calculating scores...",
    scoreError: "The scoring result could not be loaded.",
    scoreVersion: "Scoring engine",
    risk: {
      high: "High",
      medium: "Medium",
      low: "Low",
    },
    status: {
      draft: "Draft",
      in_progress: "In progress",
      submitted: "Submitted",
      under_review: "Under review",
      approved: "Approved",
      closed: "Closed",
      archived: "Archived",
    },
    responseLabels: {
      implemented: "Implemented",
      partial: "Partially implemented",
      not_implemented: "Not implemented",
      not_assessed: "Not assessed",
      not_applicable: "Not applicable",
    },
  },
  fr: {
    back: "Retour aux évaluations",
    cancel: "Annuler",
    live: "Données réelles de l’organisation",
    progress: "Progression globale",
    answered: "répondues",
    categories: "Catégories",
    categoryProgress: "progression de la catégorie",
    question: "Question",
    guidance: "Guide d’évaluation",
    evidence: "Preuve suggérée",
    response: "Réponse",
    notes: "Notes",
    notesPlaceholder:
      "Décrivez la pratique actuelle, les lacunes ou l’amélioration prévue...",
    naReason: "Justification de non-applicabilité",
    naPlaceholder:
      "Expliquez en au moins 10 caractères pourquoi ce contrôle ne s’applique pas...",
    naHelp:
      "Une justification d’au moins 10 caractères est obligatoire pour une réponse non applicable.",
    save: "Enregistrer la réponse",
    saving: "Enregistrement...",
    saved: "Enregistrée",
    noChanges: "Aucune modification non enregistrée",
    saveError: "Impossible d’enregistrer la réponse.",
    conflict:
      "Cette réponse a peut-être été modifiée ailleurs. Actualisez la page et réessayez.",
    previous: "Catégorie précédente",
    next: "Catégorie suivante",
    loadError: "Impossible de charger les questions.",
    notFound: "Évaluation introuvable.",
    locked:
      "Cette évaluation n’est plus modifiable. Les réponses sont affichées en lecture seule.",
    required: "Obligatoire",
    optional: "Facultative",
    submit: "Soumettre l’évaluation",
    submitTitle: "Vous êtes sur le point de soumettre cette évaluation",
    submitDescription:
      "Toutes les questions obligatoires sont vérifiées. Après l’envoi, les réponses sont verrouillées et passent en lecture seule.",
    submitConfirm: "Soumettre et verrouiller",
    submitting: "Envoi...",
    submittedSuccess:
      "L’évaluation a été soumise et est maintenant en lecture seule.",
    submissionError: "Impossible de soumettre l’évaluation.",
    remainingRequired:
      "Toutes les questions obligatoires doivent être renseignées avant l’envoi.",
    scorePanelTitle: "Score de gouvernance en direct",
    scorePanelDescription:
      "Les scores sont calculés côté serveur à partir des réponses et des pondérations du modèle publié.",
    maturity: "Maturité de gouvernance",
    coverage: "Couverture de l’évaluation",
    inherentExposure: "Exposition inhérente",
    categoryScores: "Scores par catégorie",
    notAssessed: "Non évalué",
    notApplicable: "Non applicable",
    scoreLoading: "Calcul des scores...",
    scoreError: "Le résultat de notation n’a pas pu être chargé.",
    scoreVersion: "Moteur de notation",
    risk: {
      high: "Élevé",
      medium: "Moyen",
      low: "Faible",
    },
    status: {
      draft: "Brouillon",
      in_progress: "En cours",
      submitted: "Soumise",
      under_review: "En revue",
      approved: "Approuvée",
      closed: "Clôturée",
      archived: "Archivée",
    },
    responseLabels: {
      implemented: "Mis en œuvre",
      partial: "Partiellement mis en œuvre",
      not_implemented: "Non mis en œuvre",
      not_assessed: "Non évalué",
      not_applicable: "Non applicable",
    },
  },
} as const;

const responseValues: ResponseValue[] = [
  "implemented",
  "partial",
  "not_implemented",
  "not_assessed",
  "not_applicable",
];

function localizedText(
  value: unknown,
  locale: "tr" | "en" | "fr",
): string {
  if (typeof value === "string") return value;

  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;

    for (const key of [locale, "tr", "en", "fr"]) {
      const candidate = record[key];
      if (typeof candidate === "string" && candidate.trim()) {
        return candidate;
      }
    }
  }

  return "";
}

function isEditable(status: AssessmentStatus): boolean {
  return status === "draft" || status === "in_progress";
}

function statusClass(status: AssessmentStatus): string {
  if (status === "approved" || status === "closed") {
    return "border-[hsl(var(--cynify-success))]/30 bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))]";
  }

  if (status === "submitted" || status === "under_review") {
    return "border-[hsl(var(--cynify-warning))]/30 bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))]";
  }

  return "border-primary/25 bg-primary/5 text-primary";
}

function QuestionEditor({
  assessment,
  question,
  response,
  displayLocale,
  uiLang,
  questionNumber,
  onSaved,
}: {
  assessment: Assessment;
  question: AssessmentQuestion;
  response: AssessmentResponse;
  displayLocale: "tr" | "en" | "fr";
  uiLang: Language;
  questionNumber: number;
  onSaved: () => Promise<void>;
}) {
  const c = copy[uiLang];
  const editable = isEditable(assessment.status);

  const [selectedResponse, setSelectedResponse] = useState<ResponseValue>(
    response.response,
  );
  const [notes, setNotes] = useState(response.notes);
  const [naReason, setNaReason] = useState(
    response.not_applicable_reason ?? "",
  );
  const [savedMessage, setSavedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setSelectedResponse(response.response);
    setNotes(response.notes);
    setNaReason(response.not_applicable_reason ?? "");
  }, [
    response.id,
    response.response,
    response.notes,
    response.not_applicable_reason,
    response.version,
  ]);

  const cleanNaReason =
    selectedResponse === "not_applicable" ? naReason.trim() : "";

  const dirty =
    selectedResponse !== response.response ||
    notes !== response.notes ||
    cleanNaReason !== (response.not_applicable_reason ?? "");

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (
        selectedResponse === "not_applicable" &&
        cleanNaReason.length < 10
      ) {
        throw new Error(c.naHelp);
      }

      const result = await supabase.rpc(
        "save_assessment_response_for_current_user",
        {
          p_assessment_id: assessment.id,
          p_response_id: response.id,
          p_response: selectedResponse,
          p_notes: notes,
          p_not_applicable_reason:
            selectedResponse === "not_applicable" ? cleanNaReason : null,
          p_expected_version: response.version,
        },
      );

      if (result.error) throw result.error;
      return result.data;
    },
    onSuccess: async () => {
      setErrorMessage("");
      setSavedMessage(c.saved);
      await onSaved();
    },
    onError: (error) => {
      setSavedMessage("");
      const message =
        error instanceof Error && error.message
          ? error.message
          : c.saveError;

      setErrorMessage(
        message.toLowerCase().includes("changed elsewhere")
          ? c.conflict
          : message,
      );
    },
  });

  useEffect(() => {
    if (!savedMessage) return;

    const timer = window.setTimeout(() => {
      setSavedMessage("");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [savedMessage]);

  return (
    <article className="card-elevated p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-[10px]">
              {c.question} {questionNumber}
            </Badge>
            <Badge
              variant="outline"
              className={
                question.required
                  ? "border-primary/20 text-primary"
                  : "text-muted-foreground"
              }
            >
              {question.required ? c.required : c.optional}
            </Badge>
          </div>

          <h3 className="text-sm font-semibold leading-relaxed text-foreground">
            {localizedText(question.prompt, displayLocale)}
          </h3>
        </div>
      </div>

      {localizedText(question.guidance, displayLocale) ? (
        <div className="mt-4 rounded-xl bg-muted/30 p-4">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
            {c.guidance}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {localizedText(question.guidance, displayLocale)}
          </p>
        </div>
      ) : null}

      {localizedText(question.evidence_guidance, displayLocale) ? (
        <div className="mt-3 rounded-xl border border-dashed p-4">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {c.evidence}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {localizedText(question.evidence_guidance, displayLocale)}
          </p>
        </div>
      ) : null}

      <QuestionEvidencePanel
        organizationId={assessment.organization_id}
        assessmentId={assessment.id}
        responseId={response.id}
        editable={editable}
        uiLang={uiLang}
      />
      <div className="mt-5 grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-2">
          <Label>{c.response}</Label>
          <Select
            value={selectedResponse}
            disabled={!editable || saveMutation.isPending}
            onValueChange={(value) => {
              setSelectedResponse(value as ResponseValue);
              setSavedMessage("");
              setErrorMessage("");
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {responseValues.map((value) => (
                <SelectItem key={value} value={value}>
                  {c.responseLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`notes-${response.id}`}>{c.notes}</Label>
          <Textarea
            id={`notes-${response.id}`}
            value={notes}
            maxLength={5000}
            disabled={!editable || saveMutation.isPending}
            placeholder={c.notesPlaceholder}
            className="min-h-[96px]"
            onChange={(event) => {
              setNotes(event.target.value);
              setSavedMessage("");
              setErrorMessage("");
            }}
          />
        </div>
      </div>

      {selectedResponse === "not_applicable" ? (
        <div className="mt-4 space-y-2">
          <Label htmlFor={`na-${response.id}`}>{c.naReason}</Label>
          <Textarea
            id={`na-${response.id}`}
            value={naReason}
            maxLength={1000}
            disabled={!editable || saveMutation.isPending}
            placeholder={c.naPlaceholder}
            className="min-h-[82px]"
            onChange={(event) => {
              setNaReason(event.target.value);
              setSavedMessage("");
              setErrorMessage("");
            }}
          />
          <p className="text-[11px] text-muted-foreground">{c.naHelp}</p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-5 text-xs">
          {errorMessage ? (
            <span className="text-destructive">{errorMessage}</span>
          ) : savedMessage ? (
            <span className="inline-flex items-center gap-1 text-[hsl(var(--cynify-success))]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {savedMessage}
            </span>
          ) : !dirty ? (
            <span className="text-muted-foreground">{c.noChanges}</span>
          ) : null}
        </div>

        <Button
          type="button"
          size="sm"
          disabled={
            !editable ||
            !dirty ||
            saveMutation.isPending ||
            (selectedResponse === "not_applicable" &&
              cleanNaReason.length < 10)
          }
          onClick={() => saveMutation.mutate()}
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {c.saving}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {c.save}
            </>
          )}
        </Button>
      </div>
    </article>
  );
}

export default function AssessmentDetailPage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const { lang } = useLanguage();
  const { data: workspace } = useCurrentWorkspace();
  const queryClient = useQueryClient();
  const c = copy[lang];

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [submissionError, setSubmissionError] = useState("");

  const detailQuery = useQuery({
    queryKey: [
      "assessment-detail",
      workspace?.organizationId,
      assessmentId,
    ],
    enabled: Boolean(workspace?.organizationId && assessmentId),
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async (): Promise<AssessmentDetailData> => {
      if (!workspace || !assessmentId) {
        throw new Error(c.notFound);
      }

      const assessmentResult = await supabase
        .from("assessments")
        .select("*")
        .eq("id", assessmentId)
        .eq("organization_id", workspace.organizationId)
        .is("archived_at", null)
        .maybeSingle();

      if (assessmentResult.error) throw assessmentResult.error;
      if (!assessmentResult.data) throw new Error(c.notFound);

      const assessment = assessmentResult.data;

      const [categoriesResult, questionsResult, responsesResult] =
        await Promise.all([
          supabase
            .from("assessment_categories")
            .select("*")
            .eq("template_id", assessment.template_id)
            .order("position", { ascending: true }),
          supabase
            .from("assessment_questions")
            .select("*")
            .eq("template_id", assessment.template_id)
            .eq("active", true)
            .order("position", { ascending: true }),
          supabase
            .from("assessment_responses")
            .select("*")
            .eq("organization_id", workspace.organizationId)
            .eq("assessment_id", assessment.id),
        ]);

      const firstError =
        categoriesResult.error ??
        questionsResult.error ??
        responsesResult.error;

      if (firstError) throw firstError;

      return {
        assessment,
        categories: categoriesResult.data ?? [],
        questions: questionsResult.data ?? [],
        responses: responsesResult.data ?? [],
      };
    },
  });

  const data = detailQuery.data;

  const scoreQuery = useQuery({
    queryKey: [
      "assessment-score",
      workspace?.organizationId,
      assessmentId,
    ],
    enabled: Boolean(workspace?.organizationId && assessmentId),
    queryFn: async (): Promise<AssessmentScore> => {
      if (!assessmentId) {
        throw new Error(c.notFound);
      }

      const result = await supabase.rpc(
        "calculate_assessment_score_for_current_user",
        {
          p_assessment_id: assessmentId,
        },
      );

      if (result.error) throw result.error;

      if (
        !result.data ||
        typeof result.data !== "object" ||
        Array.isArray(result.data)
      ) {
        throw new Error(c.scoreError);
      }

      return result.data as unknown as AssessmentScore;
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const assessment = detailQuery.data?.assessment;

      if (!assessment) {
        throw new Error(c.notFound);
      }

      const result = await supabase.rpc(
        "submit_assessment_for_current_user",
        {
          p_assessment_id: assessment.id,
          p_expected_lock_version: assessment.lock_version,
        },
      );

      if (result.error) throw result.error;
      return result.data;
    },
    onSuccess: async () => {
      setSubmitDialogOpen(false);
      setSubmissionError("");
      setSubmissionMessage(c.submittedSuccess);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "assessment-detail",
            workspace?.organizationId,
            assessmentId,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            "assessment-score",
            workspace?.organizationId,
            assessmentId,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: ["assessment-scores", workspace?.organizationId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["assessments", workspace?.organizationId],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            "governance-dashboard",
            workspace?.organizationId,
          ],
        }),
      ]);
    },
    onError: (error) => {
      const message =
        error instanceof Error && error.message
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error &&
              typeof (error as { message?: unknown }).message === "string"
            ? (error as { message: string }).message
            : c.submissionError;

      const remainingMatch = message.match(/Remaining:\s*(\d+)/i);
      const remainingCount = remainingMatch?.[1];

      setSubmitDialogOpen(false);
      setSubmissionMessage("");
      setSubmissionError(
        message.includes("Complete all required questions")
          ? `${c.remainingRequired}${
              remainingCount
                ? lang === "tr"
                  ? ` Kalan: ${remainingCount}.`
                  : lang === "fr"
                    ? ` Restantes : ${remainingCount}.`
                    : ` Remaining: ${remainingCount}.`
                : ""
            }`
          : message,
      );
    },
  });

  useEffect(() => {
    if (!data?.categories.length) return;

    const stillExists = data.categories.some(
      (category) => category.id === selectedCategoryId,
    );

    if (!stillExists) {
      setSelectedCategoryId(data.categories[0].id);
    }
  }, [data?.categories, selectedCategoryId]);

  const responseMap = useMemo(() => {
    const map = new Map<string, AssessmentResponse>();

    for (const response of data?.responses ?? []) {
      map.set(response.question_id, response);
    }

    return map;
  }, [data?.responses]);

  const orderedQuestions = useMemo(() => {
    if (!data) return [];

    const categoryPosition = new Map(
      data.categories.map((category) => [
        category.id,
        category.position,
      ]),
    );

    return [...data.questions].sort((first, second) => {
      const categoryDifference =
        (categoryPosition.get(first.category_id) ?? 0) -
        (categoryPosition.get(second.category_id) ?? 0);

      if (categoryDifference !== 0) return categoryDifference;
      return first.position - second.position;
    });
  }, [data]);

  if (detailQuery.isLoading) {
    return (
      <div className="flex min-h-[480px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (detailQuery.error || !data) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" className="px-0">
          <Link to="/app/assessments">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.back}
          </Link>
        </Button>

        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-sm text-destructive">
          {detailQuery.error instanceof Error
            ? detailQuery.error.message
            : c.loadError}
        </div>
      </div>
    );
  }

  const answeredCount = data.responses.filter(
    (response) => response.response !== "not_assessed",
  ).length;
  const totalCount = data.responses.length || data.questions.length;
  const overallProgress =
    totalCount === 0
      ? 0
      : Math.round((answeredCount / totalCount) * 100);
  const score = scoreQuery.data;

  const selectedCategory =
    data.categories.find(
      (category) => category.id === selectedCategoryId,
    ) ?? data.categories[0];

  const selectedCategoryIndex = data.categories.findIndex(
    (category) => category.id === selectedCategory?.id,
  );

  const selectedQuestions = orderedQuestions.filter(
    (question) => question.category_id === selectedCategory?.id,
  );

  const displayLocale =
    data.assessment.locale === "tr" ||
    data.assessment.locale === "en" ||
    data.assessment.locale === "fr"
      ? data.assessment.locale
      : lang;

  const refreshAfterSave = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: [
          "assessment-detail",
          workspace?.organizationId,
          assessmentId,
        ],
      }),
      queryClient.invalidateQueries({
        queryKey: [
          "assessment-score",
          workspace?.organizationId,
          assessmentId,
        ],
      }),
      queryClient.invalidateQueries({
        queryKey: ["assessment-scores", workspace?.organizationId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["assessments", workspace?.organizationId],
      }),
      queryClient.invalidateQueries({
        queryKey: [
          "governance-dashboard",
          workspace?.organizationId,
        ],
      }),
    ]);
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" className="px-0">
        <Link to="/app/assessments">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {c.back}
        </Link>
      </Button>

      {submissionMessage ? (
        <div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--cynify-success))]/20 bg-[hsl(var(--cynify-success))]/10 p-4 text-sm text-[hsl(var(--cynify-success))]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{submissionMessage}</p>
        </div>
      ) : null}

      {submissionError ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{submissionError}</p>
        </div>
      ) : null}

      <header className="card-elevated p-5">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-primary/20 bg-primary/5 text-primary"
              >
                {c.live}
              </Badge>
              <Badge
                variant="outline"
                className={statusClass(data.assessment.status)}
              >
                {c.status[data.assessment.status]}
              </Badge>
              <Badge variant="outline">
                {displayLocale.toUpperCase()}
              </Badge>
            </div>

            <h1 className="font-display text-2xl font-bold text-foreground">
              {data.assessment.name}
            </h1>
          </div>

          <div className="min-w-[260px] space-y-3">
            <div className="rounded-xl bg-muted/30 p-4">
              <div className="mb-2 flex items-center justify-between gap-4 text-xs">
                <span className="font-medium text-foreground">
                  {c.progress}
                </span>
                <span className="text-muted-foreground">
                  {answeredCount}/{totalCount} {c.answered} ·{" "}
                  {overallProgress}%
                </span>
              </div>
              <Progress value={overallProgress} className="h-2" />
            </div>

            {isEditable(data.assessment.status) ? (
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  setSubmissionMessage("");
                  setSubmissionError("");
                  setSubmitDialogOpen(true);
                }}
              >
                <Send className="mr-2 h-4 w-4" />
                {c.submit}
              </Button>
            ) : null}
          </div>
        </div>

        {!isEditable(data.assessment.status) ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[hsl(var(--cynify-warning))]/20 bg-[hsl(var(--cynify-warning))]/10 p-4 text-xs text-[hsl(var(--cynify-warning))]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            {c.locked}
          </div>
        ) : null}
      </header>

      <section className="card-elevated p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {c.scorePanelTitle}
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              {c.scorePanelDescription}
            </p>
          </div>

          {score ? (
            <Badge
              variant="outline"
              className={
                score.inherent_exposure === "high"
                  ? "border-destructive/25 bg-destructive/10 text-destructive"
                  : score.inherent_exposure === "medium"
                    ? "border-[hsl(var(--cynify-warning))]/30 bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))]"
                    : "border-[hsl(var(--cynify-success))]/30 bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))]"
              }
            >
              {c.inherentExposure}: {c.risk[score.inherent_exposure]}
            </Badge>
          ) : null}
        </div>

        {scoreQuery.isLoading ? (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-muted/30 p-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {c.scoreLoading}
          </div>
        ) : scoreQuery.isError ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {scoreQuery.error instanceof Error
                ? scoreQuery.error.message
                : c.scoreError}
            </p>
          </div>
        ) : score ? (
          <div className="mt-5 space-y-5">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {c.maturity}
                </p>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {score.overall_maturity.toFixed(1)}%
                </p>
                <Progress
                  value={score.overall_maturity}
                  className="mt-3 h-2"
                />
              </div>

              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {c.coverage}
                </p>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {score.overall_coverage.toFixed(1)}%
                </p>
                <Progress
                  value={score.overall_coverage}
                  className="mt-3 h-2"
                />
              </div>

              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {c.inherentExposure}
                </p>
                <p className="mt-2 text-2xl font-semibold text-foreground">
                  {c.risk[score.inherent_exposure]}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>
                    {c.notAssessed}: {score.not_assessed_count}
                  </span>
                  <span>·</span>
                  <span>
                    {c.notApplicable}: {score.not_applicable_count}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {c.categoryScores}
                </h3>
                <span className="text-xs text-muted-foreground">
                  {c.scoreVersion}: {score.scoring_engine_version}
                </span>
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                {score.categories.map((category) => (
                  <div
                    key={category.category_id}
                    className="rounded-xl border bg-background/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="min-w-0 truncate text-sm font-medium text-foreground">
                        {localizedText(category.title, displayLocale) ||
                          category.key}
                      </p>
                      <span className="shrink-0 text-sm font-semibold text-foreground">
                        {category.maturity.toFixed(1)}%
                      </span>
                    </div>

                    <Progress
                      value={category.maturity}
                      className="mt-3 h-2"
                    />

                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        {c.coverage}: {category.coverage.toFixed(1)}%
                      </span>
                      <span>
                        {category.answered_count}/
                        {category.applicable_question_count}
                      </span>
                      {category.not_applicable_count > 0 ? (
                        <span>
                          {c.notApplicable}: {category.not_applicable_count}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <Dialog
        open={submitDialogOpen}
        onOpenChange={(open) => {
          if (!submitMutation.isPending) {
            setSubmitDialogOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{c.submitTitle}</DialogTitle>
            <DialogDescription>{c.submitDescription}</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border bg-muted/25 p-4">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="font-medium text-foreground">
                {c.progress}
              </span>
              <span className="text-muted-foreground">
                {answeredCount}/{totalCount} · {overallProgress}%
              </span>
            </div>
            <Progress value={overallProgress} className="mt-3 h-2" />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitMutation.isPending}
              onClick={() => setSubmitDialogOpen(false)}
            >
              {c.cancel ?? "Vazgeç"}
            </Button>
            <Button
              type="button"
              disabled={submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {c.submitting}
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  {c.submitConfirm}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="h-fit space-y-3 lg:sticky lg:top-24">
          <div className="card-elevated p-4">
            <div className="mb-3 flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                {c.categories}
              </h2>
            </div>

            <div className="space-y-2">
              {data.categories.map((category) => {
                const categoryQuestions = orderedQuestions.filter(
                  (question) => question.category_id === category.id,
                );
                const categoryAnswered = categoryQuestions.filter(
                  (question) =>
                    responseMap.get(question.id)?.response !==
                    "not_assessed",
                ).length;
                const categoryProgress =
                  categoryQuestions.length === 0
                    ? 0
                    : Math.round(
                        (categoryAnswered / categoryQuestions.length) *
                          100,
                      );
                const active = category.id === selectedCategory?.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-primary/30 bg-primary/5"
                        : "border-transparent bg-muted/25 hover:border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-medium leading-relaxed text-foreground">
                        {category.position}.{" "}
                        {localizedText(category.title, displayLocale)}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {categoryAnswered}/{categoryQuestions.length}
                      </span>
                    </div>
                    <Progress
                      value={categoryProgress}
                      className="mt-2 h-1.5"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <main className="min-w-0 space-y-4">
          {selectedCategory ? (
            <section className="card-elevated p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary/10 p-2.5">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-primary">
                    {selectedCategory.position}/{data.categories.length}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-foreground">
                    {localizedText(
                      selectedCategory.title,
                      displayLocale,
                    )}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {localizedText(
                      selectedCategory.description,
                      displayLocale,
                    )}
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {selectedQuestions.map((question) => {
            const response = responseMap.get(question.id);
            const questionNumber =
              orderedQuestions.findIndex(
                (item) => item.id === question.id,
              ) + 1;

            if (!response) {
              return (
                <div
                  key={question.id}
                  className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-destructive"
                >
                  {c.loadError}
                </div>
              );
            }

            return (
              <QuestionEditor
                key={question.id}
                assessment={data.assessment}
                question={question}
                response={response}
                displayLocale={displayLocale}
                uiLang={lang}
                questionNumber={questionNumber}
                onSaved={refreshAfterSave}
              />
            );
          })}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={selectedCategoryIndex <= 0}
              onClick={() => {
                const previous =
                  data.categories[selectedCategoryIndex - 1];
                if (previous) setSelectedCategoryId(previous.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              {c.previous}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={
                selectedCategoryIndex < 0 ||
                selectedCategoryIndex >= data.categories.length - 1
              }
              onClick={() => {
                const next = data.categories[selectedCategoryIndex + 1];
                if (next) setSelectedCategoryId(next.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {c.next}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}