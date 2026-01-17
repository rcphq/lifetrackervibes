import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { Habits } from '@/pages/Habits';
import { Health } from '@/pages/Health';
import { Journal } from '@/pages/Journal';
import { Consumption } from '@/pages/Consumption';
import { Login } from '@/pages/Login';
import { useAuthStore } from '@/stores/authStore';
import { DatabaseProvider } from '@/components/DatabaseProvider';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Wrap in DatabaseProvider to ensure DB is seeded before rendering
  return <DatabaseProvider>{children}</DatabaseProvider>;
}

export default function App() {
  const { checkAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/" replace /> : <Login />
      } />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="habits" element={<Habits />} />
        <Route path="health" element={<Health />} />
        <Route path="journal" element={<Journal />} />
        <Route path="consumption" element={<Consumption />} />
      </Route>
    </Routes>
  );
}
