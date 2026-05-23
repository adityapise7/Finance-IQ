import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, ChevronDown, ChevronUp, CheckCircle, AlertTriangle } from 'lucide-react';
import { PageWrapper } from '../components/Layout/PageWrapper';
import { Button } from '../components/UI/Button';
import { Select } from '../components/UI/Input';
import { CategoryBadge } from '../components/UI/Badge';
import { useAuthStore } from '../store/authStore';
import { useTransactionStore } from '../store/transactionStore';
import { parsePDF, checkDuplicates } from '../utils/pdfParser';
import { formatCurrency } from '../utils/formatCurrency';
import type { ParsedTransaction, Category } from '../types';
import { CATEGORIES } from '../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Import() {
  const { user } = useAuthStore();
  const { transactions, bulkAddTransactions } = useTransactionStore();
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsed, setParsed] = useState<ParsedTransaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      return;
    }
    setFile(f);
    setParsed([]);
    setError(null);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const parsePDFFile = async () => {
    if (!file) return;
    setParsing(true);
    setError(null);
    try {
      const results = await parsePDF(file);
      if (results.length === 0) {
        setError('No transactions found in this PDF. The format may not be supported.');
        setParsed([]);
      } else {
        const withDuplicates = checkDuplicates(results, transactions.map((t) => ({
          amount: t.amount,
          date: t.date,
          description: t.description,
        })));
        setParsed(withDuplicates);
      }
    } catch (err) {
      setError((err as Error).message || 'Failed to parse PDF.');
    } finally {
      setParsing(false);
    }
  };

  const handleImport = async () => {
    if (!user || parsed.length === 0) return;
    setImporting(true);
    try {
      await bulkAddTransactions(parsed, user.id);
      toast.success(`${parsed.length} transactions imported successfully!`);
      setFile(null);
      setParsed([]);
    } catch {
      toast.error('Failed to import transactions.');
    } finally {
      setImporting(false);
    }
  };

  const updateParsed = (idx: number, field: keyof ParsedTransaction, value: string) => {
    setParsed((prev) => prev.map((t, i) => i === idx ? { ...t, [field]: value } : t));
  };

  const removeParsed = (idx: number) => {
    setParsed((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Import UPI Statement</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Upload a PDF from GPay, PhonePe, Paytm, or your bank's UPI statement
          </p>
        </div>

        {/* Drop zone */}
        {parsed.length === 0 && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
              dragging
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              {file ? (
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="p-1 rounded-full text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-gray-600 dark:text-gray-400">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">Click to upload</span>
                    {' '}or drag and drop
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">PDF files only</p>
                </>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {file && parsed.length === 0 && !error && (
          <div className="flex justify-center">
            <Button size="lg" loading={parsing} onClick={parsePDFFile}>
              {parsing ? 'Parsing PDF...' : 'Parse PDF'}
            </Button>
          </div>
        )}

        {/* Preview table */}
        {parsed.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Preview — {parsed.length} transactions found
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Review and edit categories before importing
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => { setParsed([]); setFile(null); }}
              >
                Clear
              </Button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="hidden md:grid grid-cols-[100px_1fr_160px_90px_80px] gap-4 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                <span>Date</span>
                <span>Description</span>
                <span>Category</span>
                <span className="text-right">Amount</span>
                <span />
              </div>

              <div className="max-h-[480px] overflow-y-auto">
                {parsed.map((tx, idx) => (
                  <div
                    key={idx}
                    className={`grid grid-cols-1 md:grid-cols-[100px_1fr_160px_90px_80px] gap-2 md:gap-4 px-4 py-3 border-b border-gray-50 dark:border-gray-700/50 ${
                      tx.isDuplicate ? 'bg-yellow-50/50 dark:bg-yellow-900/10' : ''
                    }`}
                  >
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {format(new Date(tx.date), 'dd MMM')}
                    </span>
                    <div>
                      <input
                        className="w-full text-sm bg-transparent text-gray-900 dark:text-white border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:outline-none py-0.5"
                        value={tx.description}
                        onChange={(e) => updateParsed(idx, 'description', e.target.value)}
                      />
                      {tx.isDuplicate && (
                        <span className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Possible duplicate</span>
                      )}
                    </div>
                    <select
                      className="text-xs bg-transparent text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800"
                      value={tx.category}
                      onChange={(e) => updateParsed(idx, 'category', e.target.value)}
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="text-right">
                      <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={() => removeParsed(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                loading={importing}
                icon={<CheckCircle className="w-5 h-5" />}
                onClick={handleImport}
              >
                Import {parsed.length} Transactions
              </Button>
            </div>
          </div>
        )}

        {/* Help section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <button
            onClick={() => setHelpOpen((o) => !o)}
            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <span className="font-semibold text-gray-900 dark:text-white">How to export from your UPI app</span>
            {helpOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>
          {helpOpen && (
            <div className="px-6 pb-6 grid md:grid-cols-3 gap-6">
              {[
                {
                  app: 'Google Pay (GPay)',
                  steps: [
                    'Open GPay on your phone',
                    'Tap on your profile picture',
                    'Go to Manage Google Pay account',
                    'Tap on Data & Privacy',
                    'Select Download your data',
                    'Choose Google Pay → Create export',
                    'Download the ZIP and find the PDF inside',
                  ],
                },
                {
                  app: 'PhonePe',
                  steps: [
                    'Open PhonePe app',
                    'Tap History on the home screen',
                    'Tap the filter icon (top right)',
                    'Select date range',
                    'Tap Download Statement',
                    'PDF will be emailed to your registered email',
                  ],
                },
                {
                  app: 'Bank UPI Statement',
                  steps: [
                    'Log in to your bank\'s mobile app',
                    'Navigate to Account Statements',
                    'Select UPI or Transaction History',
                    'Choose date range (max 3–6 months)',
                    'Download as PDF',
                    'Some banks email the statement directly',
                  ],
                },
              ].map(({ app, steps }) => (
                <div key={app}>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">{app}</h4>
                  <ol className="space-y-2">
                    {steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
