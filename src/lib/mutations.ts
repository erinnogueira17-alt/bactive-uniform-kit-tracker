import { supabase } from './supabase';
import { todayISO } from './dates';
import { STAGE_KEYS, type Coach, type CoachExtra, type ExtrasChoice, type KitOrder } from './types';

export async function logActivity(text: string): Promise<void> {
  await supabase.from('activity_log').insert({ date: todayISO(), text });
}

export interface NewCoachInput {
  name: string;
  daysPerWeek: number;
  size: string;
}

export async function addCoach(input: NewCoachInput): Promise<string | null> {
  const today = todayISO();
  const { error } = await supabase.from('coaches').insert({
    name: input.name,
    days_per_week: input.daysPerWeek,
    short_sleeve_size: input.size,
    short_sleeve_issued_at: today,
    short_sleeve_count: 1,
    long_sleeve_size: input.size,
    long_sleeve_issued_at: today,
    long_sleeve_count: 1,
    cap_type: 'Mens',
    cap_count: 1,
    collar_count: 1,
    status: 'active',
    owed_items: [],
  });
  if (error) return error.message;
  await logActivity(`${input.name} added as new coach`);
  return null;
}

export async function offboardCoach(coach: Coach): Promise<string | null> {
  const owed: string[] = [];
  if (coach.short_sleeve_count) owed.push(`1x Short Sleeve (${coach.short_sleeve_size})`);
  if (coach.long_sleeve_count) owed.push(`1x Long Sleeve (${coach.long_sleeve_size})`);
  if (coach.cap_count) owed.push('1x Cap');
  if (coach.collar_count) owed.push('1x Collar Top');

  const { error } = await supabase
    .from('coaches')
    .update({ status: 'terminated', owed_items: owed })
    .eq('id', coach.id);
  if (error) return error.message;
  await logActivity(`${coach.name} marked Terminated — owes ${owed.length} items`);
  return null;
}

export async function markCoachReturned(coach: Coach): Promise<string | null> {
  const { error } = await supabase.from('coaches').update({ owed_items: [] }).eq('id', coach.id);
  if (error) return error.message;
  await logActivity(`${coach.name} returned all outstanding uniform`);
  return null;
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
  const { error } = await supabase.from('kit_orders').insert({
    child_name: input.childName,
    venue: input.venue || 'Unspecified venue',
    coach_id: input.coachId,
    item: input.item || 'Kit Item',
    size: input.size || '—',
    print_name: input.printName || null,
    print_number: input.printNumber || null,
    extras: input.extras,
    parent_name: input.parentName || null,
    parent_contact: input.parentContact || null,
    parent_email: input.parentEmail || null,
    stage: 'ordered',
    order_date: todayISO(),
  });
  return error ? error.message : null;
}

export async function advanceOrder(order: KitOrder, signedByDraft?: string, coachName?: string): Promise<string | null> {
  const idx = STAGE_KEYS.indexOf(order.stage);
  if (idx >= STAGE_KEYS.length - 1) return null;
  const nextStage = STAGE_KEYS[idx + 1];
  const today = todayISO();
  const patch: Partial<KitOrder> = { stage: nextStage };

  if (order.stage === 'ordered') patch.po_date = today;
  if (order.stage === 'production') patch.ready_date = today;
  if (order.stage === 'ready') patch.packed_date = today;
  if (order.stage === 'packed') {
    patch.signed_by = signedByDraft && signedByDraft.trim() ? signedByDraft.trim() : coachName ?? 'Unassigned';
    patch.collected_date = today;
  }
  if (order.stage === 'collected') patch.distributed_date = today;

  const { error } = await supabase.from('kit_orders').update(patch).eq('id', order.id);
  return error ? error.message : null;
}

export async function setPhotoProof(order: KitOrder, value: boolean): Promise<string | null> {
  const { error } = await supabase.from('kit_orders').update({ photo_proof: value }).eq('id', order.id);
  return error ? error.message : null;
}

export async function inviteCoach(coachId: string, email: string, fullName: string): Promise<string | null> {
  const { error } = await supabase.functions.invoke('admin-invite-coach', {
    body: { coachId, email, fullName },
  });
  return error ? error.message : null;
}

export interface UniformDraft {
  shortSleeveSize: string;
  shortSleeveCount: number;
  longSleeveSize: string;
  longSleeveCount: number;
  capType: string;
  capCount: number;
  collarCount: number;
}

export async function updateCoachUniform(coach: Coach, draft: UniformDraft): Promise<string | null> {
  const today = todayISO();
  const patch: Partial<Coach> = {};
  const changes: string[] = [];

  const shortChanged = draft.shortSleeveSize !== coach.short_sleeve_size || draft.shortSleeveCount !== coach.short_sleeve_count;
  if (shortChanged) {
    patch.short_sleeve_size = draft.shortSleeveSize;
    patch.short_sleeve_count = draft.shortSleeveCount;
    patch.short_sleeve_issued_at = today;
    changes.push(`Short Sleeve → ${draft.shortSleeveSize} ×${draft.shortSleeveCount} (refresh reset)`);
  }

  const longChanged = draft.longSleeveSize !== coach.long_sleeve_size || draft.longSleeveCount !== coach.long_sleeve_count;
  if (longChanged) {
    patch.long_sleeve_size = draft.longSleeveSize;
    patch.long_sleeve_count = draft.longSleeveCount;
    patch.long_sleeve_issued_at = today;
    changes.push(`Long Sleeve → ${draft.longSleeveSize} ×${draft.longSleeveCount} (refresh reset)`);
  }

  if (draft.capType !== coach.cap_type || draft.capCount !== coach.cap_count) {
    patch.cap_type = draft.capType;
    patch.cap_count = draft.capCount;
    changes.push(`Cap → ${draft.capType} ×${draft.capCount}`);
  }

  if (draft.collarCount !== coach.collar_count) {
    patch.collar_count = draft.collarCount;
    changes.push(`Collar ×${draft.collarCount}`);
  }

  if (changes.length === 0) return null;

  const { error } = await supabase.from('coaches').update(patch).eq('id', coach.id);
  if (error) return error.message;
  await logActivity(`${coach.name} uniform updated: ${changes.join(', ')}`);
  return null;
}

export async function addCoachExtra(coachId: string, item: string, amount: number): Promise<string | null> {
  const { error } = await supabase.from('coach_extras').insert({ coach_id: coachId, item, amount, deducted: false });
  return error ? error.message : null;
}

export async function setExtraDeducted(extra: CoachExtra, value: boolean): Promise<string | null> {
  const { error } = await supabase.from('coach_extras').update({ deducted: value }).eq('id', extra.id);
  return error ? error.message : null;
}

export async function deleteCoachExtra(extraId: string): Promise<string | null> {
  const { error } = await supabase.from('coach_extras').delete().eq('id', extraId);
  return error ? error.message : null;
}

export async function sendAllToSupplier(orderIds: string[]): Promise<string | null> {
  if (orderIds.length === 0) return null;
  const { error } = await supabase
    .from('kit_orders')
    .update({ stage: 'supplier', po_date: todayISO() })
    .in('id', orderIds);
  if (error) return error.message;
  await logActivity(`Purchase order generated — ${orderIds.length} order(s) sent to supplier`);
  return null;
}
