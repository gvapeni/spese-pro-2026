import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import type { Expense } from "../lib/types";

const STORAGE_KEY = "speseData";

// Retrieve and migrate old data without IDs
const getExpensesFromStorage = (): Expense[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    
    // Ensure all items have an ID and are sorted by date descending
    const migrated = parsed.map((item: any) => ({
      ...item,
      id: item.id || uuidv4(),
    }));
    
    return migrated.sort((a, b) => b.data - a.data);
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
