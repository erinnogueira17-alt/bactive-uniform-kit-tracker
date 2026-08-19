export type CoachStatus = 'active' | 'terminated';

export type KitStage =
  | 'ordered'
  | 'supplier'
  | 'production'
  | 'ready'
  | 'packed'
  | 'collected'
  | 'distributed';

export type ExtrasChoice = 'None' | 'Socks' | 'Cap';

export type UserRole = 'admin' | 'coach';

export interface Coach {
  id: string;
  name: string;
  email: string | null;
  days_per_week: number;
  short_sleeve_size: string;
  short_sleeve_issued_at: string | null;
  short_sleeve_count: number;
  long_sleeve_size: string;
  long_sleeve_issued_at: string | null;
  long_sleeve_count: number;
  cap_type: string;
  cap_count: number;
  collar_count: number;
  status: CoachStatus;
  owed_items: string[];
  created_at: string;
  updated_at: string;
}

export interface CoachExtra {
  id: string;
  coach_id: string;
  item: string;
  amount: number;
  deducted: boolean;
  created_at: string;
}

export interface KitOrder {
  id: string;
  child_name: string;
  venue: string;
  coach_id: string | null;
  item: string;
  size: string;
  print_name: string | null;
  print_number: string | null;
  extras: ExtrasChoice;
  parent_name: string | null;
  parent_contact: string | null;
  parent_email: string | null;
  stage: KitStage;
  order_date: string;
  po_date: string | null;
  ready_date: string | null;
  packed_date: string | null;
  signed_by: string | null;
  collected_date: string | null;
  photo_proof: boolean;
  distributed_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  text: string;
  created_at: string;
}

export interface StockItem {
  id: string;
  item: string;
  size: string;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  id: true;
  production_sla_days: number;
  urgency_days: number;
  refresh_months: number;
  supplier_name: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  coach_id: string | null;
  created_at: string;
}

export const STAGES: { key: KitStage; label: string; color: string }[] = [
  { key: 'ordered', label: 'Order Placed', color: '#64748B' },
  { key: 'supplier', label: 'Sent to Supplier', color: '#3B6FE0' },
  { key: 'production', label: 'In Production', color: '#E8A33D' },
  { key: 'ready', label: 'Ready for Collection', color: '#8B5CF6' },
  { key: 'packed', label: 'Packed at Office', color: '#0EA5A0' },
  { key: 'collected', label: 'With Coach (Signed For)', color: '#FF6A39' },
  { key: 'distributed', label: 'Delivered · Archived', color: '#1FA672' },
];

export const STAGE_KEYS = STAGES.map((s) => s.key);
