import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Coach } from '../lib/types';
import { applyRealtimeChange } from '../lib/realtime';

export function useCoaches() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase
      .from('coaches')
      .select('*')
      .order('name')
      .then(({ data }) => {
        if (!active) return;
        setCoaches((data as Coach[]) ?? []);
        setLoading(false);
      });

    const channel = supabase
      .channel('coaches-sync')
      .on<Coach>('postgres_changes', { event: '*', schema: 'public', table: 'coaches' }, (payload) => {
        setCoaches((prev) => applyRealtimeChange(prev, payload));
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { coaches, loading };
}
