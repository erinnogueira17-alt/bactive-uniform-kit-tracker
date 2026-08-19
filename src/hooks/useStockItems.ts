import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
import type { StockItem } from '../lib/types';

const POLL_INTERVAL_MS = 8000;

export function useStockItems() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function poll() {
      const { data } = await apiFetch<StockItem[]>('/stock-items');
      if (active && data) setItems(data);
      if (active) setLoading(false);
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { items, loading };
}
