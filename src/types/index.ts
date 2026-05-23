export type TransactionType = 'income' | 'expense';
export type TransactionSource = 'manual' | 'pdf_import';
export type PaymentMethod = 'UPI' | 'Cash' | 'Net Banking' | 'Card' | 'Other';

export type Category =
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Utilities'
  | 'Entertainment'
  | 'Health'
  | 'Education'
  | 'Rent & Housing'
  | 'Investments'
  | 'Transfers'
  | 'Salary / Income'
  | 'Other';

export interface Transaction {
  id: string;
  user_id: string;
  amount: number; // in paise
  type: TransactionType;
  category: Category;
  description: string;
  date: string; // ISO date string
  payment_method: PaymentMethod;
  source: TransactionSource;
  raw_text?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: Category;
  monthly_limit: number; // in paise
  month: string; // ISO date, first of month
  created_at: string;
}

export interface ParsedTransaction {
  amount: number; // in paise
  type: TransactionType;
  category: Category;
  description: string;
  date: string;
  payment_method: PaymentMethod;
  source: TransactionSource;
  raw_text?: string;
  isDuplicate?: boolean;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
}

export interface CategoryBreakdown {
  category: Category;
  total: number;
}

export interface DailySpending {
  date: string;
  amount: number;
}

export const CATEGORIES: Category[] = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Rent & Housing',
  'Investments',
  'Transfers',
  'Salary / Income',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  'Food & Dining': '#f97316',
  'Transport': '#3b82f6',
  'Shopping': '#ec4899',
  'Utilities': '#eab308',
  'Entertainment': '#8b5cf6',
  'Health': '#ef4444',
  'Education': '#14b8a6',
  'Rent & Housing': '#92400e',
  'Investments': '#22c55e',
  'Transfers': '#6b7280',
  'Salary / Income': '#10b981',
  'Other': '#64748b',
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Net Banking',
  'Card',
  'Other',
];
