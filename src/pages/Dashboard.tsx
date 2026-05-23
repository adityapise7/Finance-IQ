import { useEffect } from 'react';
import { ArrowUpCircle, ArrowDownCircle, Wallet, TrendingUp, Receipt } from 'lucide-react';
import { PageWrapper } from '../components/Layout/PageWrapper';
import { StatCard } from '../components/Dashboard/StatCard';
import { TrendChart } from '../components/Dashboard/TrendChart';
import { DonutChart } from '../components/Dashboard/DonutChart';
import { DailyChart } from '../components/Dashboard/DailyChart';
import { BudgetProgress } from '../components/Dashboard/BudgetProgress';
import { EmptyState } from '../components/UI/EmptyState';
import { CardSkeleton } from '../components/UI/Skeleton';
import { useAuthStore } from '../store/authStore';
import { useTransactionStore } from '../store/transactionStore';
import { useBudgetStore } from '../store/budgetStore';
import { useTheme } from '../hooks/useTheme';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { transactions, loading, fetchTransactions } = useTransactionStore();
  const { budgets, fetchBudgets } = useBudgetStore();
  const { isDark } = useTheme();

  useEffect(() => {
    if (user) {
      fetchTransactions(user.id);
      fetchBudgets(user.id);
    }
  }, [user]);

  const now = new Date();
  const start = format(startOfMonth(now), 'yyyy-MM-dd');
  const end = format(endOfMonth(now), 'yyyy-MM-dd');
  const monthTxns = transactions.filter((t) => t.date >= start && t.date <= end);

  const income = monthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const net = income - expenses;
  const savingsRate = income > 0 ? ((net / income) * 100).toFixed(1) : '0.0';

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{format(now, 'MMMM yyyy')}</p>
        </div>

        {/* Stat cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Income"
              value={income}
              icon={ArrowUpCircle}
              color="green"
              subtitle="This month"
            />
            <StatCard
              title="Total Expenses"
              value={expenses}
              icon={ArrowDownCircle}
              color="red"
              subtitle="This month"
            />
            <StatCard
              title="Net Balance"
              value={net}
              icon={Wallet}
              color={net >= 0 ? 'blue' : 'red'}
              subtitle="Income − Expenses"
            />
            <StatCard
              title="Savings Rate"
              value={`${savingsRate}%`}
              isCurrency={false}
              icon={TrendingUp}
              color="teal"
              subtitle="Of income saved"
            />
          </div>
        )}

        {transactions.length === 0 && !loading ? (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Import your UPI statement or add transactions manually to see your financial insights."
            action={
              <div className="flex gap-3">
                <Link
                  to="/import"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Import PDF
                </Link>
                <Link
                  to="/transactions"
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  Add Manually
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TrendChart transactions={transactions} isDark={isDark} />
              <DonutChart transactions={monthTxns} isDark={isDark} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DailyChart transactions={monthTxns} isDark={isDark} />
              <BudgetProgress transactions={monthTxns} budgets={budgets} />
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
}
