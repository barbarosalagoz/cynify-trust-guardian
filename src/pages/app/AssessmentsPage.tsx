import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Loader2,
  Plus,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { useOrganizationAssessmentScores } from "@/hooks/useOrganizationAssessmentScores";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Assessment =
  Database["public"]["Tables"]["assessments"]["Row"];
type AssessmentResponse =
  Database["public"]["Tables"]["assessment_responses"]["Row"];
type AssessmentStatus =
  Database["public"]["Enums"]["assessment_status"];

const TEMPLATE_KEY = "cynify-ai-governance-baseline";
const TEMPLATE_VERSION = "1.0.0";
const TEMPLATE_QUESTION_COUNT = 45;

const copy = {
  tr: {
    title: "Değerlendirmeler",
    description:
      "AI yönetişimi hazırlık çalışmalarını oluşturun, ilerlemeyi takip edin ve denetlenebilir taslaklar yönetin.",
    live: "Canlı kurum verisi",
    baseline: "Cynify AI Yönetişimi Başlangıç Değerlendirmesi",
    baselineDetail: "6 kategori · 45 soru · TR / EN / FR",
    start: "Değerlendirme başlat",
    createTitle: "Yeni değerlendirme",
    createDescription:
      "Cynify Baseline v1.0.0 kullanılarak 45 soruluk taslak ve başlangıç cevapları tek işlemde oluşturulur.",
    name: "Değerlendirme adı",
    dueDate: "Son tarih",
    dueOptional: "İsteğe bağlı",
    language: "Değerlendirme dili",
    cancel: "Vazgeç",
    creating: "Oluşturuluyor...",
    create: "Taslak oluştur",
    emptyTitle: "Henüz değerlendirme yok",
    emptyDescription:
      "İlk AI yönetişimi hazırlık değerlendirmesini başlatarak kurumunuzun mevcut durumunu kayda alın.",
    total: "Toplam değerlendirme",
    open: "Açık çalışma",
    completed: "Tamamlanan",
    average: "Ortalama kapsam",
    progress: "İlerleme",
    maturity: "Olgunluk",
    coverage: "Kapsam",
    inherentExposure: "Doğal risk",
    scoreUnavailable: "Puan henüz kullanılamıyor",
    risk: {
      high: "Yüksek",
      medium: "Orta",
      low: "Düşük",
    },
    answered: "yanıtlandı",
    updated: "Güncellendi",
    noDueDate: "Son tarih belirlenmedi",
    owner: "Kurum değerlendirmesi",
    createdSuccess:
      "Taslak başarıyla oluşturuldu. 45 başlangıç cevabı canlı veritabanına eklendi.",
    createError: "Değerlendirme oluşturulamadı.",
    loadError: "Değerlendirmeler yüklenemedi.",
    nextStep:
      "6 kategori ve 45 soru yanıtlanmaya hazır. Kaydedilen her yanıt ilerleme oranını canlı günceller.",
    openAssessment: "Soruları yanıtla",
    status: {
      draft: "Taslak",
      in_progress: "Devam ediyor",
      submitted: "Gönderildi",
      under_review: "İncelemede",
      approved: "Onaylandı",
      closed: "Kapandı",
      archived: "Arşivlendi",
    },
  },
  en: {
    title: "Assessments",
    description:
      "Create AI governance readiness assessments, monitor progress, and manage auditable drafts.",
    live: "Live organization data",
    baseline: "Cynify AI Governance Baseline Assessment",
    baselineDetail: "6 categories · 45 questions · TR / EN / FR",
    start: "Start assessment",
    createTitle: "New assessment",
    createDescription:
      "Creates a 45-question draft and its initial responses atomically using Cynify Baseline v1.0.0.",
    name: "Assessment name",
    dueDate: "Due date",
    dueOptional: "Optional",
    language: "Assessment language",
    cancel: "Cancel",
    creating: "Creating...",
    create: "Create draft",
    emptyTitle: "No assessments yet",
    emptyDescription:
      "Start the first AI governance readiness assessment to record your organization's current position.",
    total: "Total assessments",
    open: "Open work",
    completed: "Completed",
    average: "Average coverage",
    progress: "Progress",
    maturity: "Maturity",
    coverage: "Coverage",
    inherentExposure: "Inherent exposure",
    scoreUnavailable: "Score is not available yet",
    risk: {
      high: "High",
      medium: "Medium",
      low: "Low",
    },
    answered: "answered",
    updated: "Updated",
    noDueDate: "No due date",
    owner: "Organization assessment",
    createdSuccess:
      "Draft created successfully. 45 initial responses were added to the live database.",
    createError: "The assessment could not be created.",
    loadError: "Assessments could not be loaded.",
    nextStep:
      "All 6 categories and 45 questions are ready. Each saved response updates progress live.",
    openAssessment: "Answer questions",
    status: {
      draft: "Draft",
      in_progress: "In progress",
      submitted: "Submitted",
      under_review: "Under review",
      approved: "Approved",
      closed: "Closed",
      archived: "Archived",
    },
  },
  fr: {
    title: "Évaluations",
    description:
      "Créez des évaluations de préparation à la gouvernance de l’IA, suivez la progression et gérez des brouillons auditables.",
    live: "Données réelles de l’organisation",
    baseline: "Évaluation de référence de la gouvernance de l’IA Cynify",
    baselineDetail: "6 catégories · 45 questions · TR / EN / FR",
    start: "Démarrer une évaluation",
    createTitle: "Nouvelle évaluation",
    createDescription:
      "Crée de manière atomique un brouillon de 45 questions et ses réponses initiales avec Cynify Baseline v1.0.0.",
    name: "Nom de l’évaluation",
    dueDate: "Échéance",
    dueOptional: "Facultatif",
    language: "Langue de l’évaluation",
    cancel: "Annuler",
    creating: "Création...",
    create: "Créer le brouillon",
    emptyTitle: "Aucune évaluation",
    emptyDescription:
      "Démarrez la première évaluation de préparation afin d’enregistrer la situation actuelle de l’organisation.",
    total: "Total des évaluations",
    open: "Travail ouvert",
    completed: "Terminées",
    average: "Couverture moyenne",
    progress: "Progression",
    maturity: "Maturité",
    coverage: "Couverture",
    inherentExposure: "Exposition inhérente",
    scoreUnavailable: "Score indisponible pour le moment",
    risk: {
      high: "Élevé",
      medium: "Moyen",
      low: "Faible",
    },
    answered: "répondues",
    updated: "Mis à jour",
    noDueDate: "Aucune échéance",
    owner: "Évaluation de l’organisation",
    createdSuccess:
      "Brouillon créé. 45 réponses initiales ont été ajoutées à la base de données réelle.",
    createError: "Impossible de créer l’évaluation.",
    loadError: "Impossible de charger les évaluations.",
    nextStep:
      "Les 6 catégories et 45 questions sont prêtes. Chaque réponse enregistrée met à jour la progression.",
    openAssessment: "Répondre aux questions",
    status: {
      draft: "Brouillon",
      in_progress: "En cours",
      submitted: "Soumise",
      under_review: "En revue",
      approved: "Approuvée",
      closed: "Clôturée",
      archived: "Archivée",
    },
  },
} as const;

function isOpen(status: AssessmentStatus): boolean {
  return ["draft", "in_progress", "submitted", "under_review"].includes(status);
}

function isCompleted(status: AssessmentStatus): boolean {
  return ["approved", "closed"].includes(status);
}

function exposureClass(exposure: "high" | "medium" | "low"): string {
  if (exposure === "high") {
    return "border-destructive/25 bg-destructive/10 text-destructive";
  }

  if (exposure === "medium") {
    return "border-[hsl(var(--cynify-warning))]/30 bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))]";
  }

  return "border-[hsl(var(--cynify-success))]/30 bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))]";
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

export default function AssessmentsPage() {
  const { lang } = useLanguage();
  const { data: workspace } = useCurrentWorkspace();
  const queryClient = useQueryClient();
  const c = copy[lang];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState(c.baseline);
  const [dueDate, setDueDate] = useState("");
  const [locale, setLocale] = useState<"tr" | "en" | "fr">(lang);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const scoresQuery = useOrganizationAssessmentScores();

  const assessmentsQuery = useQuery({
    queryKey: ["assessments", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      if (!workspace) {
        return {
          assessments: [] as Assessment[],
          responses: [] as AssessmentResponse[],
        };
      }

      const assessmentsResult = await supabase
        .from("assessments")
        .select("*")
        .eq("organization_id", workspace.organizationId)
        .is("archived_at", null)
        .order("updated_at", { ascending: false });

      if (assessmentsResult.error) throw assessmentsResult.error;

      const assessments = assessmentsResult.data ?? [];
      if (assessments.length === 0) {
        return {
          assessments,
          responses: [] as AssessmentResponse[],
        };
      }

      const responsesResult = await supabase
        .from("assessment_responses")
        .select("*")
        .eq("organization_id", workspace.organizationId)
        .in(
          "assessment_id",
          assessments.map((assessment) => assessment.id),
        );

      if (responsesResult.error) throw responsesResult.error;

      return {
        assessments,
        responses: responsesResult.data ?? [],
      };
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!workspace) throw new Error("Organization is unavailable.");

      const cleanName = name.trim();
      if (cleanName.length < 2) {
        throw new Error(
          lang === "tr"
            ? "Değerlendirme adı en az 2 karakter olmalıdır."
            : lang === "fr"
              ? "Le nom doit contenir au moins 2 caractères."
              : "The assessment name must contain at least 2 characters.",
        );
      }

      const dueAt = dueDate
        ? new Date(`${dueDate}T23:59:59`).toISOString()
        : null;

      const result = await supabase.rpc(
        "create_assessment_for_current_user",
        {
          p_organization_id: workspace.organizationId,
          p_template_key: TEMPLATE_KEY,
          p_template_version: TEMPLATE_VERSION,
          p_name: cleanName,
          p_locale: locale,
          p_due_at: dueAt,
        },
      );

      if (result.error) throw result.error;
      return result.data;
    },
    onSuccess: async () => {
      setDialogOpen(false);
      setDueDate("");
      setFormError("");
      setSuccessMessage(c.createdSuccess);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["assessments", workspace?.organizationId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["assessment-scores", workspace?.organizationId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["governance-dashboard", workspace?.organizationId],
        }),
      ]);
    },
    onError: (error) => {
      setSuccessMessage("");
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : c.createError,
      );
    },
  });

  const data = assessmentsQuery.data ?? {
    assessments: [] as Assessment[],
    responses: [] as AssessmentResponse[],
  };

  const scoreMap = useMemo(
    () =>
      new Map(
        (scoresQuery.data ?? []).map((score) => [
          score.assessment_id,
          score,
        ]),
      ),
    [scoresQuery.data],
  );

  const responseCounts = useMemo(() => {
    const counts = new Map<
      string,
      { total: number; answered: number }
    >();

    for (const response of data.responses) {
      const current = counts.get(response.assessment_id) ?? {
        total: 0,
        answered: 0,
      };

      current.total += 1;
      if (response.response !== "not_assessed") {
        current.answered += 1;
      }

      counts.set(response.assessment_id, current);
    }

    return counts;
  }, [data.responses]);

  const openAssessments = data.assessments.filter((assessment) =>
    isOpen(assessment.status),
  );
  const completedAssessments = data.assessments.filter((assessment) =>
    isCompleted(assessment.status),
  );

  const averageCoverage =
    data.assessments.length === 0
      ? 0
      : Math.round(
          data.assessments.reduce((sum, assessment) => {
            const score = scoreMap.get(assessment.id);
            if (score) return sum + score.overall_coverage;

            const counts = responseCounts.get(assessment.id);
            const total = counts?.total || TEMPLATE_QUESTION_COUNT;
            const answered = counts?.answered || 0;
            return sum + (answered / total) * 100;
          }, 0) / data.assessments.length,
        );

  const dateLocale =
    lang === "tr" ? "tr-TR" : lang === "fr" ? "fr-FR" : "en-GB";

  if (assessmentsQuery.isLoading || scoresQuery.isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (assessmentsQuery.error || scoresQuery.error) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-sm text-destructive">
        {c.loadError}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="border-primary/20 bg-primary/5 text-primary"
            >
              {c.live}
            </Badge>
            <Badge variant="outline" className="bg-muted/40">
              {workspace?.name}
            </Badge>
          </div>

          <h1 className="font-display text-2xl font-bold text-foreground">
            {c.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            {c.description}
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setName(c.baseline);
                setLocale(lang);
                setFormError("");
                setSuccessMessage("");
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              {c.start}
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{c.createTitle}</DialogTitle>
              <DialogDescription>{c.createDescription}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <p className="text-sm font-medium text-foreground">
                    {c.baseline}
                  </p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {c.baselineDetail}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assessment-name">{c.name}</Label>
                <Input
                  id="assessment-name"
                  value={name}
                  maxLength={200}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assessment-due">
                    {c.dueDate}{" "}
                    <span className="text-muted-foreground">
                      ({c.dueOptional})
                    </span>
                  </Label>
                  <Input
                    id="assessment-due"
                    type="date"
                    min={new Date(Date.now() + 86400000)
                      .toISOString()
                      .slice(0, 10)}
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{c.language}</Label>
                  <Select
                    value={locale}
                    onValueChange={(value: "tr" | "en" | "fr") =>
                      setLocale(value)
                    }
                  >
                    <SelectTrigger>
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

              {formError ? (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {formError}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={createMutation.isPending}
              >
                {c.cancel}
              </Button>
              <Button
                type="button"
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending || name.trim().length < 2}
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {c.creating}
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="mr-2 h-4 w-4" />
                    {c.create}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      {successMessage ? (
        <div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--cynify-success))]/20 bg-[hsl(var(--cynify-success))]/10 p-4 text-sm text-[hsl(var(--cynify-success))]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{successMessage}</p>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: c.total,
            value: data.assessments.length,
            icon: ClipboardCheck,
          },
          {
            label: c.open,
            value: openAssessments.length,
            icon: Clock3,
          },
          {
            label: c.completed,
            value: completedAssessments.length,
            icon: CheckCircle2,
          },
          {
            label: c.average,
            value: `${averageCoverage}%`,
            icon: ShieldCheck,
          },
        ].map((item) => (
          <div key={item.label} className="card-stat">
            <item.icon className="mb-2 h-5 w-5 text-primary" />
            <p className="font-display text-2xl font-bold text-foreground">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </section>

      {data.assessments.length === 0 ? (
        <section className="card-elevated flex min-h-[340px] flex-col items-center justify-center p-8 text-center">
          <div className="mb-4 rounded-2xl bg-primary/10 p-4">
            <ClipboardCheck className="h-8 w-8 text-primary" />
          </div>
          <h2 className="font-display text-lg font-semibold text-foreground">
            {c.emptyTitle}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {c.emptyDescription}
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          {data.assessments.map((assessment) => {
            const score = scoreMap.get(assessment.id);
            const fallbackCounts = responseCounts.get(assessment.id) ?? {
              total: TEMPLATE_QUESTION_COUNT,
              answered: 0,
            };
            const counts = score
              ? {
                  total:
                    score.total_question_count -
                    score.not_applicable_count,
                  answered: score.answered_count,
                }
              : fallbackCounts;
            const progress = score
              ? score.overall_coverage
              : counts.total === 0
                ? 0
                : Math.round((counts.answered / counts.total) * 100);

            return (
              <article key={assessment.id} className="card-elevated p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-semibold text-foreground">
                        {assessment.name}
                      </h2>
                      <Badge
                        variant="outline"
                        className={statusClass(assessment.status)}
                      >
                        {c.status[assessment.status]}
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {c.baseline} · v{TEMPLATE_VERSION}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {assessment.due_at
                        ? new Intl.DateTimeFormat(dateLocale, {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(assessment.due_at))
                        : c.noDueDate}
                    </span>
                    <span>
                      {c.updated}:{" "}
                      {new Intl.DateTimeFormat(dateLocale, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(assessment.updated_at))}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border bg-muted/20 px-4 py-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {c.maturity}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {score
                        ? `${score.overall_maturity.toFixed(1)}%`
                        : "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border bg-muted/20 px-4 py-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {c.coverage}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {score
                        ? `${score.overall_coverage.toFixed(1)}%`
                        : `${progress}%`}
                    </p>
                  </div>

                  <div className="rounded-xl border bg-muted/20 px-4 py-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {c.inherentExposure}
                    </p>
                    {score ? (
                      <Badge
                        variant="outline"
                        className={`mt-1 ${exposureClass(score.inherent_exposure)}`}
                      >
                        {c.risk[score.inherent_exposure]}
                      </Badge>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {c.scoreUnavailable}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between gap-4 text-xs">
                    <span className="font-medium text-foreground">
                      {c.progress}
                    </span>
                    <span className="text-muted-foreground">
                      {counts.answered}/{counts.total} {c.answered} · {progress}%
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="mt-4 flex flex-col gap-3 rounded-xl border border-dashed bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {c.nextStep}
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                  >
                    <Link to={`/app/assessments/${assessment.id}`}>
                      {c.openAssessment}
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}