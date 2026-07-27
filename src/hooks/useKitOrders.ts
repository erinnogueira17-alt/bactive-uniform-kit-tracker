import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { KitOrder } from '../lib/types';
import { applyRealtimeChange } from '../lib/realtime';

export function useKitOrders() {
  const [orders, setOrders] = useState<KitOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase
      .from('kit_orders')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!active) return;
        setOrders((data as KitOrder[]) ?? []);
        setLoading(false);
      });

    const channel = supabase
      .channel('kit-orders-sync')
      .on<KitOrder>(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'kit_orders' },
        (payload) => {
          setOrders((prev) => applyRealtimeChange(prev, payload));
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { orders, loading };
}
