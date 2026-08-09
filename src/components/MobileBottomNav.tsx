import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, GitBranch, FileCheck2, ShieldAlert, Settings } from "lucide-react";

const items = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/workflows", label: "Workflows", icon: GitBranch },
  { to: "/app/evidence", label: "Evidence", icon: FileCheck2 },
  { to: "/app/security-incidents", label: "Risks", icon: ShieldAlert },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function MobileBottomNav() {
  const { pathname } = useLocation();
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-border/60 pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon, end }) => {
          const active = end ? pathname === to : pathname === to || pathname.startsWith(to + "/");
          return (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] text-[10px] font-medium transition-colors ${
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "text-primary" : ""}`} />
                <span>{label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default MobileBottomNav;