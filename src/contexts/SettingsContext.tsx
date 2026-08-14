import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch } from '../lib/apiClient';
import type { Settings } from '../lib/types';
import { useAuth } from './AuthContext';

const DEFAULT_SETTINGS: Settings = {
  id: true,
  production_sla_days: 14,
  urgency_days: 3,
  refresh_months: 6,
  supplier_name: 'Duske Sports',
  updated_at: new Date().toISOString(),
};

const POLL_INTERVAL_MS = 10000;

interface SettingsContextValue {
  settings: Settings;
  loading: boolean;
  updateSettings: (patch: Partial<Pick<Settings, 'production_sla_days' | 'urgency_days' | 'refresh_months' | 'supplier_name'>>) => Promise<string | null>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    let active = true;

    async function poll() {
      const { data } = await apiFetch<Settings>('/settings');
      if (active && data) setSettings(data);
      if (active) setLoading(false);
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [session]);

  const updateSettings: SettingsContextValue['updateSettings'] = async (patch) => {
    const { data, error } = await apiFetch<Settings>('/settings', { method: 'PATCH', body: JSON.stringify(patch) });
    if (data) setSettings(data);
    return error;
  };

  return <SettingsContext.Provider value={{ settings, loading, updateSettings }}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
