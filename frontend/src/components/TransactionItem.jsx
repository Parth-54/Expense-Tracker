// src/components/TransactionItem.jsx
import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { getCategoryIcon, colorClasses, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../assets/colors.jsx';
import { formatCurrency, formatDate } from '../utils/finance';
import { useData } from '../context/DataContext';

const TransactionItem = ({ transaction }) => {
  const { editTransaction, removeTransaction } = useData();
  const [isEditing, setIsEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    amount: transaction.amount,
    category: transaction.category,
    description: transaction.description || '',
  });
  const [error, setError] = useState('');

  const isIncome = transaction.type === 'income';
  const classes = colorClasses[transaction.type];
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSave = async () => {
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Enter a valid amount');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await editTransaction(transaction._id, {
        amount: Number(form.amount),
        category: form.category,
        description: form.description,
      });
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save changes');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await removeTransaction(transaction._id);
    } finally {
      setBusy(false);
    }
  };

  if (isEditing) {
    return (
      <div className={`flex flex-col md:flex-row items-stretch justify-between gap-3 p-4 rounded-xl border border-gray-100 mb-3 last:mb-0 ${classes.bg}`}>
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <label className="text-xs text-gray-500">Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className={`w-full bg-white rounded-lg px-3 py-2 focus:outline-none focus:ring-1 border ${classes.border} ${classes.ring}`}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={`w-full bg-white rounded-lg px-3 py-2 focus:outline-none focus:ring-1 border ${classes.border} ${classes.ring}`}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={`w-full bg-white rounded-lg px-3 py-2 focus:outline-none focus:ring-1 border ${classes.border} ${classes.ring}`}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 md:mt-0">
          {error && <span className="text-xs text-red-600 mr-2">{error}</span>}
          <button
            disabled={busy}
            onClick={handleSave}
            className={`p-2 ${classes.button} rounded-lg disabled:opacity-60`}
            aria-label="Save"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            disabled={busy}
            onClick={() => setIsEditing(false)}
            className="p-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            aria-label="Cancel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-all duration-300 border border-gray-100 mb-3 last:mb-0 group">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className={`p-2 rounded-lg ${classes.iconBg}`}>{getCategoryIcon(transaction.type, transaction.category)}</span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-800 truncate">
            {transaction.description || transaction.category}
          </p>
          <p className="text-xs text-gray-500 mt-1 truncate">
            {transaction.category} • {formatDate(transaction.date)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`font-bold ${classes.text} min-w-[90px] text-right`}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </span>
        <button
          onClick={() => setIsEditing(true)}
          className={`p-2 ${classes.text} rounded-lg hover:${classes.bg} opacity-0 group-hover:opacity-100 transition-opacity`}
          aria-label="Edit transaction"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          disabled={busy}
          onClick={handleDelete}
          className="p-2 text-red-500 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-40"
          aria-label="Delete transaction"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TransactionItem;
