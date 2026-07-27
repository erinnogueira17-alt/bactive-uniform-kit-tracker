import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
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

    supabase
      .from('settings')
      .select('*')
      .eq('id', true)
      .single()
      .then(({ data }) => {
        if (!active) return;
        if (data) setSettings(data as Settings);
        setLoading(false);
      });

    const channel = supabase
      .channel('settings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'settings' },
        (payload) => {
          if (payload.new) setSettings(payload.new as Settings);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [session]);

  const updateSettings: SettingsContextValue['updateSettings'] = async (patch) => {
    const { error } = await supabase.from('settings').update(patch).eq('id', true);
    return error ? error.message : null;
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
