import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
import type { KitOrder } from '../lib/types';

const POLL_INTERVAL_MS = 6000;

export function useKitOrders() {
  const [orders, setOrders] = useState<KitOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function poll() {
      const { data } = await apiFetch<KitOrder[]>('/kit-orders');
      if (active && data) setOrders(data);
      if (active) setLoading(false);
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { orders, loading };
}
