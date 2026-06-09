import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const AppLayout = () => (
  <SidebarProvider>
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center gap-4 border-b bg-card/95 px-4 md:px-6 shrink-0 backdrop-blur supports-[backdrop-filter]:bg-card/88">
          <SidebarTrigger className="-ml-1" />

          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search controls, evidence, risks, policies, actions..." className="pl-9 h-9 bg-muted/50 border-border/50 text-sm" />
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <Button variant="ghost" size="icon" className="relative rounded-xl h-9 w-9">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
            </Button>
            <Badge variant="outline" className="hidden md:inline-flex text-xs font-normal bg-muted/40 border-border/50">
              MediTrust Global Health · Demo
            </Badge>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-background p-6">
          <Outlet />
        </main>
      </div>
    </div>
  </SidebarProvider>
);

export default AppLayout;
