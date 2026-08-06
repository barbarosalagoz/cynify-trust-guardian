import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  FileCheck,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import {
  type DashboardAction,
  type DashboardAiSystem,
  type DashboardAssessment,
  type DashboardEvidence,
  type DashboardFinding,
  useGovernanceDashboard,
} from "@/hooks/useGovernanceDashboard";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { useOrganizationAssessmentScores } from "@/hooks/useOrganizationAssessmentScores";

const copy = {
  tr: {
    title: "AI Yönetişimi Merkezi",
    description:
      "{workspace} için AI sistemleri, değerlendirmeler, bulgular, kanıtlar ve aksiyonların canlı yönetim görünümü.",
    fallbackWorkspace: "Cynify Çalışma Alanı",
    liveData: "Canlı kurum verisi",
    ready: "Organizasyon kapsamlı RLS aktif",
    loading: "Yönetişim verileri yükleniyor...",
    loadError: "Dashboard verileri yüklenemedi.",
    scoreOverview: "Son değerlendirme skoru",
    scoreOverviewDescription:
      "En son güncellenen değerlendirmeden alınan sunucu taraflı, deterministik sonuçlar.",
    maturity: "Yönetişim olgunluğu",
    coverage: "Değerlendirme kapsamı",
    inherentExposure: "Doğal risk",
    noScore: "Henüz puanlanmış değerlendirme bulunmuyor.",
    risk: {
      high: "Yüksek",
      medium: "Orta",
      low: "Düşük",
    },
    aiSystems: "AI Sistemleri",
    openAssessments: "Açık Değerlendirme",
    openFindings: "Açık Bulgu",
    pendingEvidence: "İnceleme Bekleyen Kanıt",
    overdueActions: "Geciken Aksiyon",
    personalDataSystems: "Kişisel Veri İşleyen",
    systemsSub: "Canlı envanter",
    assessmentsSub: "Aktif çalışma",
    findingsSub: "Kapanmamış kayıt",
    evidenceSub: "Doğrulama bekliyor",
    actionsSub: "Termin aşıldı",
    personalDataSub: "AI sistemi",
    systemsTitle: "İnceleme Gerektiren AI Sistemleri",
    systemsLink: "AI sistemlerini aç",
    systemsEmpty: "İnceleme gerektiren AI sistemi bulunmuyor.",
    findingsTitle: "Açık Bulgular",
    findingsLink: "Riskleri aç",
    findingsEmpty: "Açık bulgu bulunmuyor.",
    evidenceTitle: "İnceleme Bekleyen Kanıtlar",
    evidenceLink: "Kanıtları aç",
    evidenceEmpty: "İnceleme bekleyen kanıt bulunmuyor.",
    assessmentsTitle: "Son Değerlendirmeler",
    assessmentsLink: "Değerlendirmeleri aç",
    assessmentsEmpty:
      "Henüz değerlendirme oluşturulmadı. Baseline şablonu hazırlandığında ilk değerlendirme buradan izlenecek.",
    actionsTitle: "Açık Aksiyon Planları",
    actionsLink: "Aksiyonları aç",
    actionsEmpty: "Açık aksiyon planı bulunmuyor.",
    snapshotTitle: "Yönetim Özeti",
    totalSystems: "Toplam AI sistemi",
    reviewSystems: "İnceleme gerektiren sistem",
    totalAssessments: "Toplam değerlendirme",
    totalFindings: "Toplam bulgu",
    totalEvidence: "Toplam kanıt",
    totalActions: "Toplam aksiyon",
    quickActions: "Hızlı İşlemler",
    addSystem: "AI sistemi ekle",
    startAssessment: "Değerlendirme başlat",
    addEvidence: "Kanıt ekle",
    createRisk: "Risk kaydı oluştur",
    planAction: "Aksiyon planla",
    status: "Durum",
    provider: "Sağlayıcı",
    nextReview: "Sonraki inceleme",
    noReviewDate: "Tarih belirlenmedi",
    noProvider: "Sağlayıcı belirtilmedi",
    dueDate: "Son tarih",
    noDueDate: "Termin belirlenmedi",
    updated: "Güncellendi",
    evidenceType: "Belge türü",
    evidenceTypeMissing: "Belge türü belirtilmedi",
    assessmentOwner: "Değerlendirme sahibi",
    notAssigned: "Atanmadı",
  },
  en: {
    title: "AI Governance Center",
    description:
      "Live management view of AI systems, assessments, findings, evidence, and actions for {workspace}.",
    fallbackWorkspace: "Cynify Workspace",
    liveData: "Live organization data",
    ready: "Organization-scoped RLS active",
    loading: "Loading governance data...",
    loadError: "Dashboard data could not be loaded.",
    scoreOverview: "Latest assessment score",
    scoreOverviewDescription:
      "Server-side deterministic results from the most recently updated assessment.",
    maturity: "Governance maturity",
    coverage: "Assessment coverage",
    inherentExposure: "Inherent exposure",
    noScore: "No scored assessment is available yet.",
    risk: {
      high: "High",
      medium: "Medium",
      low: "Low",
    },
    aiSystems: "AI Systems",
    openAssessments: "Open Assessments",
    openFindings: "Open Findings",
    pendingEvidence: "Evidence Awaiting Review",
    overdueActions: "Overdue Actions",
    personalDataSystems: "Processing Personal Data",
    systemsSub: "Live inventory",
    assessmentsSub: "Active work",
    findingsSub: "Unresolved records",
    evidenceSub: "Awaiting validation",
    actionsSub: "Past due",
    personalDataSub: "AI systems",
    systemsTitle: "AI Systems Requiring Review",
    systemsLink: "Open AI systems",
    systemsEmpty: "No AI systems currently require review.",
    findingsTitle: "Open Findings",
    findingsLink: "Open risks",
    findingsEmpty: "No open findings.",
    evidenceTitle: "Evidence Awaiting Review",
    evidenceLink: "Open evidence",
    evidenceEmpty: "No evidence is awaiting review.",
    assessmentsTitle: "Recent Assessments",
    assessmentsLink: "Open assessments",
    assessmentsEmpty:
      "No assessments yet. The first assessment will appear here after the baseline template is published.",
    actionsTitle: "Open Action Plans",
    actionsLink: "Open actions",
    actionsEmpty: "No open action plans.",
    snapshotTitle: "Management Snapshot",
    totalSystems: "Total AI systems",
    reviewSystems: "Systems requiring review",
    totalAssessments: "Total assessments",
    totalFindings: "Total findings",
    totalEvidence: "Total evidence",
    totalActions: "Total actions",
    quickActions: "Quick Actions",
    addSystem: "Add AI system",
    startAssessment: "Start assessment",
    addEvidence: "Add evidence",
    createRisk: "Create risk",
    planAction: "Plan action",
    status: "Status",
    provider: "Provider",
    nextReview: "Next review",
    noReviewDate: "No date set",
    noProvider: "Provider not specified",
    dueDate: "Due date",
    noDueDate: "No due date",
    updated: "Updated",
    evidenceType: "Document type",
    evidenceTypeMissing: "Document type not specified",
    assessmentOwner: "Assessment owner",
    notAssigned: "Unassigned",
  },
  fr: {
    title: "Centre de gouvernance de l’IA",
    description:
      "Vue en direct des systèmes d’IA, évaluations, constats, preuves et actions pour {workspace}.",
    fallbackWorkspace: "Espace Cynify",
    liveData: "Données réelles de l’organisation",
    ready: "RLS par organisation actif",
    loading: "Chargement des données de gouvernance...",
    loadError: "Impossible de charger le tableau de bord.",
    scoreOverview: "Dernier score d’évaluation",
    scoreOverviewDescription:
      "Résultats déterministes calculés côté serveur pour l’évaluation la plus récemment mise à jour.",
    maturity: "Maturité de gouvernance",
    coverage: "Couverture de l’évaluation",
    inherentExposure: "Exposition inhérente",
    noScore: "Aucune évaluation notée n’est disponible.",
    risk: {
      high: "Élevé",
      medium: "Moyen",
      low: "Faible",
    },
    aiSystems: "Systèmes d’IA",
    openAssessments: "Évaluations ouvertes",
    openFindings: "Constats ouverts",
    pendingEvidence: "Preuves à revoir",
    overdueActions: "Actions en retard",
    personalDataSystems: "Données personnelles",
    systemsSub: "Inventaire réel",
    assessmentsSub: "Travail actif",
    findingsSub: "Enregistrements non résolus",
    evidenceSub: "Validation en attente",
    actionsSub: "Échéance dépassée",
    personalDataSub: "systèmes d’IA",
    systemsTitle: "Systèmes d’IA à revoir",
    systemsLink: "Ouvrir les systèmes",
    systemsEmpty: "Aucun système d’IA ne nécessite une revue.",
    findingsTitle: "Constats ouverts",
    findingsLink: "Ouvrir les risques",
    findingsEmpty: "Aucun constat ouvert.",
    evidenceTitle: "Preuves à revoir",
    evidenceLink: "Ouvrir les preuves",
    evidenceEmpty: "Aucune preuve en attente de revue.",
    assessmentsTitle: "Évaluations récentes",
    assessmentsLink: "Ouvrir les évaluations",
    assessmentsEmpty:
      "Aucune évaluation. La première apparaîtra ici après publication du modèle de référence.",
    actionsTitle: "Plans d’action ouverts",
    actionsLink: "Ouvrir les actions",
    actionsEmpty: "Aucun plan d’action ouvert.",
    snapshotTitle: "Synthèse de direction",
    totalSystems: "Total des systèmes d’IA",
    reviewSystems: "Systèmes à revoir",
    totalAssessments: "Total des évaluations",
    totalFindings: "Total des constats",
    totalEvidence: "Total des preuves",
    totalActions: "Total des actions",
    quickActions: "Actions rapides",
    addSystem: "Ajouter un système",
    startAssessment: "Démarrer une évaluation",
    addEvidence: "Ajouter une preuve",
    createRisk: "Créer un risque",
    planAction: "Planifier une action",
    status: "Statut",
    provider: "Fournisseur",
    nextReview: "Prochaine revue",
    noReviewDate: "Aucune date",
    noProvider: "Fournisseur non renseigné",
    dueDate: "Échéance",
    noDueDate: "Aucune échéance",
    updated: "Mis à jour",
    evidenceType: "Type de document",
    evidenceTypeMissing: "Type non renseigné",
    assessmentOwner: "Responsable",
    notAssigned: "Non attribué",
  },
} as const;

const aiStatusLabels = {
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
} as const;

const assessmentStatusLabels = {
  tr: {
    draft: "Taslak",
    in_progress: "Devam ediyor",
    submitted: "Gönderildi",
    under_review: "İncelemede",
    approved: "Onaylandı",
    closed: "Kapandı",
    archived: "Arşivlendi",
  },
  en: {
    draft: "Draft",
    in_progress: "In progress",
    submitted: "Submitted",
    under_review: "Under review",
    approved: "Approved",
    closed: "Closed",
    archived: "Archived",
  },
  fr: {
    draft: "Brouillon",
    in_progress: "En cours",
    submitted: "Soumise",
    under_review: "En revue",
    approved: "Approuvée",
    closed: "Clôturée",
    archived: "Archivée",
  },
} as const;

const evidenceStatusLabels = {
  tr: {
    uploaded: "Yüklendi",
    under_review: "İncelemede",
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
    uploaded: "Téléversée",
    under_review: "En revue",
    verified: "Vérifiée",
    rejected: "Rejetée",
    expired: "Expirée",
    deleted: "Supprimée",
  },
} as const;

const actionStatusLabels = {
  tr: {
    open: "Açık",
    in_progress: "Devam ediyor",
    evidence_submitted: "Kanıt gönderildi",
    under_review: "İncelemede",
    completed: "Tamamlandı",
    blocked: "Engellendi",
    deferred: "Ertelendi",
    risk_accepted: "Risk kabul edildi",
    cancelled: "İptal edildi",
  },
  en: {
    open: "Open",
    in_progress: "In progress",
    evidence_submitted: "Evidence submitted",
    under_review: "Under review",
    completed: "Completed",
    blocked: "Blocked",
    deferred: "Deferred",
    risk_accepted: "Risk accepted",
    cancelled: "Cancelled",
  },
  fr: {
    open: "Ouverte",
    in_progress: "En cours",
    evidence_submitted: "Preuve soumise",
    under_review: "En revue",
    completed: "Terminée",
    blocked: "Bloquée",
    deferred: "Reportée",
    risk_accepted: "Risque accepté",
    cancelled: "Annulée",
  },
} as const;

const severityLabels = {
  tr: {
    critical: "Kritik",
    high: "Yüksek",
    medium: "Orta",
    low: "Düşük",
    requires_legal_review: "Hukuki inceleme",
  },
  en: {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    requires_legal_review: "Legal review",
  },
  fr: {
    critical: "Critique",
    high: "Élevé",
    medium: "Moyen",
    low: "Faible",
    requires_legal_review: "Revue juridique",
  },
} as const;

function formatDate(value: string | null, lang: Language): string | null {
  if (!value) return null;

  return new Intl.DateTimeFormat(
    lang === "tr" ? "tr-TR" : lang === "fr" ? "fr-FR" : "en-GB",
    { day: "2-digit", month: "short", year: "numeric" },
  ).format(new Date(value));
}

function isOpenAssessment(assessment: DashboardAssessment): boolean {
  return ["draft", "in_progress", "submitted", "under_review"].includes(
    assessment.status,
  );
}

function isOpenFinding(finding: DashboardFinding): boolean {
  return !["resolved", "closed"].includes(finding.status);
}

function isPendingEvidence(evidence: DashboardEvidence): boolean {
  return ["uploaded", "under_review"].includes(evidence.review_status);
}

function isOpenAction(action: DashboardAction): boolean {
  return !["completed", "cancelled"].includes(action.status);
}

function isOverdueAction(action: DashboardAction): boolean {
  return (
    isOpenAction(action) &&
    Boolean(action.due_at) &&
    new Date(action.due_at as string).getTime() < Date.now()
  );
}

function requiresSystemReview(system: DashboardAiSystem): boolean {
  if (
    ["discovered", "pending_review", "approved_with_restrictions"].includes(
      system.status,
    )
  ) {
    return true;
  }

  if (!system.next_review_at) return false;

  const reviewTimestamp = new Date(system.next_review_at).getTime();
  return reviewTimestamp <= Date.now() + 30 * 24 * 60 * 60 * 1000;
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

function severityClass(severity: DashboardFinding["severity"]): string {
  if (severity === "critical" || severity === "high") {
    return "border-destructive/30 text-destructive";
  }

  if (severity === "medium" || severity === "requires_legal_review") {
    return "border-[hsl(var(--cynify-warning))]/30 text-[hsl(var(--cynify-warning))]";
  }

  return "border-primary/25 text-primary";
}

function Section({
  icon: Icon,
  title,
  link,
  linkLabel,
  empty,
  children,
}: {
  icon: LucideIcon;
  title: string;
  link: string;
  linkLabel: string;
  empty?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="card-elevated p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <h2 className="truncate font-display text-sm font-semibold text-foreground">
            {title}
          </h2>
        </div>

        <Link
          to={link}
          className="flex shrink-0 items-center gap-1 text-xs text-primary hover:underline"
        >
          {linkLabel}
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {children ?? (
        <div className="rounded-xl border border-dashed bg-muted/20 p-5 text-center text-xs leading-relaxed text-muted-foreground">
          {empty}
        </div>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { lang } = useLanguage();
  const { data: workspace } = useCurrentWorkspace();
  const dashboardQuery = useGovernanceDashboard();
  const scoresQuery = useOrganizationAssessmentScores();
  const c = copy[lang];

  if (dashboardQuery.isLoading || scoresQuery.isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          {c.loading}
        </div>
      </div>
    );
  }

  if (dashboardQuery.error || scoresQuery.error) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-destructive">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5" />
          <p className="text-sm font-medium">{c.loadError}</p>
        </div>
      </div>
    );
  }

  const data = dashboardQuery.data ?? {
    aiSystems: [],
    assessments: [],
    findings: [],
    evidence: [],
    actions: [],
  };

  const assessmentScores = scoresQuery.data ?? [];
  const scoreMap = new Map(
    assessmentScores.map((score) => [score.assessment_id, score]),
  );
  const latestAssessmentScore = assessmentScores[0];
  const latestScoredAssessment = latestAssessmentScore
    ? data.assessments.find(
        (assessment) =>
          assessment.id === latestAssessmentScore.assessment_id,
      )
    : undefined;

  const reviewSystems = data.aiSystems
    .filter(requiresSystemReview)
    .sort((first, second) => {
      if (!first.next_review_at && !second.next_review_at) return 0;
      if (!first.next_review_at) return 1;
      if (!second.next_review_at) return -1;
      return (
        new Date(first.next_review_at).getTime() -
        new Date(second.next_review_at).getTime()
      );
    })
    .slice(0, 5);

  const openAssessments = data.assessments.filter(isOpenAssessment);
  const openFindings = data.findings.filter(isOpenFinding);
  const pendingEvidence = data.evidence.filter(isPendingEvidence);
  const openActions = data.actions.filter(isOpenAction);
  const overdueActions = data.actions.filter(isOverdueAction);
  const personalDataSystems = data.aiSystems.filter(
    (system) => system.processes_personal_data,
  );

  const recentAssessments = [...data.assessments]
    .sort(
      (first, second) =>
        new Date(second.updated_at).getTime() -
        new Date(first.updated_at).getTime(),
    )
    .slice(0, 5);

  const recentFindings = [...openFindings]
    .sort(
      (first, second) =>
        new Date(second.updated_at).getTime() -
        new Date(first.updated_at).getTime(),
    )
    .slice(0, 5);

  const recentEvidence = [...pendingEvidence]
    .sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime(),
    )
    .slice(0, 5);

  const recentActions = [...openActions]
    .sort((first, second) => {
      if (!first.due_at && !second.due_at) {
        return (
          new Date(second.updated_at).getTime() -
          new Date(first.updated_at).getTime()
        );
      }
      if (!first.due_at) return 1;
      if (!second.due_at) return -1;
      return new Date(first.due_at).getTime() - new Date(second.due_at).getTime();
    })
    .slice(0, 5);

  const workspaceName = workspace?.name ?? c.fallbackWorkspace;

  const kpis = [
    {
      label: c.aiSystems,
      value: data.aiSystems.length,
      sub: c.systemsSub,
      icon: Bot,
    },
    {
      label: c.openAssessments,
      value: openAssessments.length,
      sub: c.assessmentsSub,
      icon: ClipboardCheck,
    },
    {
      label: c.openFindings,
      value: openFindings.length,
      sub: c.findingsSub,
      icon: AlertTriangle,
    },
    {
      label: c.pendingEvidence,
      value: pendingEvidence.length,
      sub: c.evidenceSub,
      icon: Database,
    },
    {
      label: c.overdueActions,
      value: overdueActions.length,
      sub: c.actionsSub,
      icon: FileCheck,
    },
    {
      label: c.personalDataSystems,
      value: personalDataSystems.length,
      sub: c.personalDataSub,
      icon: ShieldCheck,
    },
  ];

  const snapshot = [
    { label: c.totalSystems, value: data.aiSystems.length },
    { label: c.reviewSystems, value: reviewSystems.length },
    { label: c.totalAssessments, value: data.assessments.length },
    { label: c.totalFindings, value: data.findings.length },
    { label: c.totalEvidence, value: data.evidence.length },
    { label: c.totalActions, value: data.actions.length },
  ];

  const quickActions = [
    { label: c.addSystem, url: "/app/ai-systems", icon: Bot },
    { label: c.startAssessment, url: "/app/assessments", icon: ClipboardCheck },
    { label: c.addEvidence, url: "/app/evidence", icon: Database },
    { label: c.createRisk, url: "/app/risks", icon: AlertTriangle },
    { label: c.planAction, url: "/app/actions", icon: FileCheck },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
              {c.liveData}
            </Badge>
            <Badge variant="outline" className="bg-muted/40 text-muted-foreground">
              {workspaceName}
            </Badge>
          </div>

          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
          <p className="mt-1 max-w-4xl text-sm text-muted-foreground">
            {c.description.replace("{workspace}", workspaceName)}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[hsl(var(--cynify-success))]/10 px-3 py-1.5">
          <CheckCircle2 className="h-4 w-4 text-[hsl(var(--cynify-success))]" />
          <span className="text-xs font-medium text-[hsl(var(--cynify-success))]">
            {c.ready}
          </span>
        </div>
      </header>

      <section className="card-elevated p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              {c.scoreOverview}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {c.scoreOverviewDescription}
            </p>
            {latestScoredAssessment ? (
              <Link
                to={`/app/assessments/${latestScoredAssessment.id}`}
                className="mt-2 inline-flex text-xs font-medium text-primary hover:underline"
              >
                {latestScoredAssessment.name}
              </Link>
            ) : null}
          </div>

          {latestAssessmentScore ? (
            <Badge
              variant="outline"
              className={exposureClass(
                latestAssessmentScore.inherent_exposure,
              )}
            >
              {c.inherentExposure}:{" "}
              {c.risk[latestAssessmentScore.inherent_exposure]}
            </Badge>
          ) : null}
        </div>

        {latestAssessmentScore ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-muted/20 p-4">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {c.maturity}
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {latestAssessmentScore.overall_maturity.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {c.coverage}
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {latestAssessmentScore.overall_coverage.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {c.inherentExposure}
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {c.risk[latestAssessmentScore.inherent_exposure]}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed bg-muted/20 p-5 text-center text-xs text-muted-foreground">
            {c.noScore}
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card-stat">
            <kpi.icon className="mb-2 h-5 w-5 text-primary" />
            <p className="font-display text-2xl font-bold text-foreground">{kpi.value}</p>
            <p className="mt-0.5 text-xs font-medium text-foreground">{kpi.label}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{kpi.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Section
          icon={Bot}
          title={c.systemsTitle}
          link="/app/ai-systems"
          linkLabel={c.systemsLink}
          empty={c.systemsEmpty}
        >
          {reviewSystems.length > 0 ? (
            <ul className="space-y-2">
              {reviewSystems.map((system) => (
                <li key={system.id} className="rounded-xl bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {system.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {system.provider_name ?? c.noProvider}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {aiStatusLabels[lang][system.status]}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <CalendarClock className="h-3 w-3" />
                    {formatDate(system.next_review_at, lang) ?? c.noReviewDate}
                  </div>
                </li>
              ))}
            </ul>
          ) : undefined}
        </Section>

        <Section
          icon={AlertTriangle}
          title={c.findingsTitle}
          link="/app/risks"
          linkLabel={c.findingsLink}
          empty={c.findingsEmpty}
        >
          {recentFindings.length > 0 ? (
            <ul className="space-y-2">
              {recentFindings.map((finding) => (
                <li key={finding.id} className="rounded-xl bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-foreground">{finding.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {finding.status}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-[10px] ${severityClass(finding.severity)}`}
                    >
                      {severityLabels[lang][finding.severity]}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          ) : undefined}
        </Section>

        <Section
          icon={Database}
          title={c.evidenceTitle}
          link="/app/evidence"
          linkLabel={c.evidenceLink}
          empty={c.evidenceEmpty}
        >
          {recentEvidence.length > 0 ? (
            <ul className="space-y-2">
              {recentEvidence.map((evidence) => (
                <li key={evidence.id} className="rounded-xl bg-muted/30 p-3">
                  <p className="truncate text-sm font-medium text-foreground">
                    {evidence.original_name}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <span className="truncate text-[11px] text-muted-foreground">
                      {evidence.document_type ?? c.evidenceTypeMissing}
                    </span>
                    <span className="shrink-0 text-[10px] text-primary">
                      {evidenceStatusLabels[lang][evidence.review_status]}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : undefined}
        </Section>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Section
          icon={ClipboardCheck}
          title={c.assessmentsTitle}
          link="/app/assessments"
          linkLabel={c.assessmentsLink}
          empty={c.assessmentsEmpty}
        >
          {recentAssessments.length > 0 ? (
            <ul className="space-y-2">
              {recentAssessments.map((assessment) => {
                const score = scoreMap.get(assessment.id);

                return (
                  <li
                    key={assessment.id}
                    className="rounded-xl bg-muted/30 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/app/assessments/${assessment.id}`}
                        className="min-w-0 truncate text-sm font-medium text-foreground hover:text-primary"
                      >
                        {assessment.name}
                      </Link>
                      <Badge
                        variant="outline"
                        className="shrink-0 text-[10px]"
                      >
                        {assessmentStatusLabels[lang][assessment.status]}
                      </Badge>
                    </div>

                    {score ? (
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                        <span>
                          {c.maturity}: {score.overall_maturity.toFixed(1)}%
                        </span>
                        <span>
                          {c.coverage}: {score.overall_coverage.toFixed(1)}%
                        </span>
                      </div>
                    ) : null}

                    <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {c.updated}: {formatDate(assessment.updated_at, lang)}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : undefined}
        </Section>

        <Section
          icon={FileCheck}
          title={c.actionsTitle}
          link="/app/actions"
          linkLabel={c.actionsLink}
          empty={c.actionsEmpty}
        >
          {recentActions.length > 0 ? (
            <ul className="space-y-2">
              {recentActions.map((action) => (
                <li key={action.id} className="rounded-xl bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-foreground">{action.title}</p>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-[10px] ${
                        isOverdueAction(action)
                          ? "border-destructive/30 text-destructive"
                          : ""
                      }`}
                    >
                      {actionStatusLabels[lang][action.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {c.dueDate}: {formatDate(action.due_at, lang) ?? c.noDueDate}
                  </p>
                </li>
              ))}
            </ul>
          ) : undefined}
        </Section>

        <Section
          icon={ShieldCheck}
          title={c.snapshotTitle}
          link="/app/reports"
          linkLabel=""
        >
          <ul className="space-y-2.5">
            {snapshot.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-semibold text-foreground">{item.value}</span>
              </li>
            ))}
          </ul>
        </Section>
      </section>

      <section>
        <h2 className="mb-3 font-display font-semibold text-foreground">
          {c.quickActions}
        </h2>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.url}
              className="card-elevated flex flex-col items-center gap-2 p-4 text-center transition-colors hover:border-primary/30"
            >
              <action.icon className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium text-foreground">{action.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}