// src/context/DataContext.jsx
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/transactions');
      setTransactions(data.transactions);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchTransactions();
    } else {
      setTransactions([]);
    }
  }, [token, fetchTransactions]);

  const addTransaction = useCallback(async (payload) => {
    const { data } = await api.post('/transactions', payload);
    setTransactions((prev) => [data.transaction, ...prev]);
    return data.transaction;
  }, []);

  const editTransaction = useCallback(async (id, payload) => {
    const { data } = await api.put(`/transactions/${id}`, payload);
    setTransactions((prev) => prev.map((t) => (t._id === id ? data.transaction : t)));
    return data.transaction;
  }, []);

  const removeTransaction = useCallback(async (id) => {
    await api.delete(`/transactions/${id}`);
    setTransactions((prev) => prev.filter((t) => t._id !== id));
  }, []);

  return (
    <DataContext.Provider
      value={{
        transactions,
        loading,
        error,
        refresh: fetchTransactions,
        addTransaction,
        editTransaction,
        removeTransaction,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider');
  return ctx;
};
