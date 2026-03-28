import {
  LayoutDashboard, Building2, Hospital, Stethoscope, Users, Briefcase,
  ArrowRightLeft, FileText, ClipboardCheck, Clock, AlertTriangle,
  Shield, BarChart3, FileQuestion, Heart, FileBarChart,
  UserCog, Settings, ChevronDown, Truck, LogOut, User, Building, ChevronsUpDown,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import cynifyLogo from "@/assets/cynify-logo.png";

const networkItems = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard },
  { title: "Companies / Partners", url: "/app/companies", icon: Building2 },
  { title: "Hospitals & Clinics", url: "/app/hospitals", icon: Hospital },
  { title: "Doctors", url: "/app/doctors", icon: Stethoscope },
];

const operationsItems = [
  { title: "Patients", url: "/app/patients", icon: Users },
  { title: "Cases", url: "/app/cases", icon: Briefcase },
  { title: "Status Updates", url: "/app/status-updates", icon: ArrowRightLeft },
  { title: "Documents", url: "/app/documents", icon: FileText },
  { title: "Consents", url: "/app/consents", icon: ClipboardCheck },
];

const complianceItems = [
  { title: "Retention", url: "/app/retention", icon: Clock },
  { title: "Incidents", url: "/app/incidents", icon: AlertTriangle },
  { title: "Vendors / Third Parties", url: "/app/vendors", icon: Truck },
  { title: "Evidence Center", url: "/app/evidence", icon: Shield },
  { title: "Readiness Score", url: "/app/readiness", icon: BarChart3 },
];

const managementItems = [
  { title: "Assessments", url: "/app/assessments", icon: FileQuestion },
  { title: "Customer Success", url: "/app/success", icon: Heart },
  { title: "Reports", url: "/app/reports", icon: FileBarChart },
  { title: "Team", url: "/app/team", icon: UserCog },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path: string) => location.pathname === path;

  const renderGroup = (label: string, items: typeof networkItems) => (
    <SidebarGroup>
      {!collapsed && (
        <SidebarGroupLabel className="text-sidebar-foreground/40 text-[10px] uppercase tracking-[0.15em] font-semibold px-3 mb-1">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild isActive={isActive(item.url)}>
                <NavLink to={item.url} end className="hover:bg-sidebar-accent/80 transition-colors" activeClassName="bg-sidebar-accent text-sidebar-primary font-medium">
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
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="px-5 pt-5 pb-4">
        {collapsed ? (
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-sidebar-primary to-accent flex items-center justify-center shrink-0">
            <Shield className="h-4.5 w-4.5 text-sidebar-primary-foreground" />
          </div>
        ) : (
          <div className="flex flex-col">
            <img
              src={cynifyLogo}
              alt="Cynify — Patient Data Trust"
              className="h-11 w-auto object-contain object-left brightness-0 invert"
            />
            <div className="mt-3 px-0.5">
              <div className="h-px bg-sidebar-border" />
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2">
        {renderGroup("Network", networkItems)}
        {renderGroup("Operations", operationsItems)}
        {renderGroup("Security & Compliance", complianceItems)}
        {renderGroup("Management", managementItems)}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-2.5 p-2.5 rounded-lg bg-sidebar-accent/60 border border-sidebar-border/50 hover:bg-sidebar-accent transition-colors text-left focus:outline-none focus:ring-2 focus:ring-sidebar-ring/50 focus:ring-offset-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sidebar-primary/30 to-accent/30 flex items-center justify-center text-sidebar-primary text-xs font-bold shrink-0">
                AK
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-sidebar-accent-foreground truncate">Dr. Ayşe Kaya</p>
                    <p className="text-[10px] text-sidebar-foreground/40 truncate">Organization Owner</p>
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
              <User className="h-4 w-4 mr-2" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/app/settings")} className="cursor-pointer">
              <Settings className="h-4 w-4 mr-2" />
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/app/settings")} className="cursor-pointer">
              <Building className="h-4 w-4 mr-2" />
              Organization Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/login")} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
