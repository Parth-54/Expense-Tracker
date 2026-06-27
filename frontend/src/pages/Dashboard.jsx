// src/pages/Dashboard.jsx
import { useMemo, useState } from 'react';
import {
  DollarSign,
  ArrowUp,
  ArrowDown,
  PiggyBank,
  Plus,
  TrendingUp,
  Filter,
  Clock,
  RefreshCw,
  PieChart as PieChartIcon,
  Wallet,
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import GaugeCard from '../components/GaugeCard';
import EmptyState from '../components/EmptyState';
import TransactionModal from '../components/TransactionModal';
import { getCategoryIcon, GAUGE_COLORS, COLORS } from '../assets/colors.jsx';
import { computeDashboardStats, formatCurrency, formatDate } from '../utils/finance';

const PERIODS = ['Daily', 'Weekly', 'Monthly'];

const Dashboard = () => {
  const { user } = useAuth();
  const { transactions, loading, refresh } = useData();
  const [period, setPeriod] = useState('Monthly');
  const [showModal, setShowModal] = useState(false);

  const stats = useMemo(() => computeDashboardStats(transactions), [transactions]);

  const recentIncome = useMemo(
    () => transactions.filter((t) => t.type === 'income').slice(0, 4),
    [transactions]
  );
  const recentExpenses = useMemo(
    () => transactions.filter((t) => t.type === 'expense').slice(0, 4),
    [transactions]
  );

  const pieData = stats.spendingByCategory.length
    ? stats.spendingByCategory
    : [{ name: 'No expenses yet', value: 1 }];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name?.split(' ')[0]}</p>
        </div>
      </div>

      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="Total Balance"
          value={formatCurrency(stats.totalBalance)}
          icon={<DollarSign className="w-5 h-5 text-teal-600" />}
          iconBgClass="bg-teal-100"
          footer={`Lifetime total`}
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(stats.monthIncome)}
          icon={<ArrowUp className="w-5 h-5 text-green-600" />}
          iconBgClass="bg-green-100"
          footer={`${stats.incomeChangePct >= 0 ? '+' : ''}${stats.incomeChangePct.toFixed(1)}% from last month`}
          footerClass={stats.incomeChangePct >= 0 ? 'text-green-600' : 'text-red-500'}
        />
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(stats.monthExpenses)}
          icon={<ArrowDown className="w-5 h-5 text-orange-600" />}
          iconBgClass="bg-orange-100"
          footer={`${stats.expenseChangePct >= 0 ? '+' : ''}${stats.expenseChangePct.toFixed(1)}% from last month`}
          footerClass={stats.expenseChangePct > 0 ? 'text-orange-600' : 'text-green-600'}
        />
        <StatCard
          title="Savings Rate"
          value={`${stats.savingsRate.toFixed(0)}%`}
          icon={<PiggyBank className="w-5 h-5 text-blue-600" />}
          iconBgClass="bg-blue-100"
          footer={stats.savingsRate >= 20 ? 'On track' : 'Needs improvement'}
          footerClass={stats.savingsRate >= 20 ? 'text-green-600' : 'text-gray-500'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-teal-500" /> Financial Overview{' '}
                <span className="text-sm font-normal text-gray-400">(This Month)</span>
              </h2>
              <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800">
                <Filter className="w-4 h-4" /> Filters
              </button>
            </div>

            <div className="bg-gradient-to-r from-teal-500/10 to-cyan-500/10 rounded-2xl p-6 border border-white/30">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-700 bg-clip-text text-transparent">
                    Finance Dashboard
                  </h3>
                  <p className="text-gray-600 mt-2">Track your income and expenses</p>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-5 py-3 rounded-xl transition-all shadow hover:shadow-md font-medium flex-shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Transaction
                </button>
              </div>
              <div className="flex justify-end mt-4">
                <div className="flex gap-0 bg-white p-1 rounded-xl border border-gray-200">
                  {PERIODS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={`px-2.5 py-2 text-sm rounded-lg transition-all ${
                        period === p ? 'bg-teal-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
              <StatCard
                title="Total Balance"
                value={formatCurrency(stats.totalBalance)}
                icon={<Wallet className="w-5 h-5 text-teal-600" />}
                iconBgClass="bg-teal-100"
              />
              <StatCard
                title="This Month Expenses"
                value={formatCurrency(stats.monthExpenses)}
                icon={<ArrowDown className="w-5 h-5 text-orange-600" />}
                iconBgClass="bg-orange-100"
              />
              <StatCard
                title="This Month Savings"
                value={formatCurrency(Math.max(stats.monthSavings, 0))}
                icon={<PiggyBank className="w-5 h-5 text-cyan-600" />}
                iconBgClass="bg-cyan-100"
              />
            </div>
          </div>

          {/* Gauges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <GaugeCard
              label="Income"
              value={stats.gauges.income.value}
              pct={stats.gauges.income.pct}
              colorStart={GAUGE_COLORS.Income.gradientStart}
              colorEnd={GAUGE_COLORS.Income.gradientEnd}
              textClass={GAUGE_COLORS.Income.text}
            />
            <GaugeCard
              label="Spent"
              value={stats.gauges.spent.value}
              pct={stats.gauges.spent.pct}
              colorStart={GAUGE_COLORS.Spent.gradientStart}
              colorEnd={GAUGE_COLORS.Spent.gradientEnd}
              textClass={GAUGE_COLORS.Spent.text}
            />
            <GaugeCard
              label="Savings"
              value={stats.gauges.savings.value}
              pct={stats.gauges.savings.pct}
              colorStart={GAUGE_COLORS.Savings.gradientStart}
              colorEnd={GAUGE_COLORS.Savings.gradientEnd}
              textClass={GAUGE_COLORS.Savings.text}
            />
          </div>

          {/* Expense distribution pie chart */}
          <div className="hidden md:block bg-white rounded-xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
            <h3 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-3">
              <PieChartIcon className="w-6 h-6 text-cyan-500" /> Expense Distribution{' '}
              <span className="text-sm font-normal text-gray-400">(This Month)</span>
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  {stats.spendingByCategory.length > 0 && (
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  )}
                  <Legend wrapperStyle={{ paddingTop: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent income / expenses */}
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <ArrowUp className="w-5 h-5 text-green-600" /> Recent Income{' '}
                  <span className="text-sm text-gray-500 font-normal">(This Month)</span>
                </h3>
                <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {recentIncome.length} records
                </span>
              </div>
              {recentIncome.length === 0 ? (
                <EmptyState
                  icon={<DollarSign className="w-8 h-8 text-green-500" />}
                  iconBgClass="bg-green-50"
                  text="No income transactions"
                />
              ) : (
                <div className="space-y-3">
                  {recentIncome.map((t) => (
                    <div
                      key={t._id}
                      className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="p-2 bg-green-100 rounded-lg">
                          {getCategoryIcon('income', t.category)}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">{t.description || t.category}</p>
                          <p className="text-sm text-gray-500">{t.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">+{formatCurrency(t.amount)}</p>
                        <p className="text-sm text-gray-500">{formatDate(t.date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <ArrowDown className="w-5 h-5 text-orange-600" /> Recent Expenses{' '}
                  <span className="text-sm text-gray-500 font-normal">(This Month)</span>
                </h3>
                <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                  {recentExpenses.length} records
                </span>
              </div>
              {recentExpenses.length === 0 ? (
                <EmptyState
                  icon={<DollarSign className="w-8 h-8 text-orange-500" />}
                  iconBgClass="bg-orange-50"
                  text="No expense transactions"
                />
              ) : (
                <div className="space-y-3">
                  {recentExpenses.map((t) => (
                    <div
                      key={t._id}
                      className="flex items-center justify-between p-3 bg-orange-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="p-2 bg-orange-100 rounded-lg">
                          {getCategoryIcon('expense', t.category)}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">{t.description || t.category}</p>
                          <p className="text-sm text-gray-500">{t.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-orange-600">-{formatCurrency(t.amount)}</p>
                        <p className="text-sm text-gray-500">{formatDate(t.date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                <Clock className="w-6 h-6 text-purple-500" /> Recent Transactions
              </h3>
              <button
                onClick={refresh}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Refresh"
              >
                <RefreshCw className={`w-5 h-5 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {stats.recentTransactions.length === 0 ? (
              <EmptyState
                icon={<Clock className="w-8 h-8 text-purple-500" />}
                iconBgClass="bg-purple-100"
                text="No recent transactions"
              />
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto thin-scrollbar pr-1">
                {stats.recentTransactions.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-all border border-gray-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`p-2 rounded-lg ${
                          t.type === 'income' ? 'bg-teal-100 text-teal-600' : 'bg-orange-100 text-orange-600'
                        }`}
                      >
                        {getCategoryIcon(t.type, t.category)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 truncate max-w-[120px]">
                          {t.description || t.category}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{formatDate(t.date)}</p>
                      </div>
                    </div>
                    <span className={`font-semibold ${t.type === 'income' ? 'text-teal-600' : 'text-orange-600'}`}>
                      {t.type === 'income' ? '+' : '-'}
                      {formatCurrency(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <PieChartIcon className="w-6 h-6 text-cyan-500" /> Spending by Category
            </h3>
            {stats.spendingByCategory.length === 0 ? (
              <p className="text-sm text-gray-500">No expenses recorded this month yet.</p>
            ) : (
              <div className="space-y-4">
                {stats.spendingByCategory.map((c) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="bg-gray-100 p-2 rounded-lg">
                        {getCategoryIcon('expense', c.name)}
                      </span>
                      <span className="font-medium text-gray-700">{c.name}</span>
                    </div>
                    <span className="font-semibold text-gray-800">{formatCurrency(c.value)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-4">
                <p className="text-sm text-gray-600">Total Income</p>
                <p className="text-sm font-bold text-gray-800">{formatCurrency(stats.totalIncome)}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4">
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-sm font-bold text-gray-800">{formatCurrency(stats.totalExpenses)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && <TransactionModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default Dashboard;
