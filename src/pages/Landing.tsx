import { Link } from 'react-router-dom';
import { BarChart3, Upload, Target, Shield, TrendingUp, Smartphone, ArrowRight, ChevronRight } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { Sun, Moon } from 'lucide-react';

const FEATURES = [
  {
    icon: Upload,
    title: 'UPI PDF Import',
    description: 'Auto-import transactions from GPay, PhonePe, Paytm, and bank statements with smart categorization.',
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30',
  },
  {
    icon: BarChart3,
    title: 'Rich Dashboards',
    description: 'Monthly trends, category breakdowns, daily spending charts — all in real-time.',
    color: 'text-green-600 bg-green-50 dark:bg-green-900/30',
  },
  {
    icon: Target,
    title: 'Budget Goals',
    description: 'Set monthly spending limits per category with color-coded progress alerts.',
    color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/30',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your data stays yours. PDF parsing happens in your browser — nothing is shared.',
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/30',
  },
  {
    icon: TrendingUp,
    title: 'Savings Tracking',
    description: 'See your savings rate, net balance, and income vs. expense trends at a glance.',
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30',
  },
  {
    icon: Smartphone,
    title: 'India-First Design',
    description: '₹ currency with Indian number formatting, UPI payment methods, and local categories.',
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-900/30',
  },
];

export default function Landing() {
  const { isDark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-gray-900 dark:text-white">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            FinanceIQ
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              Sign in
            </Link>
            <Link to="/signup" className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          India's smartest personal finance tracker
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
          Take control of your<br />
          <span className="text-blue-600 dark:text-blue-400">finances with FinanceIQ</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Import your UPI statement PDF and instantly see where your money goes.
          Smart categorization, budget tracking, and beautiful charts — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all hover:shadow-lg hover:shadow-blue-200 dark:hover:shadow-blue-900/30 text-lg"
          >
            Start for free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-lg"
          >
            Sign in
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 dark:bg-gray-900 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Everything you need to manage money better
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              Built specifically for Indian users with UPI-native features and ₹ currency support.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description, color }) => (
              <div
                key={title}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to understand your spending?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Join thousands of Indians who track their UPI spending with FinanceIQ.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all text-lg"
          >
            Get started — it's free
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
        © 2026 FinanceIQ · Made for India
      </footer>
    </div>
  );
}
