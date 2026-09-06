import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Settings, Inbox, CreditCard } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";

type Item = { to: string; label: string; icon: typeof LayoutDashboard; end?: boolean };

const memberItems: Item[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

const superadminItems: Item[] = [
  { to: "/app/admin/leads", label: "Leads", icon: Inbox },
  { to: "/app/admin/purchases", label: "Purchases", icon: CreditCard },
];

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { isSuperadmin } = useUserRole();
  const items = isSuperadmin ? [...memberItems, ...superadminItems] : memberItems;
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-border/60 pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <ul className={`grid ${items.length === 4 ? "grid-cols-4" : "grid-cols-2"}`}>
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
