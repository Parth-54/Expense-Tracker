// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('et_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('et_token'));
  const [authLoading, setAuthLoading] = useState(true);

  // Validate the stored token on first load so a stale/expired token
  // doesn't silently leave the app in a half-logged-in state.
  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/profile');
        setUser(data.user);
        localStorage.setItem('et_user', JSON.stringify(data.user));
      } catch {
        setUser(null);
        setToken(null);
        localStorage.removeItem('et_token');
        localStorage.removeItem('et_user');
      } finally {
        setAuthLoading(false);
      }
    };
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSession = (nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem('et_user', JSON.stringify(nextUser));
    localStorage.setItem('et_token', nextToken);
  };

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistSession(data.user, data.token);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    persistSession(data.user, data.token);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('et_token');
    localStorage.removeItem('et_user');
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    localStorage.setItem('et_user', JSON.stringify(nextUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, authLoading, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
