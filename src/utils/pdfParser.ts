import type { ParsedTransaction, Category, PaymentMethod } from '../types';
import { categorizeTransaction, detectTransactionType } from './categorizer';
import { rupeesToPaise } from './formatCurrency';

// Date patterns
const DATE_PATTERNS = [
  /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/,       // DD/MM/YYYY or DD-MM-YYYY
  /\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/,       // YYYY-MM-DD
  /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\b/i, // 12 Jan 2025
  /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),?\s+(\d{4})\b/i, // Jan 12, 2025
];

const MONTH_MAP: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

// Amount patterns
const AMOUNT_PATTERNS = [
  /(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /([\d,]+(?:\.\d{1,2})?)\s*(?:₹|INR|Rs\.?)/i,
  /\b([\d]{1,3}(?:,[\d]{3})*(?:\.\d{1,2})?)\b/,
];

function parseDate(text: string): string | null {
  // DD/MM/YYYY or DD-MM-YYYY
  let m = text.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }

  // YYYY-MM-DD
  m = text.match(/\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  }

  // DD Mon YYYY
  m = text.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\b/i);
  if (m) {
    const month = MONTH_MAP[m[2].toLowerCase()];
    return `${m[3]}-${month}-${m[1].padStart(2, '0')}`;
  }

  // Mon DD, YYYY
  m = text.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),?\s+(\d{4})\b/i);
  if (m) {
    const month = MONTH_MAP[m[1].toLowerCase()];
    return `${m[3]}-${month}-${m[2].padStart(2, '0')}`;
  }

  return null;
}

function parseAmount(text: string): number | null {
  for (const pattern of AMOUNT_PATTERNS) {
    const m = text.match(pattern);
    if (m) {
      const numStr = m[1].replace(/,/g, '');
      const num = parseFloat(numStr);
      if (!isNaN(num) && num > 0) {
        return rupeesToPaise(num);
      }
    }
  }
  return null;
}

function splitIntoBlocks(text: string): string[] {
  // Try to split by common separators found in UPI PDFs
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  const blocks: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    const hasDate = DATE_PATTERNS.some((p) => p.test(line));
    if (hasDate && current.length > 0) {
      blocks.push(current.join(' '));
      current = [];
    }
    current.push(line);
  }
  if (current.length > 0) blocks.push(current.join(' '));

  return blocks.filter((b) => b.length > 10);
}

export async function parsePDF(file: File): Promise<ParsedTransaction[]> {
  // Dynamically import pdfjs-dist to avoid SSR issues
  const pdfjsLib = await import('pdfjs-dist');

  // Set worker source
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });

  let pdfDoc: Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']>;
  try {
    pdfDoc = await loadingTask.promise;
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string };
    if (error?.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Please remove the password and try again.');
    }
    throw new Error('Failed to read PDF. Please ensure it is a valid PDF file.');
  }

  let fullText = '';
  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    fullText += pageText + '\n';
  }

  if (fullText.trim().length < 10) {
    throw new Error(
      'This PDF appears to be scanned or image-based. Please use a text-based export from your UPI app.'
    );
  }

  return extractTransactions(fullText);
}

function extractTransactions(text: string): ParsedTransaction[] {
  const blocks = splitIntoBlocks(text);
  const transactions: ParsedTransaction[] = [];

  for (const block of blocks) {
    const date = parseDate(block);
    const amount = parseAmount(block);

    if (!date || !amount) continue;

    const typeRaw = detectTransactionType(block);
    const description = extractDescription(block);
    const category = categorizeTransaction(description, typeRaw) as Category;

    transactions.push({
      amount,
      type: typeRaw,
      category,
      description: description || 'UPI Transaction',
      date,
      payment_method: 'UPI' as PaymentMethod,
      source: 'pdf_import',
      raw_text: block.substring(0, 500),
    });
  }

  return transactions;
}

function extractDescription(block: string): string {
  // Remove dates, amounts, and common noise words
  let desc = block
    .replace(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}/g, '')
    .replace(/\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}/g, '')
    .replace(/\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}/gi, '')
    .replace(/(?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d{1,2})?/gi, '')
    .replace(/[\d,]+(?:\.\d{1,2})?\s*(?:₹|INR|Rs\.?)/gi, '')
    .replace(/\b(debit|credit|dr|cr|utr|ref|txn|transaction|id|no\.?|#)\s*:?\s*[\w\d]*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Extract UPI ID or merchant name
  const upiMatch = desc.match(/[\w.\-]+@[\w]+/);
  if (upiMatch) {
    desc = upiMatch[0];
  }

  return desc.substring(0, 100);
}

export function checkDuplicates(
  newTransactions: ParsedTransaction[],
  existingTransactions: { amount: number; date: string; description: string }[]
): ParsedTransaction[] {
  return newTransactions.map((tx) => {
    const isDuplicate = existingTransactions.some(
      (ex) =>
        ex.amount === tx.amount &&
        ex.date === tx.date &&
        ex.description.toLowerCase() === tx.description.toLowerCase()
    );
    return { ...tx, isDuplicate };
  });
}
