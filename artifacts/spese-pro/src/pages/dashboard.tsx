import { 
  ArrowDownCircle, 
  Activity,
  Sparkles
} from "lucide-react";

import { useExpenses } from "@/hooks/use-expenses";
import { formatCurrency } from "@/lib/types";
import { KpiCard } from "@/components/kpi-card";
import { ExpenseForm } from "@/components/expense-form";
import { ExpenseTable } from "@/components/expense-table";
import { CsvImporter } from "@/components/csv-importer";

export default function Dashboard() {
  const { data: expenses, isLoading } = useExpenses();

  const totalAmount = expenses?.reduce((sum, exp) => sum + exp.importo, 0) || 0;
  const transactionCount = expenses?.length || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8 pb-24">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-card p-6 sm:p-8 rounded-3xl border border-border/50 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-3">
            <Sparkles className="h-4 w-4" />
            <span>Dashboard Personale</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
            Panoramica Spese 2026
          </h1>
          <p className="mt-2 text-muted-foreground max-w-xl text-base">
            Tieni traccia delle tue uscite, analizza le categorie e mantieni il controllo delle tue finanze personali.
          </p>
        </div>
        
        <div className="flex items-center">
          <CsvImporter />
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <KpiCard
          title="Uscite Totali"
          value={formatCurrency(totalAmount)}
          icon={<ArrowDownCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />}
          colorClass="bg-rose-100 dark:bg-rose-900/30"
          delay={0.1}
          isLoading={isLoading}
        />
        <KpiCard
          title="Numero Operazioni"
          value={transactionCount.toString()}
          icon={<Activity className="h-8 w-8 text-primary" />}
          colorClass="bg-primary/10"
          delay={0.2}
          isLoading={isLoading}
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Form takes up less width on huge screens if we want to add charts later, 
            but for now we stack them vertically to match the spec elegantly */}
        <div className="xl:col-span-12 space-y-8">
          <ExpenseForm />
          <ExpenseTable />
        </div>
      </div>
    </div>
  );
}
