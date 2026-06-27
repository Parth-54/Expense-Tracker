// src/pages/Expenses.jsx
import { useMemo, useState } from 'react';
import {
  Plus,
  DollarSign,
  BarChart2,
  TrendingUp,
  Download,
  ChevronDown,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useData } from '../context/DataContext';
import TransactionItem from '../components/TransactionItem';
import EmptyState from '../components/EmptyState';
import TransactionModal from '../components/TransactionModal';
import StatCard from '../components/StatCard';
import { computeTypeStats, buildDailyTrend, formatCurrency } from '../utils/finance';
import { EXPENSE_CATEGORIES } from '../assets/colors.jsx';

const PERIODS = ['Daily', 'Weekly', 'Monthly', 'Yearly'];

const Expenses = () => {
  const { transactions } = useData();
  const [period, setPeriod] = useState('Monthly');
  const [showModal, setShowModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const stats = useMemo(() => computeTypeStats(transactions, 'expense'), [transactions]);
  const trend = useMemo(() => buildDailyTrend(transactions, 'expense'), [transactions]);

  const visibleItems = useMemo(() => {
    const list = categoryFilter === 'All' ? stats.items : stats.items.filter((t) => t.category === categoryFilter);
    return list.slice(0, 25);
  }, [stats.items, categoryFilter]);

  const exportCsv = () => {
    const rows = [['Date', 'Category', 'Description', 'Amount']];
    stats.items.forEach((t) =>
      rows.push([new Date(t.date).toISOString().slice(0, 10), t.category, t.description || '', t.amount])
    );
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expense-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-white rounded-xl p-4 mb-2 shadow">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4 mb-4 md:mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Expenses</h1>
            <p className="text-gray-600 mt-1">Track and manage your expenses</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-3 rounded-xl transition-all shadow-md hover:shadow-lg font-medium"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>

        <div className="flex justify-center sm:justify-end">
          <div className="flex gap-0 bg-white p-1 rounded-xl border border-gray-200">
            {PERIODS.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-2.5 py-2 text-sm rounded-lg transition-all ${
                  period === p ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatCard
          title="Total Expenses"
          value={formatCurrency(stats.total)}
          icon={<DollarSign className="w-5 h-5 text-orange-600" />}
          iconBgClass="bg-orange-100"
          footer="This Month"
        />
        <StatCard
          title="Average Expense"
          value={formatCurrency(stats.average)}
          icon={<BarChart2 className="w-5 h-5 text-amber-600" />}
          iconBgClass="bg-amber-100"
          footer={`${stats.count} transactions`}
        />
        <StatCard
          title="Transactions"
          value={stats.count}
          icon={<TrendingUp className="w-5 h-5 text-yellow-600" />}
          iconBgClass="bg-yellow-100"
          footer="All records"
        />
      </div>

      <div className="hidden md:block bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
            <BarChart2 className="w-5 h-5 text-orange-600" /> Daily Expense Trends{' '}
            <span className="text-sm font-normal text-gray-400">(This Month)</span>
          </h2>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg transition-all text-sm hover:shadow-md"
          >
            <Download className="w-4 h-4" /> Export Data
          </button>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value) => [formatCurrency(value), 'Expense']}
                labelFormatter={(label) => `Day ${label}`}
                contentStyle={{
                  backgroundColor: 'rgba(255,255,255,0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.75rem',
                }}
              />
              <Bar dataKey="value" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4 mb-4 md:mb-5">
          <h2 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2 md:gap-3">
            <DollarSign className="w-5 h-5 text-orange-600" /> Expense Transactions{' '}
            <span className="text-sm font-normal text-gray-400">({stats.items.length} total)</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 w-full sm:w-auto">
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent w-full"
              >
                <option value="All">All Transactions</option>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
            <button
              onClick={exportCsv}
              className="flex items-center justify-center gap-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg transition-all text-sm hover:shadow-md w-full sm:w-auto"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            icon={<DollarSign className="w-8 h-8 text-orange-500" />}
            iconBgClass="bg-orange-50"
            text="No expense transactions found"
            subtext="You haven't recorded any expenses yet"
          />
        ) : (
          <div className="space-y-3">
            {visibleItems.map((t) => (
              <TransactionItem key={t._id} transaction={t} />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TransactionModal defaultType="expense" lockType onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

export default Expenses;
