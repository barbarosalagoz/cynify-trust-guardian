import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  Building2,
  ChevronsUpDown,
  ClipboardCheck,
  Database,
  FileCheck,
  Gavel,
  Inbox,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { NavLink } from "@/components/NavLink";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { useUserRole } from "@/hooks/useUserRole";
import logoCynify from "@/assets/logo-cynify-ai.png";
import markCynify from "@/assets/logo-cynify-ai-mark.png";

interface NavigationItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

const copy = {
  tr: {
    overview: "Genel Bakış",
    dashboard: "Dashboard",
    aiGovernance: "AI Yönetişimi",
    aiSystems: "AI Sistemleri",
    assessments: "Değerlendirmeler",
    frameworks: "Çerçeveler ve Kontroller",
    evidence: "Kanıtlar",
    riskExecution: "Risk ve Uygulama",
    risks: "Riskler ve Bulgular",
    actions: "Aksiyon Planları",
    reviews: "Yönetişim İncelemeleri",
    reporting: "Raporlama",
    reports: "Raporlar",
    auditTrail: "Denetim İzi",
    organization: "Organizasyon",
    team: "Ekip ve Roller",
    settings: "Ayarlar",
    platform: "Platform",
    platformAdmin: "Platform Yönetimi",
    leads: "Talepler",
    profile: "Profil",
    accountSettings: "Hesap Ayarları",
    organizationSettings: "Kurum Ayarları",
    signOut: "Çıkış Yap",
    owner: "Kurum Sahibi",
    admin: "Kurum Yöneticisi",
    auditor: "Denetçi",
    reviewer: "İnceleyici",
    contributor: "Katkıda Bulunan",
    viewer: "Görüntüleyici",
    workspace: "Cynify Çalışma Alanı",
    user: "Kullanıcı",
  },
  en: {
    overview: "Overview",
    dashboard: "Dashboard",
    aiGovernance: "AI Governance",
    aiSystems: "AI Systems",
    assessments: "Assessments",
    frameworks: "Frameworks & Controls",
    evidence: "Evidence",
    riskExecution: "Risk & Execution",
    risks: "Risks & Findings",
    actions: "Action Plans",
    reviews: "Governance Reviews",
    reporting: "Reporting",
    reports: "Reports",
    auditTrail: "Audit Trail",
    organization: "Organization",
    team: "Team & Roles",
    settings: "Settings",
    platform: "Platform",
    platformAdmin: "Platform Admin",
    leads: "Leads",
    profile: "Profile",
    accountSettings: "Account Settings",
    organizationSettings: "Organization Settings",
    signOut: "Sign Out",
    owner: "Organization Owner",
    admin: "Organization Admin",
    auditor: "Auditor",
    reviewer: "Reviewer",
    contributor: "Contributor",
    viewer: "Viewer",
    workspace: "Cynify Workspace",
    user: "User",
  },
  fr: {
    overview: "Vue d’ensemble",
    dashboard: "Tableau de bord",
    aiGovernance: "Gouvernance de l’IA",
    aiSystems: "Systèmes d’IA",
    assessments: "Évaluations",
    frameworks: "Cadres et contrôles",
    evidence: "Preuves",
    riskExecution: "Risques et exécution",
    risks: "Risques et constats",
    actions: "Plans d’action",
    reviews: "Revues de gouvernance",
    reporting: "Rapports",
    reports: "Rapports",
    auditTrail: "Piste d’audit",
    organization: "Organisation",
    team: "Équipe et rôles",
    settings: "Paramètres",
    platform: "Plateforme",
    platformAdmin: "Administration",
    leads: "Prospects",
    profile: "Profil",
    accountSettings: "Paramètres du compte",
    organizationSettings: "Paramètres de l’organisation",
    signOut: "Se déconnecter",
    owner: "Propriétaire",
    admin: "Administrateur",
    auditor: "Auditeur",
    reviewer: "Réviseur",
    contributor: "Contributeur",
    viewer: "Lecteur",
    workspace: "Espace Cynify",
    user: "Utilisateur",
  },
} as const;

function initialsFor(value: string): string {
  const pieces = value.trim().split(/\s+/).filter(Boolean);
  if (pieces.length === 0) return "CY";
  return pieces.slice(0, 2).map((piece) => piece[0]?.toUpperCase()).join("");
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lang } = useLanguage();
  const { isSuperadmin } = useUserRole();
  const { data: workspace } = useCurrentWorkspace();
  const c = copy[lang];

  const metadata = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const metadataName =
    typeof metadata.display_name === "string" ? metadata.display_name.trim() : "";
  const displayName = metadataName || user?.email?.split("@")[0] || c.user;
  const email = user?.email ?? "";
  const initials = initialsFor(displayName);

  const roleLabels: Record<string, string> = {
    owner: c.owner,
    admin: c.admin,
    auditor: c.auditor,
    reviewer: c.reviewer,
    contributor: c.contributor,
    viewer: c.viewer,
  };

  const overviewItems: NavigationItem[] = [
    { title: c.dashboard, url: "/app", icon: LayoutDashboard },
  ];

  const governanceItems: NavigationItem[] = [
    { title: c.aiSystems, url: "/app/ai-systems", icon: Bot },
    { title: c.assessments, url: "/app/assessments", icon: ClipboardCheck },
    { title: c.frameworks, url: "/app/frameworks", icon: Gavel },
    { title: c.evidence, url: "/app/evidence", icon: Database },
  ];

  const executionItems: NavigationItem[] = [
    { title: c.risks, url: "/app/risks", icon: AlertTriangle },
    { title: c.actions, url: "/app/actions", icon: FileCheck },
    { title: c.reviews, url: "/app/reviews", icon: ShieldCheck },
  ];

  const reportingItems: NavigationItem[] = [
    { title: c.reports, url: "/app/reports", icon: BarChart3 },
    { title: c.auditTrail, url: "/app/audit-logs", icon: ScrollText },
  ];

  const organizationItems: NavigationItem[] = [
    { title: c.team, url: "/app/team", icon: Users },
    { title: c.settings, url: "/app/settings", icon: Settings },
  ];

  const superadminItems: NavigationItem[] = [
    { title: c.platformAdmin, url: "/app/superadmin", icon: ShieldCheck },
    { title: c.leads, url: "/app/admin/leads", icon: Inbox },
  ];

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== "/app" && location.pathname.startsWith(`${path}/`));

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const renderGroup = (label: string, items: NavigationItem[]) => (
    <SidebarGroup>
      {!collapsed && (
        <SidebarGroupLabel className="text-sidebar-foreground/40 text-[10px] uppercase tracking-[0.18em] font-semibold px-3 mb-1">
          {label}
        </SidebarGroupLabel>
      )}

      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild isActive={isActive(item.url)}>
                <NavLink
                  to={item.url}
                  end={item.url === "/app"}
                  className="hover:bg-sidebar-accent/85 transition-colors rounded-xl"
                  activeClassName="bg-sidebar-accent text-sidebar-primary font-medium rounded-xl"
                >
                  <item.icon className="h-4 w-4 mr-2.5 shrink-0" />
                  {!collapsed && <span className="text-sm">{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/60 bg-sidebar">
      <SidebarHeader className="px-3 pt-5 pb-4">
        {collapsed ? (
          <Link
            to="/app"
            className="mx-auto flex h-12 w-12 items-center justify-center"
            aria-label="Cynify dashboard"
          >
            <img
              src={markCynify}
              alt="Cynify"
              className="h-10 w-10 object-contain"
            />
          </Link>
        ) : (
          <div className="flex flex-col gap-4">
            <Link to="/app" className="flex items-center px-2" aria-label="Cynify dashboard">
              <img
                src={logoCynify}
                alt="Cynify"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <div className="h-px bg-sidebar-border/50" />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2">
        {renderGroup(c.overview, overviewItems)}
        {renderGroup(c.aiGovernance, governanceItems)}
        {renderGroup(c.riskExecution, executionItems)}
        {renderGroup(c.reporting, reportingItems)}
        {renderGroup(c.organization, organizationItems)}
        {isSuperadmin && renderGroup(c.platform, superadminItems)}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-sidebar-accent/60 border border-sidebar-border/40 hover:bg-sidebar-accent transition-colors text-left focus:outline-none focus:ring-2 focus:ring-sidebar-ring/50 focus:ring-offset-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sidebar-primary/30 to-accent/30 flex items-center justify-center text-sidebar-primary text-xs font-bold shrink-0">
                {initials}
              </div>

              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-sidebar-accent-foreground truncate">
                      {displayName}
                    </p>
                    <p className="text-[10px] text-sidebar-foreground/40 truncate">
                      {roleLabels[workspace?.role ?? ""] ?? c.user}
                    </p>
                  </div>
                  <ChevronsUpDown className="h-3.5 w-3.5 text-sidebar-foreground/40 shrink-0" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="top" align="start" className="w-64">
            <div className="px-3 py-2 border-b">
              <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{email}</p>
              <p className="mt-1 text-[11px] text-muted-foreground truncate">
                {workspace?.name ?? c.workspace}
              </p>
            </div>

            <DropdownMenuItem
              onClick={() => navigate("/app/settings")}
              className="cursor-pointer"
            >
              <User className="h-4 w-4 mr-2" />
              {c.profile}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => navigate("/app/settings")}
              className="cursor-pointer"
            >
              <Settings className="h-4 w-4 mr-2" />
              {c.accountSettings}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => navigate("/app/settings")}
              className="cursor-pointer"
            >
              <Building2 className="h-4 w-4 mr-2" />
              {c.organizationSettings}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {c.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}