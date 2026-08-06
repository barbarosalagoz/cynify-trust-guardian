import { AlertTriangle, Bot, ClipboardCheck, LayoutDashboard, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: {
    dashboard: "Ana Sayfa",
    systems: "AI Sistemleri",
    assessments: "Değerlendirme",
    risks: "Riskler",
    settings: "Ayarlar",
  },
  en: {
    dashboard: "Dashboard",
    systems: "AI Systems",
    assessments: "Assessments",
    risks: "Risks",
    settings: "Settings",
  },
  fr: {
    dashboard: "Accueil",
    systems: "Systèmes IA",
    assessments: "Évaluations",
    risks: "Risques",
    settings: "Paramètres",
  },
} as const;

export function MobileBottomNav() {
  const { lang } = useLanguage();
  const c = copy[lang];

  const items = [
    { label: c.dashboard, to: "/app", icon: LayoutDashboard, end: true },
    { label: c.systems, to: "/app/ai-systems", icon: Bot },
    { label: c.assessments, to: "/app/assessments", icon: ClipboardCheck },
    { label: c.risks, to: "/app/risks", icon: AlertTriangle },
    { label: c.settings, to: "/app/settings", icon: Settings },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] transition-colors ${
                  isActive
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}