import { 
  ArrowDownCircle, 
  ShoppingCart,
  Sparkles,
  BarChart3,
  Upload
} from "lucide-react";
import { Link } from "wouter";

import { useExpenses } from "@/hooks/use-expenses";
import { formatCurrency } from "@/lib/types";
import { KpiCard } from "@/components/kpi-card";
import { ExpenseForm } from "@/components/expense-form";
import { ExpenseTable } from "@/components/expense-table";
import { CsvImporter } from "@/components/csv-importer";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: expenses, isLoading } = useExpenses();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const thisMonthExpenses = expenses?.filter((exp) => {
    const d = new Date(exp.data);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }) || [];

  const monthTotal = thisMonthExpenses.reduce((sum, exp) => sum + exp.importo, 0);
  const monthAlimentazione = thisMonthExpenses
    .filter((exp) => exp.categoria === "Alimentazione")
    .reduce((sum, exp) => sum + exp.importo, 0);

  const monthName = now.toLocaleString("it-IT", { month: "long" });
  const monthLabel = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8 pb-24">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 sm:p-6 rounded-3xl border border-border/50 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
          <Sparkles className="h-4 w-4" />
          <span>Dashboard Personale</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <CsvImporter />
          <Link href="/statistiche">
            <Button variant="outline" className="h-10 px-4 rounded-xl border-border/80 font-semibold gap-2 hover:bg-primary/5 hover:border-primary/40 transition-all">
              <BarChart3 className="h-4 w-4 text-primary" />
              Statistiche
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <KpiCard
          title={`Uscite ${monthLabel}`}
          value={formatCurrency(monthTotal)}
          icon={<ArrowDownCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />}
          colorClass="bg-rose-100 dark:bg-rose-900/30"
          delay={0.1}
          isLoading={isLoading}
        />
        <KpiCard
          title={`Alimentazione ${monthLabel}`}
          value={formatCurrency(monthAlimentazione)}
          icon={<ShoppingCart className="h-8 w-8 text-blue-600 dark:text-blue-400" />}
          colorClass="bg-blue-100 dark:bg-blue-900/30"
          delay={0.2}
          isLoading={isLoading}
        />
      </div>

      {/* Form + Table */}
      <div className="space-y-8">
        <ExpenseForm />
        <ExpenseTable />
      </div>
    </div>
  );
}
