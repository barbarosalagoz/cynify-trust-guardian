import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, CreditCard,
  ScrollText, ShieldAlert, Settings, LogOut, User, Building,
  ChevronsUpDown,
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
import { api } from "@/lib/api";
import cynifyLogo from "@/assets/cynify-logo.png";
import cynifyFavicon from "@/assets/cynify-favicon.png";

const operationsItems = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard },
  { title: "Patients", url: "/app/patients", icon: Users },
  { title: "Appointments", url: "/app/appointments", icon: CalendarDays },
  { title: "Treatments", url: "/app/treatments", icon: Stethoscope },
  { title: "Payments", url: "/app/payments", icon: CreditCard },
];

const governanceItems = [
  { title: "Audit Logs", url: "/app/audit-logs", icon: ScrollText },
  { title: "Security Incidents", url: "/app/security-incidents", icon: ShieldAlert },
];

const systemItems = [
  { title: "Settings", url: "/app/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path: string) => location.pathname === path || (path !== "/app" && location.pathname.startsWith(path + "/"));

  const renderGroup = (label: string, items: typeof operationsItems) => (
    <SidebarGroup>
      {!collapsed && (
        <SidebarGroupLabel className="text-sidebar-foreground/45 text-[10px] uppercase tracking-[0.18em] font-semibold px-3 mb-1">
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
      <SidebarHeader className="px-3 pt-4 pb-3">
        {collapsed ? (
          <Link
            to="/app"
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-sidebar-border/80 bg-card/95 shadow-sm"
            aria-label="Cynify dashboard"
          >
            <img src={cynifyFavicon} alt="Cynify" className="h-7 w-7 object-contain" />
          </Link>
        ) : (
          <div className="flex flex-col gap-3">
            <Link
              to="/app"
              className="flex items-center rounded-2xl border border-sidebar-border/80 bg-card/95 px-3 py-3 shadow-sm"
              aria-label="Cynify dashboard"
            >
              <img src={cynifyLogo} alt="Cynify" className="h-8 w-auto object-contain" />
            </Link>
            <div className="h-px bg-sidebar-border" />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2">
        {renderGroup("Operations", operationsItems)}
        {renderGroup("Governance", governanceItems)}
        {renderGroup("System", systemItems)}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-sidebar-accent/70 border border-sidebar-border/50 hover:bg-sidebar-accent transition-colors text-left focus:outline-none focus:ring-2 focus:ring-sidebar-ring/50 focus:ring-offset-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sidebar-primary/30 to-accent/30 flex items-center justify-center text-sidebar-primary text-xs font-bold shrink-0">
                AK
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-sidebar-accent-foreground truncate">Dr. Ayşe Kaya</p>
                    <p className="text-[10px] text-sidebar-foreground/45 truncate">Clinic Admin</p>
                  </div>
                  <ChevronsUpDown className="h-3.5 w-3.5 text-sidebar-foreground/45 shrink-0" />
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
            <DropdownMenuItem onClick={api.auth.logout} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
