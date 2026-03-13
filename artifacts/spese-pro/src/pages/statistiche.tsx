import { useMemo } from "react";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, PieChart as PieIcon, BarChart2, Calendar } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { useExpenses } from "@/hooks/use-expenses";
import { formatCurrency, CATEGORIES } from "@/lib/types";
import { Button } from "@/components/ui/button";

const CATEGORY_COLORS: Record<string, string> = {
  Alimentazione: "#3b82f6",
  Trasporti: "#f97316",
  Utenze: "#22c55e",
  Animali: "#a855f7",
  Intrattenimento: "#f59e0b",
  Abitazione: "#14b8a6",
  Sanità: "#f43f5e",
  "Cura Personale": "#ec4899",
  Varie: "#94a3b8",
};

function formatAmount(v: number) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
}

export default function Statistiche() {
  const { data: expenses = [], isLoading } = useExpenses();

  // --- Spese per categoria ---
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const exp of expenses) {
      map[exp.categoria] = (map[exp.categoria] || 0) + exp.importo;
    }
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  // --- Andamento mensile (ultimi 6 mesi) ---
  const monthlyTrend = useMemo(() => {
    const map: Record<string, number> = {};
    for (const exp of expenses) {
      const d = new Date(exp.data);
      const key = format(d, "yyyy-MM");
      map[key] = (map[key] || 0) + exp.importo;
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, value]) => {
        const [year, month] = key.split("-");
        const d = new Date(Number(year), Number(month) - 1, 1);
        const label = format(d, "MMM yy", { locale: it });
        return { label: label.charAt(0).toUpperCase() + label.slice(1), value };
      });
  }, [expenses]);

  // --- Top 5 spese ---
  const topExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => b.importo - a.importo).slice(0, 5);
  }, [expenses]);

  // --- Totale generale ---
  const grandTotal = expenses.reduce((s, e) => s + e.importo, 0);

  const now = new Date();
  const currentMonthTotal = expenses
    .filter((e) => {
      const d = new Date(e.data);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, e) => s + e.importo, 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border/60 rounded-xl shadow-xl px-4 py-3">
          <p className="text-sm font-semibold text-foreground mb-1">{label || payload[0].name}</p>
          <p className="text-base font-bold text-primary">{formatAmount(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 sm:p-6 rounded-3xl border border-border/50 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-border/70">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
            <TrendingUp className="h-4 w-4" />
            <span>Statistiche</span>
          </div>
        </div>
        <div className="flex gap-4 text-right">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Totale registrato</p>
            <p className="text-xl font-bold text-foreground">{formatCurrency(grandTotal)}</p>
          </div>
          <div className="w-px bg-border/50" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Mese corrente</p>
            <p className="text-xl font-bold text-primary">{formatCurrency(currentMonthTotal)}</p>
          </div>
        </div>
      </div>

      {isLoading || expenses.length === 0 ? (
        <div className="bg-card rounded-2xl p-16 border border-border/50 text-center">
          <BarChart2 className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Nessun dato disponibile</h3>
          <p className="text-muted-foreground">Aggiungi delle spese dalla dashboard per visualizzare le statistiche.</p>
        </div>
      ) : (
        <>
          {/* Row 1: Trend mensile + Categoria pie */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Andamento mensile */}
            <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Andamento Mensile</h2>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyTrend} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--secondary))", radius: 8 }} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Spese per categoria - Pie */}
            <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <PieIcon className="h-4 w-4 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Ripartizione per Categoria</h2>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={byCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {byCategory.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    formatter={(value) => <span style={{ fontSize: 12, color: "hsl(var(--foreground))" }}>{value}</span>}
                    iconType="circle"
                    iconSize={8}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 2: Bar per categoria + Top 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar per categoria */}
            <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BarChart2 className="h-4 w-4 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Importo per Categoria</h2>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={byCategory} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `€${(v / 1000).toFixed(1)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={90} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--secondary))" }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {byCategory.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top 5 spese */}
            <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Top 5 Spese</h2>
              </div>
              <div className="space-y-3">
                {topExpenses.map((exp, i) => (
                  <div key={exp.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <span className="text-sm font-bold text-muted-foreground w-5 text-center">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{exp.descrizione}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(exp.data), "dd MMM yyyy", { locale: it })} · {exp.categoria}
                      </p>
                    </div>
                    <span className="font-bold text-foreground tabular-nums text-sm whitespace-nowrap">
                      {formatCurrency(exp.importo)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
