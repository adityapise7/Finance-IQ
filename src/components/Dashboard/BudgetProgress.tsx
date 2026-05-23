import { format, startOfMonth } from 'date-fns';
import { Link } from 'react-router-dom';
import type { Transaction, Budget, Category } from '../../types';
import { CATEGORY_COLORS, CATEGORIES } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';

interface BudgetProgressProps {
  transactions: Transaction[];
  budgets: Budget[];
}

function ProgressBar({ spent, limit, category }: { spent: number; limit: number; category: Category }) {
  const pct = Math.min((spent / limit) * 100, 100);
  const color = pct < 60 ? 'bg-green-500' : pct < 90 ? 'bg-amber-500' : 'bg-red-500';
  const catColor = CATEGORY_COLORS[category];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700 dark:text-gray-300">{category}</span>
        <span className="text-gray-500 dark:text-gray-400">
          {formatCurrency(spent)} / {formatCurrency(limit)}
        </span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {pct >= 90 && (
        <p className="text-xs text-red-500 font-medium">
          {pct >= 100 ? 'Over budget!' : `${(100 - pct).toFixed(0)}% remaining`}
        </p>
      )}
    </div>
  );
}

export function BudgetProgress({ transactions, budgets }: BudgetProgressProps) {
  const currentMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const monthBudgets = budgets.filter((b) => b.month === currentMonth);

  const spendingByCategory = transactions.reduce<Record<string, number>>((acc, t) => {
    if (t.type === 'expense') {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
    }
    return acc;
  }, {});

  if (monthBudgets.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Budget Progress</h3>
          <Link to="/budgets" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            Set budgets
          </Link>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
          No budgets set for this month. <Link to="/budgets" className="text-blue-600 dark:text-blue-400 underline">Set your first budget →</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Budget Progress</h3>
        <Link to="/budgets" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
          Manage
        </Link>
      </div>
      <div className="space-y-5">
        {monthBudgets.map((budget) => (
          <ProgressBar
            key={budget.id}
            category={budget.category as Category}
            spent={spendingByCategory[budget.category] || 0}
            limit={budget.monthly_limit}
          />
        ))}
      </div>
    </div>
  );
}
