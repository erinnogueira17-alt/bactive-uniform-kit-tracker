import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
import type { Coach } from '../lib/types';

const POLL_INTERVAL_MS = 8000;

export function useCoaches() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function poll() {
      const { data } = await apiFetch<Coach[]>('/coaches');
      if (active && data) setCoaches(data);
      if (active) setLoading(false);
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { coaches, loading };
}
