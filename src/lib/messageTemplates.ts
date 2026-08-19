import { daysSince, formatDisplayDate, isUrgent, todayISO } from './dates';
import { coachDisplayName, productionDaysElapsed } from './kitOrderView';
import type { KitOrder } from './types';

export function poLineText(order: KitOrder): string {
  const printPart = order.print_name ? ` · Print: ${order.print_name}` : '';
  const numPart = order.print_number ? ` #${order.print_number}` : '';
  const extrasPart = order.extras !== 'None' ? ` · Extra: ${order.extras}` : '';
  return `${order.item} · Size ${order.size}${printPart}${numPart}${extrasPart} — ${order.child_name} (${order.venue})`;
}

export function buildPoText(orders: KitOrder[], supplierName: string): string {
  const header = `PURCHASE ORDER — B-Active Group\nDate: ${formatDisplayDate(todayISO())}\nSupplier: ${supplierName}\n`;
  const lines = orders.map((o, i) => `${i + 1}. ${poLineText(o)}`).join('\n');
  return `${header}\n${lines}`;
}

export function delayMessageText(order: KitOrder): string {
  const parent = order.parent_name && order.parent_name !== '—' ? order.parent_name : 'there';
  return `Hi ${parent}, this is B-Active Group with a quick update on ${order.child_name}'s kit order (${order.item}, size ${order.size}). It's still with our supplier and running a little behind schedule — we're on it and didn't want you to have to ask. We'll let you know the moment it's ready for collection. Thanks so much for your patience!`;
}

export function buildProdReportText(overdue: KitOrder[], onTrack: KitOrder[], slaDays: number): string {
  const line = (o: KitOrder) => `- ${o.child_name} · ${o.item} (${o.size}) · Day ${productionDaysElapsed(o)} of ${slaDays}`;
  const overdueBlock = overdue.length ? overdue.map(line).join('\n') : 'None';
  const onTrackBlock = onTrack.length ? onTrack.map(line).join('\n') : 'None';
  return `PRODUCTION STATUS — ${formatDisplayDate(todayISO())}\n\nOVERDUE (past ${slaDays} working days):\n${overdueBlock}\n\nON TRACK:\n${onTrackBlock}`;
}

export function collectionDueMessage(orders: KitOrder[], supplierName: string): string {
  const header = `COLLECTION DUE — ${supplierName}\n${formatDisplayDate(todayISO())}\n\n${orders.length} kit order(s) ready for collection from the supplier. Who's available to grab it today?\n`;
  const lines = orders.map((o, i) => `${i + 1}. ${o.item} · Size ${o.size} — ${o.child_name} (${o.venue})`).join('\n');
  return `${header}\n${lines}`;
}

export function pickupMessage(order: KitOrder, coachMap: Map<string, string>, urgencyDays: number): { text: string; urgentLabel: string } {
  const coach = coachDisplayName(order.coach_id, coachMap);
  const daysReady = daysSince(order.ready_date) ?? 0;
  const urgent = isUrgent(daysReady, urgencyDays);
  const text = `Hi ${coach}, ${order.child_name}'s kit (${order.item}, size ${order.size}) is ready for collection${
    urgent ? ` — this one has been waiting ${daysReady} days, please prioritize` : ''
  }. Please come by at your earliest convenience. Thanks! — B-Active Group`;
  return { text, urgentLabel: urgent ? '⚠ URGENT' : `Ready ${daysReady}d` };
}

export function buildCollectionSheetText(orders: KitOrder[], coachMap: Map<string, string>): string {
  const rows = orders
    .map((o) => `${coachDisplayName(o.coach_id, coachMap)} (${o.venue}) — ${o.child_name}, ${o.item}, packed ${formatDisplayDate(o.packed_date)}`)
    .join('\n');
  return `KIT COLLECTION SHEET — ${formatDisplayDate(todayISO())}\n\n${rows}`;
}

export function escalateMessage(order: KitOrder, coachMap: Map<string, string>): string {
  const coach = coachDisplayName(order.coach_id, coachMap);
  const d = daysSince(order.packed_date) ?? 0;
  return `Hi ${coach}, ${order.child_name}'s kit has been packed and waiting for collection since ${formatDisplayDate(
    order.packed_date,
  )} (${d} days). Please make a plan to collect and sign for it as soon as possible — the child is still waiting on their kit.`;
}
