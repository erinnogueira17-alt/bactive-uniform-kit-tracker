import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { SignIn } from '@clerk/clerk-react';
import { useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { Header } from './components/Header';
import { EmployeeUniformScreen } from './pages/employees/EmployeeUniformScreen';
import { ClientKitOrdersScreen } from './pages/kit/ClientKitOrdersScreen';
import { StockTakeScreen } from './pages/stock/StockTakeScreen';
import { AdminSettingsPage } from './pages/settings/AdminSettingsPage';
import { CoachKitView } from './pages/coach/CoachKitView';

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
      Loading…
    </div>
  );
}

function LoginScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
      <SignIn />
    </div>
  );
}

function AdminLayout() {
  return (
    <div>
      <Header showTabs />
      <Outlet />
    </div>
  );
}

function CoachLayout() {
  return (
    <div>
      <Header showTabs={false} />
      <Outlet />
    </div>
  );
}

function AuthedApp() {
  const { session, profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!session || !profile) return <LoginScreen />;

  return (
    <SettingsProvider>
      <Routes>
        {profile.role === 'admin' ? (
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/employees" replace />} />
            <Route path="employees" element={<EmployeeUniformScreen />} />
            <Route path="kit" element={<ClientKitOrdersScreen />} />
            <Route path="stock" element={<StockTakeScreen />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="*" element={<Navigate to="/employees" replace />} />
          </Route>
        ) : (
          <Route path="/" element={<CoachLayout />}>
            <Route index element={<CoachKitView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}
      </Routes>
    </SettingsProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthedApp />
      </BrowserRouter>
    </ToastProvider>
  );
}
