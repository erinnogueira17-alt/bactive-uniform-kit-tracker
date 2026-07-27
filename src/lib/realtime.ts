import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

export function applyRealtimeChange<T extends { id: string }>(
  list: T[],
  payload: RealtimePostgresChangesPayload<T>,
): T[] {
  if (payload.eventType === 'INSERT') {
    const row = payload.new as T;
    if (list.some((x) => x.id === row.id)) return list;
    return [...list, row];
  }
  if (payload.eventType === 'UPDATE') {
    const row = payload.new as T;
    return list.map((x) => (x.id === row.id ? row : x));
  }
  if (payload.eventType === 'DELETE') {
    const row = payload.old as T;
    return list.filter((x) => x.id !== row.id);
  }
  return list;
}
