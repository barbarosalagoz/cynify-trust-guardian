import { Bell, Search } from "lucide-react";
import { Outlet } from "react-router-dom";

import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";

const copy = {
  tr: {
    search: "AI sistemleri, kontroller, kanıtlar, riskler ve aksiyonlarda ara...",
    fallbackWorkspace: "Cynify Çalışma Alanı",
    notifications: "Bildirimler",
  },
  en: {
    search: "Search AI systems, controls, evidence, risks, and actions...",
    fallbackWorkspace: "Cynify Workspace",
    notifications: "Notifications",
  },
  fr: {
    search: "Rechercher dans les systèmes d’IA, contrôles, preuves, risques et actions...",
    fallbackWorkspace: "Espace Cynify",
    notifications: "Notifications",
  },
} as const;

const AppLayout = () => {
  const { lang } = useLanguage();
  const { data: workspace } = useCurrentWorkspace();
  const c = copy[lang];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center gap-3 md:gap-4 border-b bg-card/95 px-3 md:px-6 shrink-0 backdrop-blur supports-[backdrop-filter]:bg-card/88 sticky top-0 z-30">
            <SidebarTrigger className="-ml-1" />

            <div className="flex-1 max-w-xl hidden sm:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={c.search}
                  className="pl-9 h-9 bg-muted/50 border-border/50 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden rounded-xl h-9 w-9"
                aria-label={c.search}
              >
                <Search className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-xl h-9 w-9"
                aria-label={c.notifications}
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
              </Button>

              <Badge
                variant="outline"
                className="hidden md:inline-flex max-w-[260px] truncate text-xs font-normal bg-muted/40 border-border/50"
              >
                {workspace?.name ?? c.fallbackWorkspace}
              </Badge>
            </div>
          </header>

          <main className="flex-1 overflow-auto bg-background p-4 md:p-6 pb-24 md:pb-6">
            <Outlet />
          </main>

          <MobileBottomNav />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;