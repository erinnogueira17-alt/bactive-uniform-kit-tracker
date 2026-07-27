import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ActivityLogEntry } from '../lib/types';

export function useActivityLog() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase
      .from('activity_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (!active) return;
        setEntries((data as ActivityLogEntry[]) ?? []);
        setLoading(false);
      });

    const channel = supabase
      .channel('activity-log-sync')
      .on<ActivityLogEntry>(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'activity_log' },
        (payload) => {
          setEntries((prev) => [payload.new as ActivityLogEntry, ...prev]);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { entries, loading };
}
