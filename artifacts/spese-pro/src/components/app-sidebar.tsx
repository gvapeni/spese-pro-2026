import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  FileText, 
  Trash2, 
  WalletCards,
  BarChart3
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { useClearAllExpenses } from "@/hooks/use-expenses";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { exportToExcel, exportToPDF } from "@/lib/export-utils";
import { useExpenses } from "@/hooks/use-expenses";
import { CsvImporterTrigger } from "@/components/csv-importer";

export function AppSidebar() {
  const [location] = useLocation();
  const { data: expenses = [] } = useExpenses();
  const clearExpenses = useClearAllExpenses();
  const { toast } = useToast();

  const handleExportExcel = (e: React.MouseEvent) => {
    e.preventDefault();
    if (expenses.length === 0) {
      toast({
        title: "Nessun dato",
        description: "Non ci sono spese da esportare.",
        variant: "destructive"
      });
      return;
    }
    exportToExcel(expenses);
    toast({
      title: "Esportazione completata",
      description: "Il file Excel è stato scaricato.",
    });
  };

  const handleExportPDF = (e: React.MouseEvent) => {
    e.preventDefault();
    if (expenses.length === 0) {
      toast({
        title: "Nessun dato",
        description: "Non ci sono spese da esportare.",
        variant: "destructive"
      });
      return;
    }
    exportToPDF(expenses);
    toast({
      title: "Esportazione completata",
      description: "Il file PDF è stato scaricato.",
    });
  };

  const handleClearAll = () => {
    clearExpenses.mutate(undefined, {
      onSuccess: () => {
        toast({
          title: "Dati eliminati",
          description: "Tutte le spese sono state rimosse con successo.",
        });
      }
    });
  };

  return (
    <Sidebar variant="sidebar" className="border-r border-border/50 bg-sidebar">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/20 text-primary-foreground">
            <WalletCards className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-display font-bold tracking-tight text-sidebar-foreground leading-none">SpesePro</span>
            <span className="text-xs font-medium text-muted-foreground">Gestione 2026</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Navigazione</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === "/"} 
                  className="rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"
                >
                  <Link href="/">
                    <LayoutDashboard className="h-5 w-5" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === "/statistiche"} 
                  className="rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"
                >
                  <Link href="/statistiche">
                    <BarChart3 className="h-5 w-5" />
                    <span>Statistiche</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Importazione</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              <SidebarMenuItem>
                <CsvImporterTrigger />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-6">
          <SidebarGroupLabel className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Esportazione</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={handleExportExcel}
                  className="rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 text-sidebar-foreground cursor-pointer"
                >
                  <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                  <span>Esporta Excel</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={handleExportPDF}
                  className="rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 text-sidebar-foreground cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-rose-600" />
                  <span>Esporta PDF</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto pb-4">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <SidebarMenuButton 
                      className="rounded-lg h-11 px-3 transition-all hover:bg-destructive/10 text-destructive hover:text-destructive cursor-pointer font-medium"
                    >
                      <Trash2 className="h-5 w-5" />
                      <span>Svuota Tutto</span>
                    </SidebarMenuButton>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl border-border/50 shadow-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl font-display">Sei assolutamente sicuro?</AlertDialogTitle>
                      <AlertDialogDescription className="text-base">
                        Questa azione non può essere annullata. Eliminerà permanentemente 
                        tutte le {expenses.length} spese registrate dal tuo dispositivo.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-6">
                      <AlertDialogCancel className="rounded-xl h-11">Annulla</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={handleClearAll}
                        className="bg-destructive hover:bg-destructive/90 text-white rounded-xl h-11"
                      >
                        Sì, elimina tutto
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
