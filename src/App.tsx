import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { Header } from './components/Header';
import { LoginPage } from './pages/LoginPage';
import { EmployeeUniformScreen } from './pages/employees/EmployeeUniformScreen';
import { ClientKitOrdersScreen } from './pages/kit/ClientKitOrdersScreen';
import { AdminSettingsPage } from './pages/settings/AdminSettingsPage';
import { CoachKitView } from './pages/coach/CoachKitView';

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
      Loading…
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

  if (!session) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  if (!profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
        <div style={{ color: 'var(--muted)', fontSize: 14 }}>
          No profile found for this account yet. Ask your admin to set it up, then refresh.
        </div>
      </div>
    );
  }

  return (
    <SettingsProvider>
      <Routes>
        {profile.role === 'admin' ? (
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/employees" replace />} />
            <Route path="employees" element={<EmployeeUniformScreen />} />
            <Route path="kit" element={<ClientKitOrdersScreen />} />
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
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AuthedApp />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
