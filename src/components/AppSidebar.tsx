import {
  LayoutDashboard, Users, FileText, ClipboardCheck, Clock, AlertTriangle,
  Building2, Shield, BarChart3, FileQuestion, Rocket, Heart, FileBarChart,
  UserCog, Settings, ChevronDown,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard },
  { title: "Patients / Intake", url: "/app/patients", icon: Users },
  { title: "Documents", url: "/app/documents", icon: FileText },
  { title: "Consents", url: "/app/consents", icon: ClipboardCheck },
  { title: "Retention", url: "/app/retention", icon: Clock },
  { title: "Incidents", url: "/app/incidents", icon: AlertTriangle },
  { title: "Vendors", url: "/app/vendors", icon: Building2 },
  { title: "Evidence Center", url: "/app/evidence", icon: Shield },
  { title: "Readiness Score", url: "/app/readiness", icon: BarChart3 },
];

const operationsItems = [
  { title: "Assessments", url: "/app/assessments", icon: FileQuestion },
  { title: "PoC Management", url: "/app/poc", icon: Rocket },
  { title: "Customer Success", url: "/app/success", icon: Heart },
  { title: "Reports", url: "/app/reports", icon: FileBarChart },
];

const settingsItems = [
  { title: "Team", url: "/app/team", icon: UserCog },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const renderGroup = (label: string, items: typeof mainItems) => (
    <SidebarGroup>
      {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest font-semibold">{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild isActive={isActive(item.url)}>
                <NavLink to={item.url} end className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-sidebar-primary font-medium">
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
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
            <Shield className="h-4 w-4 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <p className="font-display text-sm font-bold text-sidebar-accent-foreground">Cynify</p>
              <p className="text-[10px] text-sidebar-foreground/50">Patient Data Trust</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {renderGroup("Main", mainItems)}
        {renderGroup("Operations", operationsItems)}
        {renderGroup("System", settingsItems)}
      </SidebarContent>

      {!collapsed && (
        <SidebarFooter className="p-4">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-sidebar-accent">
            <div className="h-8 w-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary text-xs font-bold">AK</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-accent-foreground truncate">Dr. Ayşe Kaya</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">Clinic Admin</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-sidebar-foreground/50 shrink-0" />
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
