// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import AppLayout from './AppLayout';

const ProtectedRoute = ({ children }) => {
  const { user, token, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <DataProvider>
      <AppLayout>{children}</AppLayout>
    </DataProvider>
  );
};

export default ProtectedRoute;
