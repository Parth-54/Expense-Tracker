// src/components/TransactionModal.jsx
import { useState } from 'react';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../assets/colors.jsx';
import { useData } from '../context/DataContext';

const TYPE_COLORS = {
  income: { button: 'bg-teal-500 hover:bg-teal-600', ring: 'focus:ring-teal-500' },
  expense: { button: 'bg-orange-500 hover:bg-orange-600', ring: 'focus:ring-orange-500' },
};

const today = () => new Date().toISOString().slice(0, 10);

const TransactionModal = ({ defaultType = 'expense', lockType = false, onClose }) => {
  const { addTransaction } = useData();
  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(
    defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
  );
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(today());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const colors = TYPE_COLORS[type];

  const switchType = (nextType) => {
    setType(nextType);
    setCategory(nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Enter an amount greater than 0');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await addTransaction({
        type,
        amount: Number(amount),
        category,
        description,
        date,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save transaction');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Add Transaction</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!lockType && (
          <div className="flex gap-4 mb-4">
            <button
              type="button"
              onClick={() => switchType('income')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                type === 'income'
                  ? 'bg-teal-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => switchType('expense')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                type === 'expense'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              Expense
            </button>
          </div>
        )}

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${colors.ring}`}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${colors.ring}`}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional note"
              className={`w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${colors.ring}`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              max={today()}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${colors.ring}`}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full text-white py-3 rounded-lg font-medium mt-4 shadow-md hover:shadow-lg transition-all disabled:opacity-60 ${colors.button}`}
          >
            {submitting ? 'Saving...' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
