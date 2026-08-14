import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
import type { ActivityLogEntry } from '../lib/types';

const POLL_INTERVAL_MS = 10000;

export function useActivityLog() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function poll() {
      const { data } = await apiFetch<ActivityLogEntry[]>('/activity-log');
      if (active && data) setEntries(data);
      if (active) setLoading(false);
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { entries, loading };
}
