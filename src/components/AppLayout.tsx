import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { AlertTriangle, Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useIsDemoData } from "@/hooks/useAutomationHooks";

const AppLayout = () => {
  const { data: isDemo = false } = useIsDemoData();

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
              <Input placeholder="Search controls, evidence, risks, policies, actions..." className="pl-9 h-9 bg-muted/50 border-border/50 text-sm" />
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <Button variant="ghost" size="icon" className="sm:hidden rounded-xl h-9 w-9" aria-label="Search">
              <Search className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="relative rounded-xl h-9 w-9">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
            </Button>
            {isDemo && (
              <Badge variant="outline" className="hidden md:inline-flex text-xs font-normal bg-muted/40 border-border/50">
                Cynify Demo Workspace
              </Badge>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-background p-4 md:p-6 pb-24 md:pb-6">
          {/* Site audit A-3. The figures below are demo scaffolding whenever the
              backend is unreachable, and they look exactly like real governance
              data. Marked at the point they are read, not only in the header. */}
          {isDemo && (
            <div
              role="status"
              data-testid="demo-data-banner"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-[13px] leading-relaxed text-foreground"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                <strong className="font-semibold">Demo data.</strong> The figures on this page are sample
                scaffolding, not your organisation&rsquo;s governance data. Connect the backend to see real
                records.
              </span>
            </div>
          )}
          <Outlet />
        </main>
        <MobileBottomNav />
      </div>
    </div>
    </SidebarProvider>
  );
};

export default AppLayout;
