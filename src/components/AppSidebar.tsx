import {
  LayoutDashboard, ScrollText, ShieldAlert, Settings, LogOut, User, Building,
  ChevronsUpDown, GitBranch, Cog, FileCheck, ShieldCheck, Shield, BarChart3,
  ClipboardList, FileText, Layers, Network, Building2, Clock, KeyRound, CreditCard,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import logoCynify from "@/assets/logo-cynify.svg";
import faviconCynify from "@/assets/favicon-cynify.svg";

const overviewItems = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard },
  { title: "Frameworks", url: "/app/patients", icon: Layers },
  { title: "Executive Reports", url: "/app/audit-logs", icon: BarChart3 },
];

const complianceItems = [
  { title: "Actions", url: "/app/workflows", icon: ClipboardList },
  { title: "Workflows", url: "/app/workflows", icon: GitBranch },
  { title: "Evidence Vault", url: "/app/evidence", icon: FileCheck },
  { title: "Policies", url: "/app/treatments", icon: FileText },
  { title: "Risk & Controls", url: "/app/treatments", icon: Shield },
  { title: "Audit Requests", url: "/app/audit-logs", icon: ScrollText },
];

const frameworkItems = [
  { title: "NIS2 Readiness", url: "/app/patients", icon: Shield },
  { title: "SOC 2 Readiness", url: "/app/patients", icon: ShieldCheck },
  { title: "Multi-Framework Mapping", url: "/app/patients", icon: Network },
];

const governanceItems = [
  { title: "Security Incidents", url: "/app/security-incidents", icon: ShieldAlert },
  { title: "Audit Logs", url: "/app/audit-logs", icon: ScrollText },
  { title: "Vendors", url: "/app/patients", icon: Building2 },
  { title: "Access Reviews", url: "/app/patients", icon: KeyRound },
  { title: "Deadlines", url: "/app/appointments", icon: Clock },
];

const automationItems = [
  { title: "Automation Jobs", url: "/app/jobs", icon: Cog },
];

const systemItems = [
  { title: "Settings", url: "/app/settings", icon: Settings },
  { title: "Billing", url: "/app/payments", icon: CreditCard },
];

const superadminItems = [
  { title: "Platform Admin", url: "/app/superadmin", icon: ShieldCheck },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { isSuperadmin } = useUserRole();
  const isActive = (path: string) => location.pathname === path || (path !== "/app" && location.pathname.startsWith(path + "/"));

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderGroup = (label: string, items: typeof operationsItems) => (
    <SidebarGroup>
      {!collapsed && (
        <SidebarGroupLabel className="text-sidebar-foreground/40 text-[10px] uppercase tracking-[0.18em] font-semibold px-3 mb-1">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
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
            <img src={faviconCynify} alt="Cynify" className="h-10 w-10 object-contain" />
          </Link>
        ) : (
          <div className="flex flex-col gap-4">
            <Link to="/app" className="flex items-center px-2" aria-label="Cynify dashboard">
              <img src={logoCynify} alt="Cynify" className="h-[42px] w-auto object-contain" />
            </Link>
            <div className="h-px bg-sidebar-border/50" />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2">
        {renderGroup("Overview", overviewItems)}
        {renderGroup("Compliance Operations", complianceItems)}
        {renderGroup("Frameworks", frameworkItems)}
        {renderGroup("Security Governance", governanceItems)}
        {renderGroup("Automation", automationItems)}
        {renderGroup("System", systemItems)}
        {isSuperadmin && renderGroup("Platform", superadminItems)}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-sidebar-accent/60 border border-sidebar-border/40 hover:bg-sidebar-accent transition-colors text-left focus:outline-none focus:ring-2 focus:ring-sidebar-ring/50 focus:ring-offset-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sidebar-primary/30 to-accent/30 flex items-center justify-center text-sidebar-primary text-xs font-bold shrink-0">
                AK
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-sidebar-accent-foreground truncate">Dr. Ayşe Kaya</p>
                    <p className="text-[10px] text-sidebar-foreground/40 truncate">Clinic Admin</p>
                  </div>
                  <ChevronsUpDown className="h-3.5 w-3.5 text-sidebar-foreground/40 shrink-0" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <div className="px-3 py-2 border-b">
              <p className="text-sm font-medium text-foreground">Dr. Ayşe Kaya</p>
              <p className="text-xs text-muted-foreground">ayse@dentalexcellence.com.tr</p>
            </div>
            <DropdownMenuItem onClick={() => navigate("/app/settings")} className="cursor-pointer">
              <User className="h-4 w-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/app/settings")} className="cursor-pointer">
              <Settings className="h-4 w-4 mr-2" /> Account Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/app/settings")} className="cursor-pointer">
              <Building className="h-4 w-4 mr-2" /> Organization Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
