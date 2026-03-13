import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Statistiche from "@/pages/statistiche";
import { AppSidebar } from "@/components/app-sidebar";
import { Menu } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
    }
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/statistiche" component={Statistiche} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex min-h-screen w-full bg-background selection:bg-primary/20 selection:text-primary">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              {/* Mobile/Tablet Header with Sidebar Trigger */}
              <header className="md:hidden flex items-center justify-between p-4 bg-card border-b border-border/50 sticky top-0 z-30">
                <div className="flex items-center gap-3">
                  <SidebarTrigger className="text-foreground h-10 w-10">
                    <Menu className="h-6 w-6" />
                  </SidebarTrigger>
                  <span className="font-display font-bold text-lg">SpesePro</span>
                </div>
              </header>
              
              <main className="flex-1 overflow-auto bg-background/50">
                <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                  <Router />
                </WouterRouter>
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
