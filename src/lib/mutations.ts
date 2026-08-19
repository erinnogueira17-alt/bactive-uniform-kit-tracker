import { apiFetch } from './apiClient';
import type { Coach, ExtrasChoice, KitOrder, StockItem } from './types';

export interface UniformDraft {
  shortSleeveSize: string;
  shortSleeveCount: number;
  longSleeveSize: string;
  longSleeveCount: number;
  capType: string;
  capCount: number;
  collarCount: number;
}

export interface NewCoachInput extends UniformDraft {
  name: string;
  daysPerWeek: number;
}

export async function addCoach(input: NewCoachInput): Promise<string | null> {
  const { error } = await apiFetch('/coaches', { method: 'POST', body: JSON.stringify(input) });
  return error;
}

export async function offboardCoach(coach: Coach): Promise<string | null> {
  const { error } = await apiFetch(`/coaches/${coach.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'offboard' }) });
  return error;
}

export async function markCoachReturned(coach: Coach): Promise<string | null> {
  const { error } = await apiFetch(`/coaches/${coach.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'markReturned' }) });
  return error;
}

export async function updateCoachUniform(coach: Coach, draft: UniformDraft): Promise<string | null> {
  const { error } = await apiFetch(`/coaches/${coach.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'updateUniform', draft }),
  });
  return error;
}

export interface NewOrderInput {
  childName: string;
  venue: string;
  coachId: string | null;
  item: string;
  size: string;
  printName: string;
  printNumber: string;
  extras: ExtrasChoice;
  parentName: string;
  parentContact: string;
  parentEmail: string;
}

export async function addKitOrder(input: NewOrderInput): Promise<string | null> {
  const { error } = await apiFetch('/kit-orders', { method: 'POST', body: JSON.stringify(input) });
  return error;
}

export async function advanceOrder(order: KitOrder, signedByDraft?: string, coachName?: string): Promise<string | null> {
  const { error } = await apiFetch(`/kit-orders/${order.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'advance', signedByDraft, coachName }),
  });
  return error;
}

export async function revertOrder(order: KitOrder): Promise<string | null> {
  const { error } = await apiFetch(`/kit-orders/${order.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'revert' }) });
  return error;
}

export async function deleteOrder(order: KitOrder): Promise<string | null> {
  const { error } = await apiFetch(`/kit-orders/${order.id}`, { method: 'DELETE' });
  return error;
}

export async function setPhotoProof(order: KitOrder, value: boolean): Promise<string | null> {
  const { error } = await apiFetch(`/kit-orders/${order.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ action: 'setPhotoProof', value }),
  });
  return error;
}

export async function inviteCoach(coachId: string, email: string, fullName: string): Promise<string | null> {
  const { error } = await apiFetch('/invite-coach', { method: 'POST', body: JSON.stringify({ coachId, email, fullName }) });
  return error;
}

export async function sendAllToSupplier(orderIds: string[]): Promise<string | null> {
  if (orderIds.length === 0) return null;
  const { error } = await apiFetch('/kit-orders/send-to-supplier', { method: 'POST', body: JSON.stringify({ orderIds }) });
  return error;
}

export async function addStockItem(item: string, size: string, quantity: number): Promise<string | null> {
  const { error } = await apiFetch('/stock-items', { method: 'POST', body: JSON.stringify({ item, size, quantity }) });
  return error;
}

export async function adjustStockQuantity(item: StockItem, delta: number): Promise<string | null> {
  const { error } = await apiFetch(`/stock-items/${item.id}`, { method: 'PATCH', body: JSON.stringify({ delta }) });
  return error;
}

export async function deleteStockItem(item: StockItem): Promise<string | null> {
  const { error } = await apiFetch(`/stock-items/${item.id}`, { method: 'DELETE' });
  return error;
}
