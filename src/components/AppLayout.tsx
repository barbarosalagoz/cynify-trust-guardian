import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";

/**
 * Authenticated shell. The header carries only the sidebar trigger: the
 * former search box and notification bell were decorative (nothing behind
 * them) and were removed with the demo scaffolding on 6 September 2026.
 */
const AppLayout = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center gap-3 md:gap-4 border-b bg-card/95 px-3 md:px-6 shrink-0 backdrop-blur supports-[backdrop-filter]:bg-card/88 sticky top-0 z-30">
          <SidebarTrigger className="-ml-1" />
          <span className="text-sm font-medium text-foreground">Cynify</span>
        </header>

        <main className="flex-1 overflow-auto bg-background p-4 md:p-6 pb-24 md:pb-6">
          <Outlet />
        </main>
        <MobileBottomNav />
      </div>
    </div>
  </SidebarProvider>
);

export default AppLayout;
