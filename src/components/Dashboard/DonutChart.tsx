import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Transaction, Category } from '../../types';
import { CATEGORY_COLORS } from '../../types';
import { paiseToCurrency } from '../../utils/formatCurrency';

interface DonutChartProps {
  transactions: Transaction[];
  isDark: boolean;
  onCategoryClick?: (category: Category) => void;
}

export function DonutChart({ transactions, isDark, onCategoryClick }: DonutChartProps) {
  const expenses = transactions.filter((t) => t.type === 'expense');

  const categoryTotals = expenses.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const data = Object.entries(categoryTotals)
    .map(([category, total]) => ({ name: category, value: paiseToCurrency(total) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  if (data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 flex items-center justify-center h-80">
        <p className="text-gray-400 dark:text-gray-500 text-sm">No expense data yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">Expense Breakdown</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
            onClick={(d) => onCategoryClick?.(d.name as Category)}
            style={{ cursor: 'pointer' }}
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={CATEGORY_COLORS[entry.name as Category] || '#64748b'}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
              borderRadius: '12px',
              color: isDark ? '#f9fafb' : '#111827',
            }}
            formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ color: isDark ? '#d1d5db' : '#374151', fontSize: '12px' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
