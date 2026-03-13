import { useState } from "react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { Trash2, FileText, ReceiptText, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useExpenses, useDeleteExpense } from "@/hooks/use-expenses";
import { formatCurrency, getCategoryColors } from "@/lib/types";
import type { Expense } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { EditExpenseDialog } from "@/components/edit-expense-dialog";

function groupByMonth(expenses: Expense[]): { label: string; key: string; items: Expense[] }[] {
  const map = new Map<string, { label: string; key: string; items: Expense[] }>();

  for (const exp of expenses) {
    const d = new Date(exp.data);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const rawLabel = format(d, "MMMM yyyy", { locale: it });
    const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);

    if (!map.has(key)) {
      map.set(key, { label, key, items: [] });
    }
    map.get(key)!.items.push(exp);
  }

  return Array.from(map.values()).sort((a, b) => b.key.localeCompare(a.key));
}

export function ExpenseTable() {
  const { data: expenses, isLoading } = useExpenses();
  const deleteExpense = useDeleteExpense();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-xl shadow-black/[0.03] border border-border/60">
        <Skeleton className="h-8 w-64 mb-6 rounded-lg" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!expenses || expenses.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-12 shadow-xl shadow-black/[0.03] border border-border/60 flex flex-col items-center justify-center text-center">
        <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <ReceiptText className="h-10 w-10 text-muted-foreground/50" />
        </div>
        <h3 className="text-xl font-display font-semibold text-foreground mb-2">Nessun movimento registrato</h3>
        <p className="text-muted-foreground max-w-md">
          Inizia ad aggiungere le tue spese utilizzando il modulo qui sopra per tenere traccia delle tue finanze.
        </p>
      </div>
    );
  }

  const groups = groupByMonth(expenses);

  return (
    <>
      <div className="bg-card rounded-2xl p-1 sm:p-6 shadow-xl shadow-black/[0.03] border border-border/60 overflow-hidden">
        <div className="flex items-center gap-3 p-5 sm:p-0 sm:mb-6 sm:pb-4 sm:border-b border-border/50">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <FileText className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-display font-semibold text-foreground">Registro Cronologico Operazioni</h2>
        </div>

        <div className="space-y-8">
          {groups.map((group) => {
            const groupTotal = group.items.reduce((s, e) => s + e.importo, 0);
            return (
              <div key={group.key}>
                {/* Month header */}
                <div className="flex items-center justify-between px-4 sm:px-0 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                      {group.label}
                    </span>
                    <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full font-medium">
                      {group.items.length} operazioni
                    </span>
                  </div>
                  <span className="text-sm font-bold text-foreground">
                    {formatCurrency(groupTotal)}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border/40">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/40 font-semibold tracking-wider">
                      <tr>
                        <th scope="col" className="px-5 py-3">Data</th>
                        <th scope="col" className="px-5 py-3">Descrizione</th>
                        <th scope="col" className="px-5 py-3">Categoria</th>
                        <th scope="col" className="px-5 py-3 text-right">Importo</th>
                        <th scope="col" className="px-5 py-3 text-center">Azioni</th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence initial={false}>
                        {group.items.map((expense) => (
                          <motion.tr
                            key={expense.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.18 }}
                            className="bg-card border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors group"
                          >
                            <td className="px-5 py-4 whitespace-nowrap text-muted-foreground font-medium">
                              {format(new Date(expense.data), "dd MMM", { locale: it })}
                            </td>
                            <td className="px-5 py-4 font-medium text-foreground">
                              {expense.descrizione}
                            </td>
                            <td className="px-5 py-4">
                              <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getCategoryColors(expense.categoria)}`}>
                                {expense.categoria}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right font-bold text-foreground text-base tabular-nums">
                              {formatCurrency(expense.importo)}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-center gap-1">
                                {/* Edit button */}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setEditingExpense(expense)}
                                  className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>

                                {/* Delete button */}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-2xl">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Eliminare spesa?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Sei sicuro di voler eliminare "{expense.descrizione}" di {formatCurrency(expense.importo)}?
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="rounded-xl">Annulla</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteExpense.mutate(expense.id)}
                                        className="bg-destructive hover:bg-destructive/90 text-white rounded-xl"
                                      >
                                        Elimina
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit dialog — rendered outside the table to avoid z-index issues */}
      {editingExpense && (
        <EditExpenseDialog
          expense={editingExpense}
          open={!!editingExpense}
          onOpenChange={(open) => { if (!open) setEditingExpense(null); }}
        />
      )}
    </>
  );
}
