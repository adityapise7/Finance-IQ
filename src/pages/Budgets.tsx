import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Target } from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { PageWrapper } from '../components/Layout/PageWrapper';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { Modal } from '../components/UI/Modal';
import { EmptyState } from '../components/UI/EmptyState';
import { useAuthStore } from '../store/authStore';
import { useTransactionStore } from '../store/transactionStore';
import { useBudgetStore } from '../store/budgetStore';
import { formatCurrency, rupeesToPaise, paiseToCurrency } from '../utils/formatCurrency';
import type { Category } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../types';
import toast from 'react-hot-toast';

interface BudgetFormData {
  category: Category;
  limit: string;
}

function ProgressBar({ spent, limit, category }: { spent: number; limit: number; category: string }) {
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const color = pct < 60 ? 'bg-green-500' : pct < 90 ? 'bg-amber-500' : 'bg-red-500';
  const textColor = pct < 60 ? 'text-green-600 dark:text-green-400' : pct < 90 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(spent)} spent</span>
        <span className={`font-semibold ${textColor}`}>{pct.toFixed(0)}%</span>
      </div>
      <div className="h-3 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
        <span>₹0</span>
        <span>{formatCurrency(limit)} limit</span>
      </div>
    </div>
  );
}

export default function Budgets() {
  const { user } = useAuthStore();
  const { transactions, fetchTransactions } = useTransactionStore();
  const { budgets, loading, fetchBudgets, upsertBudget, deleteBudget } = useBudgetStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<BudgetFormData>({ category: 'Food & Dining', limit: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchBudgets(user.id);
      fetchTransactions(user.id);
    }
  }, [user]);

  const currentMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const start = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const end = format(endOfMonth(new Date()), 'yyyy-MM-dd');

  const monthBudgets = budgets.filter((b) => b.month === currentMonth);

  const spendingByCategory = transactions
    .filter((t) => t.type === 'expense' && t.date >= start && t.date <= end)
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const openModal = (category?: Category, existingLimit?: number) => {
    setEditCategory(category || null);
    setForm({
      category: category || 'Food & Dining',
      limit: existingLimit ? String(paiseToCurrency(existingLimit)) : '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const limitNum = Number(form.limit);
    if (!form.limit || isNaN(limitNum) || limitNum <= 0) {
      toast.error('Enter a valid budget amount');
      return;
    }
    setSaving(true);
    try {
      await upsertBudget(user!.id, form.category, rupeesToPaise(limitNum));
      toast.success('Budget saved');
      setModalOpen(false);
    } catch {
      toast.error('Failed to save budget');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBudget(id);
      toast.success('Budget removed');
    } catch {
      toast.error('Failed to delete budget');
    }
  };

  const categoriesWithoutBudget = CATEGORIES.filter(
    (c) => !monthBudgets.some((b) => b.category === c)
  );

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budgets</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {format(new Date(), 'MMMM yyyy')} · {monthBudgets.length} budgets set
            </p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>
            Set Budget
          </Button>
        </div>

        {monthBudgets.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No budgets set"
            description="Set monthly spending limits for each category to track your expenses against goals."
            action={
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>
                Set Your First Budget
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {monthBudgets.map((budget) => {
              const catColor = CATEGORY_COLORS[budget.category as Category] || '#64748b';
              const spent = spendingByCategory[budget.category] || 0;
              return (
                <div
                  key={budget.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: catColor }}
                      />
                      <h3 className="font-semibold text-gray-900 dark:text-white">{budget.category}</h3>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openModal(budget.category as Category, budget.monthly_limit)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(budget.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <ProgressBar
                    spent={spent}
                    limit={budget.monthly_limit}
                    category={budget.category}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Categories without budgets */}
        {categoriesWithoutBudget.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Categories Without Budgets</h3>
            <div className="flex flex-wrap gap-2">
              {categoriesWithoutBudget.map((cat) => {
                const catColor = CATEGORY_COLORS[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => openModal(cat)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all hover:shadow-sm"
                    style={{
                      backgroundColor: `${catColor}10`,
                      color: catColor,
                      borderColor: `${catColor}30`,
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Set Budget">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Category</label>
            <select
              className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input
            label="Monthly Limit (₹)"
            type="number"
            min="1"
            placeholder="Enter amount"
            value={form.limit}
            onChange={(e) => setForm((f) => ({ ...f, limit: e.target.value }))}
            leftAddon={<span className="text-sm font-semibold">₹</span>}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleSave}>Save Budget</Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
