import { Video as LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

interface StatCardProps {
  title: string;
  value: number | string;
  isCurrency?: boolean;
  icon: LucideIcon;
  color: 'green' | 'red' | 'blue' | 'teal';
  trend?: number;
  subtitle?: string;
}

const colorMap = {
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    icon: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-800/50',
    value: 'text-green-700 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    icon: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-800/50',
    value: 'text-red-700 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    icon: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800/50',
    value: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
  },
  teal: {
    bg: 'bg-teal-50 dark:bg-teal-900/20',
    icon: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-800/50',
    value: 'text-teal-700 dark:text-teal-400',
    border: 'border-teal-200 dark:border-teal-800',
  },
};

export function StatCard({ title, value, isCurrency = true, icon: Icon, color, trend, subtitle }: StatCardProps) {
  const c = colorMap[color];
  const displayValue = isCurrency && typeof value === 'number' ? formatCurrency(value) : value;

  return (
    <div className={`${c.bg} ${c.border} border rounded-2xl p-6 transition-all hover:shadow-md`}>
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <div className={`p-2 rounded-xl ${c.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className={`text-2xl font-bold ${c.value} mb-1`}>{displayValue}</p>
      {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>}
      {trend !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          {trend >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          {Math.abs(trend).toFixed(1)}% vs last month
        </div>
      )}
    </div>
  );
}
