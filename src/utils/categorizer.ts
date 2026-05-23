import type { Category, TransactionType } from '../types';

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  'Food & Dining': [
    'swiggy', 'zomato', 'dominos', 'domino', 'mcdonalds', 'mcdonald', 'kfc',
    'subway', 'restaurant', 'cafe', 'dhaba', 'blinkit', 'instamart', 'zepto',
    'bigbasket', 'big basket', 'dunzo', 'grofers', 'pizzahut', 'pizza hut',
    'burger king', 'haldiram', 'chaayos', 'starbucks', 'food', 'diner',
    'hotel', 'canteen', 'mess', 'tiffin'
  ],
  'Transport': [
    'uber', 'ola', 'rapido', 'metro', 'irctc', 'petrol', 'fuel', 'fastag',
    'toll', 'auto', 'cab', 'taxi', 'bus', 'train', 'flight', 'indigo',
    'spicejet', 'airindia', 'vistara', 'makemytrip', 'redbus', 'yatra',
    'ola electric', 'bounce', 'yulu', 'parking', 'transport'
  ],
  'Shopping': [
    'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho', 'mall',
    'store', 'shop', 'market', 'retail', 'tatacliq', 'snapdeal', 'paytm mall',
    'croma', 'reliance digital', 'd mart', 'dmart', 'big bazaar', 'jiomart',
    'firstcry', 'pharmeasy', 'netmeds', 'lifestyle', 'h&m', 'zara', 'decathlon'
  ],
  'Utilities': [
    'electricity', 'water', 'gas', 'broadband', 'wifi', 'jio', 'airtel',
    'vi ', 'vodafone', 'bsnl', 'recharge', 'mobile', 'dth', 'tata sky',
    'dish tv', 'sun direct', 'tata power', 'bescom', 'msedcl', 'bill',
    'utility', 'cylinder', 'lpg', 'piped gas', 'mahanagar gas'
  ],
  'Entertainment': [
    'netflix', 'hotstar', 'disney', 'spotify', 'prime', 'youtube',
    'cinema', 'pvr', 'inox', 'bookmyshow', 'zee5', 'sonyliv', 'mxplayer',
    'gaana', 'jiosaavn', 'game', 'xbox', 'playstation', 'steam', 'epic games',
    'concert', 'event', 'ticket', 'entertainment', 'clubhouse', 'voot'
  ],
  'Health': [
    'pharmacy', 'chemist', 'medplus', 'apollo', 'hospital', 'clinic',
    'doctor', 'lab', 'test', 'medical', 'health', 'medicine', 'drug',
    '1mg', 'pharmeasy', 'netmeds', 'wellness', 'gym', 'cult fit', 'fitpass',
    'diagnostic', 'pathlab', 'dental', 'optician', 'ayurveda', 'homeopathy'
  ],
  'Education': [
    'udemy', 'coursera', 'college', 'fee', 'books', 'stationery', 'school',
    'university', 'unacademy', 'byjus', 'byju', 'vedantu', 'toppr',
    'coaching', 'tuition', 'library', 'study', 'exam', 'upsc', 'jee',
    'neet', 'cat', 'gmat', 'ielts', 'toefl', 'course', 'certification'
  ],
  'Rent & Housing': [
    'rent', 'maintenance', 'society', 'pg', 'hostel', 'housing', 'flat',
    'apartment', 'landlord', 'deposit', 'broker', 'interiors', 'furniture',
    'ikea', 'urban ladder', 'pepperfry', 'nobroker', 'housing.com',
    'magicbricks', 'repairs', 'plumber', 'electrician', 'carpenter', 'maid'
  ],
  'Investments': [
    'mutual fund', 'sip', 'zerodha', 'groww', 'upstox', 'nps', 'ppf',
    'stocks', 'shares', 'demat', 'ipo', 'fd', 'fixed deposit', 'rd',
    'recurring deposit', 'insurance', 'lic', 'hdfc life', 'icici prudential',
    'paytm money', 'angel broking', 'motilal', 'smallcase', 'etf', 'gold',
    'sovereign gold', 'bond', 'invest'
  ],
  'Transfers': [
    'transfer', 'neft', 'imps', 'send money', 'sent to', 'paid to',
    'self transfer', 'wallet load', 'paytm wallet', 'phonepe wallet',
    'gpay wallet', 'amazon pay wallet', 'cash withdrawal', 'atm'
  ],
  'Salary / Income': [
    'salary', 'stipend', 'freelance', 'payment received', 'credited',
    'income', 'wage', 'payroll', 'bonus', 'incentive', 'commission',
    'dividend', 'interest', 'rental income', 'refund', 'cashback',
    'reward', 'winning', 'prize'
  ],
  'Other': [],
};

const INCOME_KEYWORDS = [
  'credit', 'received', 'money added', 'credited', 'refund', 'cashback',
  'salary', 'stipend', 'income', 'wage', 'bonus', 'dividend', 'interest',
  'reward', 'winning', 'prize', 'add money'
];

const EXPENSE_KEYWORDS = [
  'debit', 'sent', 'paid', 'transferred', 'debited', 'withdrawn', 'purchase',
  'payment to', 'send money', 'recharge', 'bill payment', 'emi'
];

export function categorizeTransaction(description: string, type?: TransactionType): Category {
  const lower = description.toLowerCase();

  if (type === 'income') {
    return 'Salary / Income';
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [Category, string[]][]) {
    if (category === 'Other' || category === 'Salary / Income') continue;
    for (const keyword of keywords) {
      if (lower.includes(keyword.toLowerCase())) {
        return category;
      }
    }
  }

  return 'Other';
}

export function detectTransactionType(text: string): TransactionType {
  const lower = text.toLowerCase();
  for (const keyword of INCOME_KEYWORDS) {
    if (lower.includes(keyword)) return 'income';
  }
  for (const keyword of EXPENSE_KEYWORDS) {
    if (lower.includes(keyword)) return 'expense';
  }
  return 'expense';
}
