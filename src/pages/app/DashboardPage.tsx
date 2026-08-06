import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  FileCheck,
  Gavel,
  ScrollText,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";

interface DashboardCopy {
  title: string;
  description: string;
  fallbackWorkspace: string;
  sampleData: string;
  foundationReady: string;
  viewAll: string;
  kpis: Array<{
    value: string;
    label: string;
    sub: string;
    icon: LucideIcon;
    tone: string;
  }>;
  systemsTitle: string;
  systemsLink: string;
  systems: Array<{ name: string; owner: string; status: string; tone: "high" | "medium" | "review" }>;
  findingsTitle: string;
  findingsLink: string;
  findings: Array<{ title: string; system: string; due: string; severity: "high" | "medium" }>;
  evidenceTitle: string;
  evidenceLink: string;
  evidence: Array<{ title: string; control: string; state: string }>;
  frameworkTitle: string;
  frameworkLink: string;
  frameworks: Array<{ name: string; coverage: number; note: string }>;
  activityTitle: string;
  activityLink: string;
  activity: Array<{ action: string; detail: string; actor: string; time: string }>;
  snapshotTitle: string;
  snapshotLink: string;
  snapshot: Array<{ label: string; value: string }>;
  quickActionsTitle: string;
  quickActions: Array<{ label: string; url: string; icon: LucideIcon }>;
}

const dashboardCopy: Record<Language, DashboardCopy> = {
  tr: {
    title: "AI Yönetişimi Merkezi",
    description: "{workspace} için AI sistemleri, değerlendirmeler, riskler, kanıtlar ve aksiyonların yönetim görünümü.",
    fallbackWorkspace: "Cynify Çalışma Alanı",
    sampleData: "Demo veri",
    foundationReady: "AI yönetişimi çalışma alanı hazır",
    viewAll: "Tümünü aç",
    kpis: [
      { value: "12", label: "AI Sistemleri", sub: "Aktif envanter", icon: Bot, tone: "text-primary" },
      { value: "4", label: "Açık Değerlendirme", sub: "Çalışma sürüyor", icon: ClipboardCheck, tone: "text-primary" },
      { value: "7", label: "Açık Bulgu", sub: "Aksiyon bekliyor", icon: AlertTriangle, tone: "text-destructive" },
      { value: "3", label: "Yüksek Riskli Sistem", sub: "Yönetim incelemesi", icon: Gavel, tone: "text-[hsl(var(--cynify-warning))]" },
      { value: "68%", label: "Kanıt Kapsamı", sub: "Kontroller genelinde", icon: Database, tone: "text-primary" },
      { value: "9", label: "Geciken Aksiyon", sub: "Termin aşıldı", icon: FileCheck, tone: "text-[hsl(var(--cynify-warning))]" },
    ],
    systemsTitle: "İnceleme Gerektiren AI Sistemleri",
    systemsLink: "AI sistemlerini aç",
    systems: [
      { name: "Müşteri Destek Asistanı", owner: "Müşteri Deneyimi", status: "Yüksek etki incelemesi", tone: "high" },
      { name: "İşe Alım Ön Eleme Modeli", owner: "İnsan ve Kültür", status: "Veri yönetişimi eksik", tone: "high" },
      { name: "Talep Tahmin Motoru", owner: "Operasyon", status: "Yıllık inceleme", tone: "review" },
      { name: "Belge Sınıflandırıcı", owner: "Finans", status: "Tedarikçi kanıtı bekliyor", tone: "medium" },
    ],
    findingsTitle: "Açık Bulgular ve Aksiyonlar",
    findingsLink: "Riskleri aç",
    findings: [
      { title: "İnsan gözetimi prosedürü tanımlı değil", system: "Müşteri Destek Asistanı", due: "4 gün", severity: "high" },
      { title: "Eğitim verisi kaynağı tam belgelenmemiş", system: "İşe Alım Ön Eleme Modeli", due: "7 gün", severity: "high" },
      { title: "Tedarikçi model kartı güncel değil", system: "Belge Sınıflandırıcı", due: "12 gün", severity: "medium" },
      { title: "Performans sapması eşiği onay bekliyor", system: "Talep Tahmin Motoru", due: "18 gün", severity: "medium" },
    ],
    evidenceTitle: "İnceleme Bekleyen Kanıtlar",
    evidenceLink: "Kanıtları aç",
    evidence: [
      { title: "AI kullanım politikası v1.2", control: "Yönetişim politikası", state: "İnceleme bekliyor" },
      { title: "Model izleme ekran görüntüsü", control: "Sürekli izleme", state: "Doğrulama gerekli" },
      { title: "Tedarikçi risk değerlendirmesi", control: "Üçüncü taraf yönetimi", state: "Eksik imza" },
      { title: "İnsan gözetimi eğitim kaydı", control: "Yetkinlik ve eğitim", state: "Süresi yaklaşıyor" },
    ],
    frameworkTitle: "Çerçeve Hazırlık Görünümü",
    frameworkLink: "Kontrolleri aç",
    frameworks: [
      { name: "NIS2 yönetişim kontrolleri", coverage: 72, note: "Kanıt kapsamı" },
      { name: "EU AI Act eşlemesi", coverage: 58, note: "Hukuki inceleme gerekli" },
      { name: "ISO/IEC 42001", coverage: 46, note: "Temel kontrol seti" },
      { name: "KVKK veri yönetişimi", coverage: 65, note: "Potansiyel uygulanabilirlik" },
    ],
    activityTitle: "Son Yönetişim Hareketleri",
    activityLink: "Denetim izini aç",
    activity: [
      { action: "assessment.updated", detail: "AI risk değerlendirmesi güncellendi", actor: "Barbaros Emre Alagöz", time: "8 dk önce" },
      { action: "evidence.submitted", detail: "AI kullanım politikası kanıt olarak eklendi", actor: "Kurum Sahibi", time: "42 dk önce" },
      { action: "finding.created", detail: "İnsan gözetimi bulgusu oluşturuldu", actor: "Sistem", time: "2 saat önce" },
      { action: "system.reviewed", detail: "Talep Tahmin Motoru yıllık incelemeye alındı", actor: "Yönetişim İnceleyicisi", time: "Dün" },
      { action: "report.generated", detail: "Yönetim hazırlık özeti üretildi", actor: "Kurum Sahibi", time: "2 gün önce" },
    ],
    snapshotTitle: "Yönetim Özeti",
    snapshotLink: "Raporları aç",
    snapshot: [
      { label: "Envanterlenen AI sistemi", value: "12" },
      { label: "Yüksek risk incelemesi", value: "3" },
      { label: "Açık bulgu", value: "7" },
      { label: "Kanıt kapsamı", value: "68%" },
      { label: "Zamanında aksiyon oranı", value: "%74" },
    ],
    quickActionsTitle: "Hızlı İşlemler",
    quickActions: [
      { label: "AI sistemi ekle", url: "/app/ai-systems", icon: Bot },
      { label: "Değerlendirme başlat", url: "/app/assessments", icon: ClipboardCheck },
      { label: "Kanıt ekle", url: "/app/evidence", icon: Database },
      { label: "Risk kaydı oluştur", url: "/app/risks", icon: AlertTriangle },
      { label: "Aksiyon planla", url: "/app/actions", icon: FileCheck },
      { label: "Rapor oluştur", url: "/app/reports", icon: BarChart3 },
    ],
  },
  en: {
    title: "AI Governance Dashboard",
    description: "Management view of AI systems, assessments, risks, evidence, and actions for {workspace}.",
    fallbackWorkspace: "Cynify Workspace",
    sampleData: "Sample workspace data",
    foundationReady: "New AI governance foundation ready",
    viewAll: "View all",
    kpis: [
      { value: "12", label: "AI Systems", sub: "Active inventory", icon: Bot, tone: "text-primary" },
      { value: "4", label: "Open Assessments", sub: "Work in progress", icon: ClipboardCheck, tone: "text-primary" },
      { value: "7", label: "Open Findings", sub: "Action required", icon: AlertTriangle, tone: "text-destructive" },
      { value: "3", label: "High-Risk Systems", sub: "Management review", icon: Gavel, tone: "text-[hsl(var(--cynify-warning))]" },
      { value: "68%", label: "Evidence Coverage", sub: "Across controls", icon: Database, tone: "text-primary" },
      { value: "9", label: "Overdue Actions", sub: "Past due date", icon: FileCheck, tone: "text-[hsl(var(--cynify-warning))]" },
    ],
    systemsTitle: "AI Systems Requiring Review",
    systemsLink: "Open AI systems",
    systems: [
      { name: "Customer Support Assistant", owner: "Customer Experience", status: "High-impact review", tone: "high" },
      { name: "Recruitment Screening Model", owner: "People Operations", status: "Data governance gap", tone: "high" },
      { name: "Demand Forecasting Engine", owner: "Operations", status: "Annual review", tone: "review" },
      { name: "Document Classifier", owner: "Finance", status: "Supplier evidence pending", tone: "medium" },
    ],
    findingsTitle: "Open Findings & Actions",
    findingsLink: "Open risks",
    findings: [
      { title: "Human oversight procedure is not defined", system: "Customer Support Assistant", due: "4 days", severity: "high" },
      { title: "Training-data provenance is incomplete", system: "Recruitment Screening Model", due: "7 days", severity: "high" },
      { title: "Supplier model card is outdated", system: "Document Classifier", due: "12 days", severity: "medium" },
      { title: "Performance-drift threshold awaits approval", system: "Demand Forecasting Engine", due: "18 days", severity: "medium" },
    ],
    evidenceTitle: "Evidence Awaiting Review",
    evidenceLink: "Open evidence",
    evidence: [
      { title: "AI acceptable-use policy v1.2", control: "Governance policy", state: "Review pending" },
      { title: "Model monitoring screenshot", control: "Continuous monitoring", state: "Validation required" },
      { title: "Supplier risk assessment", control: "Third-party management", state: "Signature missing" },
      { title: "Human oversight training record", control: "Competence and training", state: "Expiry approaching" },
    ],
    frameworkTitle: "Framework Readiness View",
    frameworkLink: "Open controls",
    frameworks: [
      { name: "NIS2 governance controls", coverage: 72, note: "Evidence coverage" },
      { name: "EU AI Act mapping", coverage: 58, note: "Legal review required" },
      { name: "ISO/IEC 42001", coverage: 46, note: "Foundation control set" },
      { name: "KVKK data governance", coverage: 65, note: "Potential applicability" },
    ],
    activityTitle: "Recent Governance Activity",
    activityLink: "Open audit trail",
    activity: [
      { action: "assessment.updated", detail: "AI risk assessment updated", actor: "Barbaros Emre Alagöz", time: "8 min ago" },
      { action: "evidence.submitted", detail: "AI acceptable-use policy submitted", actor: "Organization Owner", time: "42 min ago" },
      { action: "finding.created", detail: "Human oversight finding created", actor: "System", time: "2 hours ago" },
      { action: "system.reviewed", detail: "Demand Forecasting Engine entered annual review", actor: "Governance Reviewer", time: "Yesterday" },
      { action: "report.generated", detail: "Management readiness summary generated", actor: "Organization Owner", time: "2 days ago" },
    ],
    snapshotTitle: "Management Snapshot",
    snapshotLink: "Open reports",
    snapshot: [
      { label: "Inventoried AI systems", value: "12" },
      { label: "High-risk reviews", value: "3" },
      { label: "Open findings", value: "7" },
      { label: "Evidence coverage", value: "68%" },
      { label: "On-time action rate", value: "74%" },
    ],
    quickActionsTitle: "Quick Actions",
    quickActions: [
      { label: "Add AI system", url: "/app/ai-systems", icon: Bot },
      { label: "Start assessment", url: "/app/assessments", icon: ClipboardCheck },
      { label: "Add evidence", url: "/app/evidence", icon: Database },
      { label: "Create risk", url: "/app/risks", icon: AlertTriangle },
      { label: "Plan action", url: "/app/actions", icon: FileCheck },
      { label: "Generate report", url: "/app/reports", icon: BarChart3 },
    ],
  },
  fr: {
    title: "Tableau de gouvernance de l’IA",
    description: "Vue de gestion des systèmes d’IA, évaluations, risques, preuves et actions pour {workspace}.",
    fallbackWorkspace: "Espace Cynify",
    sampleData: "Données d’exemple",
    foundationReady: "Nouvelle fondation de gouvernance prête",
    viewAll: "Tout afficher",
    kpis: [
      { value: "12", label: "Systèmes d’IA", sub: "Inventaire actif", icon: Bot, tone: "text-primary" },
      { value: "4", label: "Évaluations ouvertes", sub: "Travail en cours", icon: ClipboardCheck, tone: "text-primary" },
      { value: "7", label: "Constats ouverts", sub: "Action requise", icon: AlertTriangle, tone: "text-destructive" },
      { value: "3", label: "Systèmes à risque élevé", sub: "Revue de direction", icon: Gavel, tone: "text-[hsl(var(--cynify-warning))]" },
      { value: "68 %", label: "Couverture des preuves", sub: "Tous contrôles", icon: Database, tone: "text-primary" },
      { value: "9", label: "Actions en retard", sub: "Échéance dépassée", icon: FileCheck, tone: "text-[hsl(var(--cynify-warning))]" },
    ],
    systemsTitle: "Systèmes d’IA à revoir",
    systemsLink: "Ouvrir les systèmes",
    systems: [
      { name: "Assistant de support client", owner: "Expérience client", status: "Revue à fort impact", tone: "high" },
      { name: "Modèle de présélection RH", owner: "Ressources humaines", status: "Écart de gouvernance", tone: "high" },
      { name: "Moteur de prévision", owner: "Opérations", status: "Revue annuelle", tone: "review" },
      { name: "Classificateur de documents", owner: "Finance", status: "Preuve fournisseur en attente", tone: "medium" },
    ],
    findingsTitle: "Constats et actions ouverts",
    findingsLink: "Ouvrir les risques",
    findings: [
      { title: "La procédure de supervision humaine n’est pas définie", system: "Assistant de support client", due: "4 jours", severity: "high" },
      { title: "La provenance des données d’entraînement est incomplète", system: "Modèle de présélection RH", due: "7 jours", severity: "high" },
      { title: "La fiche modèle du fournisseur est obsolète", system: "Classificateur de documents", due: "12 jours", severity: "medium" },
      { title: "Le seuil de dérive attend une validation", system: "Moteur de prévision", due: "18 jours", severity: "medium" },
    ],
    evidenceTitle: "Preuves en attente de revue",
    evidenceLink: "Ouvrir les preuves",
    evidence: [
      { title: "Politique d’usage de l’IA v1.2", control: "Politique de gouvernance", state: "Revue en attente" },
      { title: "Capture de surveillance du modèle", control: "Surveillance continue", state: "Validation requise" },
      { title: "Évaluation du fournisseur", control: "Gestion des tiers", state: "Signature manquante" },
      { title: "Formation à la supervision humaine", control: "Compétence et formation", state: "Expiration proche" },
    ],
    frameworkTitle: "Vue de préparation des cadres",
    frameworkLink: "Ouvrir les contrôles",
    frameworks: [
      { name: "Contrôles NIS2", coverage: 72, note: "Couverture des preuves" },
      { name: "Cartographie AI Act", coverage: 58, note: "Revue juridique requise" },
      { name: "ISO/IEC 42001", coverage: 46, note: "Socle de contrôles" },
      { name: "Gouvernance KVKK", coverage: 65, note: "Applicabilité potentielle" },
    ],
    activityTitle: "Activité récente",
    activityLink: "Ouvrir la piste d’audit",
    activity: [
      { action: "assessment.updated", detail: "Évaluation du risque IA mise à jour", actor: "Barbaros Emre Alagöz", time: "Il y a 8 min" },
      { action: "evidence.submitted", detail: "Politique d’usage de l’IA ajoutée", actor: "Propriétaire", time: "Il y a 42 min" },
      { action: "finding.created", detail: "Constat de supervision humaine créé", actor: "Système", time: "Il y a 2 h" },
      { action: "system.reviewed", detail: "Le moteur de prévision passe en revue annuelle", actor: "Réviseur", time: "Hier" },
      { action: "report.generated", detail: "Synthèse de préparation générée", actor: "Propriétaire", time: "Il y a 2 jours" },
    ],
    snapshotTitle: "Synthèse de direction",
    snapshotLink: "Ouvrir les rapports",
    snapshot: [
      { label: "Systèmes d’IA inventoriés", value: "12" },
      { label: "Revues à risque élevé", value: "3" },
      { label: "Constats ouverts", value: "7" },
      { label: "Couverture des preuves", value: "68 %" },
      { label: "Actions dans les délais", value: "74 %" },
    ],
    quickActionsTitle: "Actions rapides",
    quickActions: [
      { label: "Ajouter un système", url: "/app/ai-systems", icon: Bot },
      { label: "Démarrer une évaluation", url: "/app/assessments", icon: ClipboardCheck },
      { label: "Ajouter une preuve", url: "/app/evidence", icon: Database },
      { label: "Créer un risque", url: "/app/risks", icon: AlertTriangle },
      { label: "Planifier une action", url: "/app/actions", icon: FileCheck },
      { label: "Générer un rapport", url: "/app/reports", icon: BarChart3 },
    ],
  },
};

function Section({
  icon: Icon,
  title,
  link,
  linkLabel,
  children,
}: {
  icon: LucideIcon;
  title: string;
  link: string;
  linkLabel: string;
  children: React.ReactNode;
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

      {children}
    </section>
  );
}

function roleLabel(lang: Language, role?: string): string {
  const labels: Record<Language, Record<string, string>> = {
    tr: {
      owner: "Kurum Sahibi",
      admin: "Kurum Yöneticisi",
      auditor: "Denetçi",
      reviewer: "İnceleyici",
      contributor: "Katkıda Bulunan",
      viewer: "Görüntüleyici",
    },
    en: {
      owner: "Organization Owner",
      admin: "Organization Admin",
      auditor: "Auditor",
      reviewer: "Reviewer",
      contributor: "Contributor",
      viewer: "Viewer",
    },
    fr: {
      owner: "Propriétaire",
      admin: "Administrateur",
      auditor: "Auditeur",
      reviewer: "Réviseur",
      contributor: "Contributeur",
      viewer: "Lecteur",
    },
  };

  return labels[lang][role ?? ""] ?? labels[lang].owner;
}

function severityLabel(lang: Language, severity: "high" | "medium"): string {
  const labels: Record<Language, Record<"high" | "medium", string>> = {
    tr: { high: "Yüksek", medium: "Orta" },
    en: { high: "High", medium: "Medium" },
    fr: { high: "Élevé", medium: "Moyen" },
  };

  return labels[lang][severity];
}
function statusBadgeClass(tone: "high" | "medium" | "review") {
  if (tone === "high") return "border-destructive/30 text-destructive";
  if (tone === "medium") {
    return "border-[hsl(var(--cynify-warning))]/30 text-[hsl(var(--cynify-warning))]";
  }
  return "border-primary/25 text-primary";
}

export default function DashboardPage() {
  const { lang } = useLanguage();
  const { data: workspace } = useCurrentWorkspace();
  const c = dashboardCopy[lang];
  const workspaceName = workspace?.name ?? c.fallbackWorkspace;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="bg-muted/40 text-muted-foreground">
              {c.sampleData}
            </Badge>
            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
              {roleLabel(lang, workspace?.role)}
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
            {c.foundationReady}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {c.kpis.map((kpi) => (
          <div key={kpi.label} className="card-stat">
            <kpi.icon className={`mb-2 h-5 w-5 ${kpi.tone}`} />
            <p className="font-display text-2xl font-bold text-foreground">{kpi.value}</p>
            <p className="mt-0.5 text-xs font-medium text-foreground">{kpi.label}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Section
          icon={Bot}
          title={c.systemsTitle}
          link="/app/ai-systems"
          linkLabel={c.systemsLink}
        >
          <ul className="space-y-2">
            {c.systems.map((system) => (
              <li key={system.name} className="rounded-xl bg-muted/30 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{system.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {system.owner}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-[10px] ${statusBadgeClass(system.tone)}`}
                  >
                    {system.status}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          icon={AlertTriangle}
          title={c.findingsTitle}
          link="/app/risks"
          linkLabel={c.findingsLink}
        >
          <ul className="space-y-2">
            {c.findings.map((finding) => (
              <li key={finding.title} className="rounded-xl bg-muted/30 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{finding.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {finding.system}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        finding.severity === "high"
                          ? "border-destructive/30 text-destructive"
                          : "border-[hsl(var(--cynify-warning))]/30 text-[hsl(var(--cynify-warning))]"
                      }`}
                    >
                      {severityLabel(lang, finding.severity)}
                    </Badge>
                    <p className="mt-1 text-[10px] text-muted-foreground">{finding.due}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          icon={Database}
          title={c.evidenceTitle}
          link="/app/evidence"
          linkLabel={c.evidenceLink}
        >
          <ul className="space-y-2">
            {c.evidence.map((evidence) => (
              <li key={evidence.title} className="rounded-xl bg-muted/30 p-3">
                <p className="truncate text-sm font-medium text-foreground">{evidence.title}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="truncate text-[11px] text-muted-foreground">
                    {evidence.control}
                  </span>
                  <span className="shrink-0 text-[10px] text-primary">{evidence.state}</span>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Section
          icon={Gavel}
          title={c.frameworkTitle}
          link="/app/frameworks"
          linkLabel={c.frameworkLink}
        >
          <ul className="space-y-4">
            {c.frameworks.map((framework) => (
              <li key={framework.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="truncate text-sm text-foreground">{framework.name}</span>
                  <span className="text-xs font-semibold text-foreground">{framework.coverage}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${framework.coverage}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">{framework.note}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          icon={ScrollText}
          title={c.activityTitle}
          link="/app/audit-logs"
          linkLabel={c.activityLink}
        >
          <ul className="space-y-3">
            {c.activity.map((activity) => (
              <li key={`${activity.action}-${activity.detail}`} className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="mr-1 font-mono text-[10px] text-muted-foreground">
                      {activity.action}
                    </span>
                    {activity.detail}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {activity.actor} · {activity.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          icon={Activity}
          title={c.snapshotTitle}
          link="/app/reports"
          linkLabel={c.snapshotLink}
        >
          <ul className="space-y-2.5">
            {c.snapshot.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-semibold text-foreground">{item.value}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <section>
        <h2 className="mb-3 font-display font-semibold text-foreground">
          {c.quickActionsTitle}
        </h2>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {c.quickActions.map((action) => (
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