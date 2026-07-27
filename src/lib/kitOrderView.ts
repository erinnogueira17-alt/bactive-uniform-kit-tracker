import { daysSince, formatDisplayDate, isProductionOverdue as isOverdueCalc } from './dates';
import { STAGES, STAGE_KEYS, type KitOrder } from './types';

export function printSummary(order: Pick<KitOrder, 'print_name' | 'print_number'>): string {
  if (!order.print_name && !order.print_number) return 'Print: none';
  const name = order.print_name || '—';
  const num = order.print_number ? ` #${order.print_number}` : '';
  return `Print: ${name}${num}`;
}

export function productionDaysElapsed(order: Pick<KitOrder, 'po_date' | 'order_date'>): number {
  return daysSince(order.po_date || order.order_date) ?? 0;
}

export function isProductionOverdue(order: Pick<KitOrder, 'stage' | 'po_date' | 'order_date'>, slaDays: number): boolean {
  if (order.stage !== 'production') return false;
  return isOverdueCalc(productionDaysElapsed(order), slaDays);
}

export function coachDisplayName(coachId: string | null, coachMap: Map<string, string>): string {
  if (!coachId) return 'Unassigned';
  return coachMap.get(coachId) ?? 'Unassigned';
}

export interface TimelineStep {
  key: string;
  label: string;
  date: string;
  dotColor: string;
  labelColor: string;
}

export function buildTimeline(order: KitOrder): TimelineStep[] {
  const idx = STAGE_KEYS.indexOf(order.stage);
  const dateMap: Record<string, string | null> = {
    ordered: order.order_date,
    supplier: order.po_date,
    production: order.po_date ? `PO ${formatDisplayDate(order.po_date)}` : null,
    ready: order.ready_date,
    packed: order.packed_date,
    collected: order.collected_date,
    distributed: order.distributed_date,
  };
  return STAGES.map((st, i) => {
    const reached = i <= idx;
    const raw = dateMap[st.key];
    const display = st.key === 'production' ? raw : raw ? formatDisplayDate(raw) : null;
    return {
      key: st.key,
      label: st.label,
      date: reached ? display || '—' : 'Pending',
      dotColor: reached ? st.color : '#E3E6EF',
      labelColor: reached ? '#16192B' : '#B7BCCC',
    };
  });
}
