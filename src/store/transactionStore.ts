import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Transaction, ParsedTransaction } from '../types';
import { startOfMonth, endOfMonth, format } from 'date-fns';

interface TransactionState {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  fetchTransactions: (userId: string) => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at'>) => Promise<void>;
  bulkAddTransactions: (txns: ParsedTransaction[], userId: string) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  getMonthlyTotals: (year: number, month: number) => { income: number; expenses: number };
  getCurrentMonthTransactions: () => Transaction[];
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  loading: false,
  error: null,

  fetchTransactions: async (userId) => {
    set({ loading: true, error: null });
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
    } else {
      set({ loading: false, transactions: (data as Transaction[]) || [] });
    }
  },

  addTransaction: async (tx) => {
    const { data, error } = await supabase
      .from('transactions')
      .insert(tx)
      .select()
      .single();

    if (error) throw new Error(error.message);

    set((state) => ({
      transactions: [data as Transaction, ...state.transactions],
    }));
  },

  bulkAddTransactions: async (txns, userId) => {
    const rows = txns.map((t) => ({
      user_id: userId,
      amount: t.amount,
      type: t.type,
      category: t.category,
      description: t.description,
      date: t.date,
      payment_method: t.payment_method,
      source: t.source,
      raw_text: t.raw_text,
    }));

    const { data, error } = await supabase
      .from('transactions')
      .insert(rows)
      .select();

    if (error) throw new Error(error.message);

    set((state) => ({
      transactions: [...(data as Transaction[]), ...state.transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    }));
  },

  updateTransaction: async (id, updates) => {
    const { data, error } = await supabase
      .from('transactions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === id ? (data as Transaction) : t)),
    }));
  },

  deleteTransaction: async (id) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) throw new Error(error.message);
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
  },

  getMonthlyTotals: (year, month) => {
    const { transactions } = get();
    const start = startOfMonth(new Date(year, month - 1));
    const end = endOfMonth(start);
    const startStr = format(start, 'yyyy-MM-dd');
    const endStr = format(end, 'yyyy-MM-dd');

    const filtered = transactions.filter((t) => t.date >= startStr && t.date <= endStr);
    const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expenses };
  },

  getCurrentMonthTransactions: () => {
    const { transactions } = get();
    const now = new Date();
    const start = format(startOfMonth(now), 'yyyy-MM-dd');
    const end = format(endOfMonth(now), 'yyyy-MM-dd');
    return transactions.filter((t) => t.date >= start && t.date <= end);
  },
}));
