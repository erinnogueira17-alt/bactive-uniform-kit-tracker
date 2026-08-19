-- B-Active Uniform & Kit Tracker — plain Postgres schema for Vercel Postgres (Neon).
-- No RLS here: the browser never talks to this database directly. Every read/write
-- goes through the /api serverless functions, which verify the caller's Clerk
-- session and authorize the request in application code (see api/_auth.ts).
-- Role ('admin' | 'coach') and, for coaches, their linked coach_id live in each
-- Clerk user's publicMetadata — not in a database table — see README for the
-- one-time Clerk dashboard step that puts them on the session token.

create extension if not exists "pgcrypto";

create type coach_status as enum ('active', 'terminated');
create type kit_stage as enum ('ordered', 'supplier', 'production', 'ready', 'packed', 'collected', 'distributed');
create type extras_choice as enum ('None', 'Socks', 'Cap');

create table coaches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique,
  days_per_week int not null check (days_per_week between 1 and 6),
  short_sleeve_size text not null default '',
  short_sleeve_issued_at date,
  short_sleeve_count int not null default 1,
  long_sleeve_size text not null default '',
  long_sleeve_issued_at date,
  long_sleeve_count int not null default 1,
  cap_type text not null default 'Mens',
  cap_count int not null default 1,
  collar_count int not null default 0,
  status coach_status not null default 'active',
  owed_items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Kept for schema continuity / possible future use; no longer surfaced in the UI.
create table coach_extras (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references coaches(id) on delete cascade,
  item text not null,
  amount numeric(10, 2) not null default 0,
  deducted boolean not null default false,
  created_at timestamptz not null default now()
);

create table kit_orders (
  id uuid primary key default gen_random_uuid(),
  child_name text not null,
  venue text not null default 'Unspecified venue',
  coach_id uuid references coaches(id) on delete set null,
  item text not null,
  size text not null default '—',
  print_name text,
  print_number text,
  extras extras_choice not null default 'None',
  parent_name text,
  parent_contact text,
  parent_email text,
  stage kit_stage not null default 'ordered',
  order_date date not null default current_date,
  po_date date,
  ready_date date,
  packed_date date,
  signed_by text,
  collected_date date,
  photo_proof boolean not null default false,
  distributed_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table activity_log (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  text text not null,
  created_at timestamptz not null default now()
);

-- Singleton row (id is always `true`) holding the admin-configurable thresholds.
create table settings (
  id boolean primary key default true check (id),
  production_sla_days int not null default 14,
  urgency_days int not null default 3,
  refresh_months int not null default 6,
  supplier_name text not null default 'Duske Sports',
  updated_at timestamptz not null default now()
);
insert into settings (id) values (true);

create table stock_items (
  id uuid primary key default gen_random_uuid(),
  item text not null,
  size text not null default '',
  quantity int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item, size)
);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger coaches_set_updated_at before update on coaches
  for each row execute function set_updated_at();

create trigger kit_orders_set_updated_at before update on kit_orders
  for each row execute function set_updated_at();

create trigger settings_set_updated_at before update on settings
  for each row execute function set_updated_at();

create trigger stock_items_set_updated_at before update on stock_items
  for each row execute function set_updated_at();
