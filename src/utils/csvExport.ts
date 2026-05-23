import type { Transaction } from '../types';
import { formatCurrency } from './formatCurrency';
import { format } from 'date-fns';

export function exportTransactionsToCSV(transactions: Transaction[]): void {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount (₹)', 'Payment Method', 'Source'];

  const rows = transactions.map((t) => [
    format(new Date(t.date), 'dd/MM/yyyy'),
    `"${t.description.replace(/"/g, '""')}"`,
    t.category,
    t.type,
    formatCurrency(t.amount),
    t.payment_method,
    t.source,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `financeiq_transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
