import { useState, useEffect, useMemo } from 'react';
import { Plus, Download, Search, SlidersHorizontal, Pencil, Trash2, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { PageWrapper } from '../components/Layout/PageWrapper';
import { Button } from '../components/UI/Button';
import { Input, Select } from '../components/UI/Input';
import { CategoryBadge } from '../components/UI/Badge';
import { TransactionModal } from '../components/Transactions/TransactionModal';
import { EmptyState } from '../components/UI/EmptyState';
import { TableRowSkeleton } from '../components/UI/Skeleton';
import { useAuthStore } from '../store/authStore';
import { useTransactionStore } from '../store/transactionStore';
import { formatCurrency } from '../utils/formatCurrency';
import { exportTransactionsToCSV } from '../utils/csvExport';
import type { Transaction, Category } from '../types';
import { CATEGORIES } from '../types';
import toast from 'react-hot-toast';

const PAGE_SIZE = 20;

export default function Transactions() {
  const { user } = useAuthStore();
  const { transactions, loading, fetchTransactions, addTransaction, updateTransaction, deleteTransaction } =
    useTransactionStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (user) fetchTransactions(user.id);
  }, [user]);

  const filtered = useMemo(() => {
    let list = transactions;
    if (search) list = list.filter((t) => t.description.toLowerCase().includes(search.toLowerCase()));
    if (typeFilter !== 'all') list = list.filter((t) => t.type === typeFilter);
    if (categoryFilter !== 'all') list = list.filter((t) => t.category === categoryFilter);
    if (dateFrom) list = list.filter((t) => t.date >= dateFrom);
    if (dateTo) list = list.filter((t) => t.date <= dateTo);
    list = [...list].sort((a, b) => {
      if (sortBy === 'amount') return b.amount - a.amount;
      return b.date.localeCompare(a.date);
    });
    return list;
  }, [transactions, search, typeFilter, categoryFilter, dateFrom, dateTo, sortBy]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleAdd = async (data: Omit<Transaction, 'id' | 'created_at'>) => {
    await addTransaction(data);
    toast.success('Transaction added');
  };

  const handleUpdate = async (data: Omit<Transaction, 'id' | 'created_at'>) => {
    if (!editTx) return;
    await updateTransaction(editTx.id, data);
    toast.success('Transaction updated');
    setEditTx(undefined);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTransaction(deleteId);
      toast.success('Transaction deleted');
    } catch {
      toast.error('Failed to delete');
    }
    setDeleteId(null);
  };

  return (
    <PageWrapper>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={() => {
                exportTransactionsToCSV(filtered);
                toast.success('CSV exported');
              }}
            >
              Export CSV
            </Button>
            <Button
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => { setEditTx(undefined); setModalOpen(true); }}
            >
              Add Transaction
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                leftAddon={<Search className="w-4 h-4" />}
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value as 'all' | 'income' | 'expense'); setPage(1); }}
              className="sm:w-36"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </Select>
            <Button
              variant="secondary"
              size="sm"
              icon={<SlidersHorizontal className="w-4 h-4" />}
              onClick={() => setShowFilters((f) => !f)}
            >
              Filters
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <Select
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Input
                type="date"
                placeholder="From"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              />
              <Input
                type="date"
                placeholder="To"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              />
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
              >
                <option value="date">Sort: Date</option>
                <option value="amount">Sort: Amount</option>
              </Select>
            </div>
          )}
        </div>

        {/* Transaction list */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {loading ? (
            Array(8).fill(0).map((_, i) => <TableRowSkeleton key={i} />)
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions found"
              description="Try adjusting your filters or add a new transaction."
            />
          ) : (
            <>
              {/* Header */}
              <div className="hidden md:grid grid-cols-[1fr_160px_140px_100px_110px_80px] gap-4 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <span>Description</span>
                <span>Category</span>
                <span>Payment</span>
                <span>Date</span>
                <span className="text-right">Amount</span>
                <span />
              </div>

              {paginated.map((tx) => (
                <div
                  key={tx.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_160px_140px_100px_110px_80px] gap-2 md:gap-4 px-4 py-3.5 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 md:hidden mt-0.5">
                      {format(new Date(tx.date), 'dd MMM yyyy')} · {tx.payment_method}
                    </p>
                  </div>
                  <div className="hidden md:flex items-center">
                    <CategoryBadge category={tx.category as Category} />
                  </div>
                  <div className="hidden md:flex items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{tx.payment_method}</span>
                  </div>
                  <div className="hidden md:flex items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{format(new Date(tx.date), 'dd MMM yy')}</span>
                  </div>
                  <div className="flex md:justify-end items-center">
                    <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    <button
                      onClick={() => { setEditTx(tx); setModalOpen(true); }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(tx.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700">
              <p className="text-sm text-gray-500">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTx(undefined); }}
        onSave={editTx ? handleUpdate : handleAdd}
        userId={user?.id || ''}
        initial={editTx}
      />

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Delete Transaction</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
