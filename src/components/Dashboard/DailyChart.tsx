import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import type { Transaction } from '../../types';
import { paiseToCurrency } from '../../utils/formatCurrency';

interface DailyChartProps {
  transactions: Transaction[];
  isDark: boolean;
}

export function DailyChart({ transactions, isDark }: DailyChartProps) {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);

  const days = eachDayOfInterval({ start, end });
  const expenses = transactions.filter((t) => t.type === 'expense');

  const data = days.map((day) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const total = expenses
      .filter((t) => t.date === dayStr)
      .reduce((s, t) => s + t.amount, 0);
    return { day: format(day, 'd'), amount: paiseToCurrency(total) };
  });

  const gridColor = isDark ? '#374151' : '#e5e7eb';
  const textColor = isDark ? '#9ca3af' : '#6b7280';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">
        Daily Spending — {format(now, 'MMMM yyyy')}
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="day" tick={{ fill: textColor, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fill: textColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
              borderRadius: '12px',
              color: isDark ? '#f9fafb' : '#111827',
            }}
            formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Spent']}
            labelFormatter={(l) => `Day ${l}`}
          />
          <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
