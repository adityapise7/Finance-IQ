import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Budget, Category } from '../types';
import { format, startOfMonth } from 'date-fns';

interface BudgetState {
  budgets: Budget[];
  loading: boolean;
  fetchBudgets: (userId: string) => Promise<void>;
  upsertBudget: (userId: string, category: Category, monthlyLimit: number, month?: string) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getCurrentMonthBudget: (category: Category) => Budget | undefined;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budgets: [],
  loading: false,

  fetchBudgets: async (userId) => {
    set({ loading: true });
    const { data, error } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error) {
      set({ loading: false, budgets: (data as Budget[]) || [] });
    } else {
      set({ loading: false });
    }
  },

  upsertBudget: async (userId, category, monthlyLimit, month) => {
    const monthStr = month || format(startOfMonth(new Date()), 'yyyy-MM-dd');
    const { data, error } = await supabase
      .from('budgets')
      .upsert(
        { user_id: userId, category, monthly_limit: monthlyLimit, month: monthStr },
        { onConflict: 'user_id,category,month' }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);

    set((state) => {
      const existing = state.budgets.findIndex(
        (b) => b.category === category && b.month === monthStr
      );
      if (existing >= 0) {
        const updated = [...state.budgets];
        updated[existing] = data as Budget;
        return { budgets: updated };
      }
      return { budgets: [data as Budget, ...state.budgets] };
    });
  },

  deleteBudget: async (id) => {
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (error) throw new Error(error.message);
    set((state) => ({ budgets: state.budgets.filter((b) => b.id !== id) }));
  },

  getCurrentMonthBudget: (category) => {
    const { budgets } = get();
    const currentMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    return budgets.find((b) => b.category === category && b.month === currentMonth);
  },
}));
