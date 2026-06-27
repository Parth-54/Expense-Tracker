// src/utils/finance.js
// Pure helper functions that turn a flat list of transactions into the
// numbers every page (Dashboard / Income / Expenses) needs to display.

export const formatCurrency = (value) => {
  const amount = Number(value) || 0;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatShortCurrency = (value) => {
  const amount = Number(value) || 0;
  return `$${amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

export const isSameMonth = (date, reference) =>
  date.getFullYear() === reference.getFullYear() && date.getMonth() === reference.getMonth();

export const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

export const previousMonth = (date) => {
  const d = new Date(date);
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return d;
};

export const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

const sum = (items) => items.reduce((acc, t) => acc + Number(t.amount || 0), 0);

// Splits transactions by the currently selected time frame.
// period: 'daily' | 'weekly' | 'monthly' | 'yearly'
export const filterByPeriod = (transactions, period, reference = new Date()) => {
  return transactions.filter((t) => {
    const d = new Date(t.date);
    if (period === 'daily') {
      return (
        d.getFullYear() === reference.getFullYear() &&
        d.getMonth() === reference.getMonth() &&
        d.getDate() === reference.getDate()
      );
    }
    if (period === 'weekly') {
      const start = new Date(reference);
      start.setDate(reference.getDate() - reference.getDay());
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      return d >= start && d < end;
    }
    if (period === 'yearly') {
      return d.getFullYear() === reference.getFullYear();
    }
    // monthly (default)
    return isSameMonth(d, reference);
  });
};

export const computeDashboardStats = (transactions, now = new Date()) => {
  const incomeAll = transactions.filter((t) => t.type === 'income');
  const expenseAll = transactions.filter((t) => t.type === 'expense');

  const totalIncome = sum(incomeAll);
  const totalExpenses = sum(expenseAll);
  const totalBalance = totalIncome - totalExpenses;

  const monthIncome = sum(incomeAll.filter((t) => isSameMonth(new Date(t.date), now)));
  const monthExpenses = sum(expenseAll.filter((t) => isSameMonth(new Date(t.date), now)));
  const monthSavings = monthIncome - monthExpenses;

  const lastMonthRef = previousMonth(now);
  const lastMonthIncome = sum(incomeAll.filter((t) => isSameMonth(new Date(t.date), lastMonthRef)));
  const lastMonthExpenses = sum(
    expenseAll.filter((t) => isSameMonth(new Date(t.date), lastMonthRef))
  );

  const pctChange = (current, previousVal) => {
    if (!previousVal) return current > 0 ? 100 : 0;
    return ((current - previousVal) / previousVal) * 100;
  };

  const incomeChangePct = pctChange(monthIncome, lastMonthIncome);
  const expenseChangePct = pctChange(monthExpenses, lastMonthExpenses);
  const savingsRate = monthIncome > 0 ? (monthSavings / monthIncome) * 100 : 0;

  // Gauge percentages are relative to this month's income, so "Income" gauge
  // is always 100% full while Spent/Savings show their share of it.
  const gaugePct = (value) => (monthIncome > 0 ? Math.min(100, Math.max(0, (value / monthIncome) * 100)) : 0);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const categoryTotals = {};
  expenseAll
    .filter((t) => isSameMonth(new Date(t.date), now))
    .forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Number(t.amount);
    });
  const spendingByCategory = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return {
    totalBalance,
    totalIncome,
    totalExpenses,
    monthIncome,
    monthExpenses,
    monthSavings,
    incomeChangePct,
    expenseChangePct,
    savingsRate,
    gauges: {
      income: { value: monthIncome, pct: monthIncome > 0 ? 100 : 0 },
      spent: { value: monthExpenses, pct: gaugePct(monthExpenses) },
      savings: { value: Math.max(monthSavings, 0), pct: gaugePct(Math.max(monthSavings, 0)) },
    },
    recentTransactions,
    spendingByCategory,
  };
};

// Builds a 1..daysInMonth array of { day, value } for bar charts, summing
// transactions of the given type that fall on each day of the current month.
export const buildDailyTrend = (transactions, type, now = new Date()) => {
  const total = daysInMonth(now);
  const days = Array.from({ length: total }, (_, i) => ({ day: i + 1, value: 0 }));

  transactions
    .filter((t) => t.type === type && isSameMonth(new Date(t.date), now))
    .forEach((t) => {
      const day = new Date(t.date).getDate();
      days[day - 1].value += Number(t.amount);
    });

  return days;
};

export const computeTypeStats = (transactions, type, now = new Date()) => {
  const items = transactions.filter((t) => t.type === type);
  const monthItems = items.filter((t) => isSameMonth(new Date(t.date), now));
  const total = sum(monthItems);
  const count = monthItems.length;
  const average = count > 0 ? total / count : 0;

  const categoryTotals = {};
  monthItems.forEach((t) => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Number(t.amount);
  });

  return {
    total,
    average,
    count,
    items: [...items].sort((a, b) => new Date(b.date) - new Date(a.date)),
    monthItems: [...monthItems].sort((a, b) => new Date(b.date) - new Date(a.date)),
    categoryTotals,
  };
};

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
