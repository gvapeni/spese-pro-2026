import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import { CATEGORIES } from "../lib/types";
import type { Expense, Category } from "../lib/types";

const STORAGE_KEY = "speseData";

// Normalize a stored category value to the closest valid CATEGORIES entry
function normalizeStoredCategory(raw: unknown): Category {
  if (typeof raw !== "string" || !raw.trim()) return "Varie";
  const s = raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // Exact match (case-insensitive, accent-insensitive)
  for (const cat of CATEGORIES) {
    if (s === cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")) return cat;
  }
  // Partial match
  for (const cat of CATEGORIES) {
    const c = cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (s.includes(c) || c.includes(s)) return cat;
  }
  return "Varie";
}

// Retrieve and migrate old data without IDs; also normalize categories
const getExpensesFromStorage = (): Expense[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    
    const migrated = parsed.map((item: any) => ({
      ...item,
      id: item.id || uuidv4(),
      categoria: normalizeStoredCategory(item.categoria),
    }));
    
    return migrated.sort((a: Expense, b: Expense) => b.data - a.data);
  } catch (error) {
    console.error("Failed to parse expenses from localStorage", error);
    return [];
  }
};

const saveExpensesToStorage = (expenses: Expense[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
};

export const EXPENSES_QUERY_KEY = ["expenses"];

export function useExpenses() {
  return useQuery({
    queryKey: EXPENSES_QUERY_KEY,
    queryFn: async () => {
      // Simulate slight network delay for better UX feel (optional, but makes it feel like a real app)
      await new Promise(resolve => setTimeout(resolve, 100));
      return getExpensesFromStorage();
    },
  });
}

export function useAddExpense() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (newExpense: Omit<Expense, "id">) => {
      const expenses = getExpensesFromStorage();
      const expenseWithId = { ...newExpense, id: uuidv4() };
      
      const updated = [expenseWithId, ...expenses].sort((a, b) => b.data - a.data);
      saveExpensesToStorage(updated);
      return expenseWithId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const expenses = getExpensesFromStorage();
      const updated = expenses.filter(e => e.id !== id);
      saveExpensesToStorage(updated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
    },
  });
}

export function useClearAllExpenses() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      saveExpensesToStorage([]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updated: Expense) => {
      const expenses = getExpensesFromStorage();
      const next = expenses.map(e => e.id === updated.id ? updated : e);
      next.sort((a, b) => b.data - a.data);
      saveExpensesToStorage(next);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
    },
  });
}

export function useImportExpenses() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (newExpenses: Omit<Expense, "id">[]) => {
      const expenses = getExpensesFromStorage();
      const withIds = newExpenses.map(e => ({ ...e, id: uuidv4() }));
      
      const updated = [...withIds, ...expenses].sort((a, b) => b.data - a.data);
      saveExpensesToStorage(updated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
    },
  });
}
