import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Coach, CoachExtra } from '../lib/types';
import { applyRealtimeChange } from '../lib/realtime';

export interface CoachWithExtras extends Coach {
  extras: CoachExtra[];
}

export function useCoaches() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [extras, setExtras] = useState<CoachExtra[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      const [coachesRes, extrasRes] = await Promise.all([
        supabase.from('coaches').select('*').order('name'),
        supabase.from('coach_extras').select('*'),
      ]);
      if (!active) return;
      setCoaches((coachesRes.data as Coach[]) ?? []);
      setExtras((extrasRes.data as CoachExtra[]) ?? []);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel('coaches-sync')
      .on<Coach>('postgres_changes', { event: '*', schema: 'public', table: 'coaches' }, (payload) => {
        setCoaches((prev) => applyRealtimeChange(prev, payload));
      })
      .on<CoachExtra>(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'coach_extras' },
        (payload) => {
          setExtras((prev) => applyRealtimeChange(prev, payload));
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const coachesWithExtras = useMemo<CoachWithExtras[]>(
    () =>
      coaches.map((c) => ({
        ...c,
        extras: extras.filter((e) => e.coach_id === c.id),
      })),
    [coaches, extras],
  );

  return { coaches: coachesWithExtras, loading };
}
