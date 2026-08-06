import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileCheck,
  Gavel,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { useLanguage, type Language } from "@/contexts/LanguageContext";

export type GovernanceModule =
  | "ai-systems"
  | "assessments"
  | "frameworks"
  | "evidence"
  | "risks"
  | "actions"
  | "reviews"
  | "reports"
  | "audit-logs"
  | "team"
  | "settings";

interface ModuleConfig {
  title: string;
  description: string;
  icon: LucideIcon;
  capabilities: string[];
  primaryAction: string;
}

const translations: Record<Language, Record<GovernanceModule, ModuleConfig>> = {
  tr: {
    "ai-systems": {
      title: "AI Sistemleri",
      description: "Kurumunuzun kullandığı, geliştirdiği veya üçüncü taraflardan aldığı AI sistemlerinin merkezi envanteri.",
      icon: Bot,
      capabilities: ["Sistem sahibi ve kullanım amacı", "Veri ve model tedarikçileri", "Risk sınıflandırması ve yaşam döngüsü"],
      primaryAction: "İlk AI sistemini ekle",
    },
    assessments: {
      title: "Değerlendirmeler",
      description: "AI yönetişimi, risk ve kontrol olgunluğunu yapılandırılmış değerlendirmelerle takip edin.",
      icon: ClipboardCheck,
      capabilities: ["Versiyonlu soru setleri", "Kanıt güveni ve kapsam", "Tekrarlanabilir olgunluk skoru"],
      primaryAction: "Değerlendirme başlat",
    },
    frameworks: {
      title: "Çerçeveler ve Kontroller",
      description: "NIS2, EU AI Act, ISO/IEC 42001 ve kurum içi kontrolleri tek çalışma alanında eşleyin.",
      icon: Gavel,
      capabilities: ["Versiyonlu çerçeve kataloğu", "Kontrol sahipliği", "Hukuki inceleme durumu"],
      primaryAction: "Kontrol kataloğunu aç",
    },
    evidence: {
      title: "Kanıtlar",
      description: "Kontrolleri destekleyen politika, kayıt, onay ve teknik kanıtları güvenli biçimde yönetin.",
      icon: Database,
      capabilities: ["Kontrole bağlı kanıtlar", "İnceleme ve geçerlilik tarihi", "Erişim ve değişiklik geçmişi"],
      primaryAction: "Kanıt ekle",
    },
    risks: {
      title: "Riskler ve Bulgular",
      description: "AI sistemlerinden ve değerlendirmelerden doğan riskleri, bulguları ve kararları izleyin.",
      icon: AlertTriangle,
      capabilities: ["Etki ve olasılık değerlendirmesi", "Risk sahibi ve kabul kararı", "Azaltım bağlantıları"],
      primaryAction: "Risk kaydı oluştur",
    },
    actions: {
      title: "Aksiyon Planları",
      description: "Bulguları sorumlu, termin ve kanıt beklentisi olan uygulanabilir işlere dönüştürün.",
      icon: FileCheck,
      capabilities: ["Sorumlu ve son tarih", "Aşama ve öncelik", "Kanıtla kapanış"],
      primaryAction: "Aksiyon oluştur",
    },
    reviews: {
      title: "Yönetişim İncelemeleri",
      description: "Yüksek etkili sistemler ve önemli değişiklikler için kayıtlı yönetim kararları oluşturun.",
      icon: ShieldCheck,
      capabilities: ["Onay iş akışı", "Karar gerekçesi", "Şartlı onay ve yeniden inceleme"],
      primaryAction: "İnceleme planla",
    },
    reports: {
      title: "Raporlar",
      description: "Yönetim, müşteri güveni ve denetim hazırlığı için açıklanabilir yönetişim raporları üretin.",
      icon: BarChart3,
      capabilities: ["Yönetici özeti", "Boşluk ve aksiyon görünümü", "Değişmez rapor anlık görüntüsü"],
      primaryAction: "Rapor oluştur",
    },
    "audit-logs": {
      title: "Denetim İzi",
      description: "Kritik yönetişim eylemlerinin kim, ne zaman ve hangi kapsamda yapıldığını izleyin.",
      icon: ScrollText,
      capabilities: ["Değiştirilemez olay kaydı", "Kurum ve kullanıcı bağlamı", "Filtrelenebilir dışa aktarım"],
      primaryAction: "Denetim izini görüntüle",
    },
    team: {
      title: "Ekip ve Roller",
      description: "Kurum üyelerini yönetişim sorumluluklarına göre davet edin ve en az ayrıcalıkla yetkilendirin.",
      icon: Users,
      capabilities: ["Kurum sahibi ve yöneticiler", "İnceleyici ve denetçi rolleri", "Davet ve üyelik durumu"],
      primaryAction: "Ekip üyesi davet et",
    },
    settings: {
      title: "Ayarlar",
      description: "Çalışma alanı dili, veri saklama, bildirim ve organizasyon tercihlerini yönetin.",
      icon: Settings,
      capabilities: ["Kurum profili", "Dil ve veri saklama", "Güvenlik varsayılanları"],
      primaryAction: "Ayarları düzenle",
    },
  },
  en: {
    "ai-systems": {
      title: "AI Systems",
      description: "A central inventory of AI systems your organization uses, develops, or obtains from third parties.",
      icon: Bot,
      capabilities: ["System owner and purpose", "Data and model providers", "Risk classification and lifecycle"],
      primaryAction: "Add first AI system",
    },
    assessments: {
      title: "Assessments",
      description: "Track AI governance, risk, and control maturity through structured assessments.",
      icon: ClipboardCheck,
      capabilities: ["Versioned question sets", "Evidence confidence and coverage", "Repeatable maturity scoring"],
      primaryAction: "Start assessment",
    },
    frameworks: {
      title: "Frameworks & Controls",
      description: "Map NIS2, the EU AI Act, ISO/IEC 42001, and internal controls in one workspace.",
      icon: Gavel,
      capabilities: ["Versioned framework catalogue", "Control ownership", "Legal review status"],
      primaryAction: "Open control catalogue",
    },
    evidence: {
      title: "Evidence",
      description: "Securely manage policies, records, approvals, and technical evidence supporting controls.",
      icon: Database,
      capabilities: ["Control-linked evidence", "Review and validity dates", "Access and change history"],
      primaryAction: "Add evidence",
    },
    risks: {
      title: "Risks & Findings",
      description: "Track risks, findings, and decisions arising from AI systems and assessments.",
      icon: AlertTriangle,
      capabilities: ["Impact and likelihood", "Risk owner and acceptance", "Mitigation links"],
      primaryAction: "Create risk record",
    },
    actions: {
      title: "Action Plans",
      description: "Turn findings into accountable work with owners, deadlines, and evidence expectations.",
      icon: FileCheck,
      capabilities: ["Owner and due date", "Phase and priority", "Evidence-based closure"],
      primaryAction: "Create action",
    },
    reviews: {
      title: "Governance Reviews",
      description: "Create recorded management decisions for high-impact systems and material changes.",
      icon: ShieldCheck,
      capabilities: ["Approval workflow", "Decision rationale", "Conditional approval and re-review"],
      primaryAction: "Schedule review",
    },
    reports: {
      title: "Reports",
      description: "Generate explainable governance reports for management, customer trust, and audit preparation.",
      icon: BarChart3,
      capabilities: ["Executive summary", "Gap and action view", "Immutable report snapshot"],
      primaryAction: "Generate report",
    },
    "audit-logs": {
      title: "Audit Trail",
      description: "Trace who performed critical governance actions, when they occurred, and in which context.",
      icon: ScrollText,
      capabilities: ["Append-only event record", "Organization and user context", "Filterable export"],
      primaryAction: "View audit trail",
    },
    team: {
      title: "Team & Roles",
      description: "Invite organization members and authorize them according to governance responsibilities.",
      icon: Users,
      capabilities: ["Owners and administrators", "Reviewer and auditor roles", "Invitation and membership status"],
      primaryAction: "Invite team member",
    },
    settings: {
      title: "Settings",
      description: "Manage workspace language, retention, notifications, and organization preferences.",
      icon: Settings,
      capabilities: ["Organization profile", "Language and retention", "Security defaults"],
      primaryAction: "Edit settings",
    },
  },
  fr: {
    "ai-systems": {
      title: "Systèmes d’IA",
      description: "Inventaire central des systèmes d’IA utilisés, développés ou fournis par des tiers.",
      icon: Bot,
      capabilities: ["Responsable et finalité", "Fournisseurs de données et modèles", "Risque et cycle de vie"],
      primaryAction: "Ajouter un système d’IA",
    },
    assessments: {
      title: "Évaluations",
      description: "Suivez la maturité de la gouvernance, des risques et des contrôles par des évaluations structurées.",
      icon: ClipboardCheck,
      capabilities: ["Questionnaires versionnés", "Confiance et couverture des preuves", "Score reproductible"],
      primaryAction: "Démarrer une évaluation",
    },
    frameworks: {
      title: "Cadres et contrôles",
      description: "Cartographiez NIS2, l’AI Act, ISO/IEC 42001 et les contrôles internes dans un même espace.",
      icon: Gavel,
      capabilities: ["Catalogue versionné", "Responsabilité des contrôles", "Statut de revue juridique"],
      primaryAction: "Ouvrir le catalogue",
    },
    evidence: {
      title: "Preuves",
      description: "Gérez les politiques, dossiers, validations et preuves techniques associées aux contrôles.",
      icon: Database,
      capabilities: ["Preuves liées aux contrôles", "Dates de revue et de validité", "Historique d’accès"],
      primaryAction: "Ajouter une preuve",
    },
    risks: {
      title: "Risques et constats",
      description: "Suivez les risques, constats et décisions issus des systèmes d’IA et des évaluations.",
      icon: AlertTriangle,
      capabilities: ["Impact et probabilité", "Responsable et acceptation", "Liens de traitement"],
      primaryAction: "Créer un risque",
    },
    actions: {
      title: "Plans d’action",
      description: "Transformez les constats en travaux attribués avec échéances et preuves attendues.",
      icon: FileCheck,
      capabilities: ["Responsable et échéance", "Phase et priorité", "Clôture fondée sur les preuves"],
      primaryAction: "Créer une action",
    },
    reviews: {
      title: "Revues de gouvernance",
      description: "Consignez les décisions de gestion pour les systèmes à fort impact et les changements majeurs.",
      icon: ShieldCheck,
      capabilities: ["Circuit d’approbation", "Motif de décision", "Approbation conditionnelle"],
      primaryAction: "Planifier une revue",
    },
    reports: {
      title: "Rapports",
      description: "Produisez des rapports explicables pour la direction, la confiance client et la préparation d’audit.",
      icon: BarChart3,
      capabilities: ["Synthèse exécutive", "Vue des écarts et actions", "Instantané immuable"],
      primaryAction: "Générer un rapport",
    },
    "audit-logs": {
      title: "Piste d’audit",
      description: "Retracez les actions critiques de gouvernance, leurs auteurs, dates et contextes.",
      icon: ScrollText,
      capabilities: ["Registre append-only", "Contexte organisation et utilisateur", "Export filtrable"],
      primaryAction: "Voir la piste d’audit",
    },
    team: {
      title: "Équipe et rôles",
      description: "Invitez les membres et attribuez les droits selon leurs responsabilités de gouvernance.",
      icon: Users,
      capabilities: ["Propriétaires et administrateurs", "Réviseurs et auditeurs", "Invitations et adhésions"],
      primaryAction: "Inviter un membre",
    },
    settings: {
      title: "Paramètres",
      description: "Gérez la langue, la conservation, les notifications et les préférences de l’organisation.",
      icon: Settings,
      capabilities: ["Profil de l’organisation", "Langue et conservation", "Paramètres de sécurité"],
      primaryAction: "Modifier les paramètres",
    },
  },
};

const pageCopy = {
  tr: {
    foundation: "Hazırlık aşaması",
    status: "Bu modül sırada",
    notice:
      "Bu alan yeni AI yönetişimi veri modeliyle bağlanmak üzere hazırlandı. Şu anda ekran yapısı ve kullanıcı akışı aktiftir.",
    ready: "Planlanan kapsam",
    next: "Veri bağlantısı",
    nextDescription:
      "Kurum kapsamındaki canlı veriler, yetkilendirme politikaları ve sürümlü yönetişim kayıtları bu alana bağlanacak.",
    back: "Dashboard’a dön",
  },
  en: {
    foundation: "Setup stage",
    status: "This module is next",
    notice:
      "This area is prepared for the new AI governance data model. The interface and user flow are active while live data operations are connected.",
    ready: "Planned scope",
    next: "Data connection",
    nextDescription:
      "Organization-scoped live data, authorization policies, and versioned governance records will be connected here.",
    back: "Back to dashboard",
  },
  fr: {
    foundation: "Phase de préparation",
    status: "Ce module est le prochain",
    notice:
      "Cet espace est préparé pour le nouveau modèle de gouvernance de l’IA. L’interface et le parcours sont actifs pendant la connexion des données.",
    ready: "Périmètre prévu",
    next: "Connexion des données",
    nextDescription:
      "Les données par organisation, les politiques d’autorisation et les enregistrements versionnés seront connectés ici.",
    back: "Retour au tableau de bord",
  },
} as const;

export default function GovernanceModulePage({ module }: { module: GovernanceModule }) {
  const { lang } = useLanguage();
  const config = translations[lang][module];
  const c = pageCopy[lang];
  const Icon = config.icon;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground">{config.title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              {config.description}
            </p>
          </div>

          <Badge variant="outline" className="w-fit bg-primary/5 text-primary">
            {c.foundation}
          </Badge>
        </div>

        <div className="mt-8 rounded-xl border border-primary/15 bg-primary/5 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">{c.status}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.notice}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">{c.ready}</h2>

          <ul className="mt-5 space-y-3">
            {config.capabilities.map((capability) => (
              <li key={capability} className="flex items-start gap-3 rounded-xl bg-muted/40 p-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm text-foreground">{capability}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled
            className="mt-6 inline-flex h-10 cursor-not-allowed items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground opacity-60"
          >
            {config.primaryAction}
          </button>
        </section>

        <aside className="rounded-2xl border bg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">{c.next}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {c.nextDescription}
          </p>

          <Link
            to="/app"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            {c.back}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}