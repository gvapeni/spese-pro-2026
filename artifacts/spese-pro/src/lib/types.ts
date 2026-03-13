import { z } from "zod";

export const CATEGORIES = [
  "Alimentazione",
  "Trasporti",
  "Utenze",
  "Animali",
  "Intrattenimento",
  "Abitazione",
  "Sanità",
  "Cura Personale",
  "Varie"
] as const;

export const expenseSchema = z.object({
  id: z.string().uuid().optional(), // Optional for backwards compatibility, we'll assign one if missing
  data: z.number({
    required_error: "La data è obbligatoria",
  }),
  descrizione: z.string().min(2, "Inserisci una descrizione valida"),
  categoria: z.enum(CATEGORIES, {
    required_error: "Seleziona una categoria",
  }),
  importo: z.coerce.number().min(0.01, "L'importo deve essere maggiore di 0"),
});

export type Expense = z.infer<typeof expenseSchema> & { id: string };
export type Category = typeof CATEGORIES[number];

// Helper to get category colors
export function getCategoryColors(category: string) {
  switch (category) {
    case "Alimentazione": return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800";
    case "Trasporti": return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800";
    case "Utenze": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
    case "Sanità": return "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800";
    case "Animali": return "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800";
    case "Intrattenimento": return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800";
    case "Abitazione": return "bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800";
    case "Cura Personale": return "bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-800";
    default: return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}
