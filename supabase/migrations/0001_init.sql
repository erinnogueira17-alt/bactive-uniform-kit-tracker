-- B-Active Uniform & Kit Tracker — initial schema
create extension if not exists "pgcrypto";

create type coach_status as enum ('active', 'terminated');
create type kit_stage as enum ('ordered', 'supplier', 'production', 'ready', 'packed', 'collected', 'distributed');
create type extras_choice as enum ('None', 'Socks', 'Cap');
create type user_role as enum ('admin', 'coach');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.coaches (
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

create table public.coach_extras (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches(id) on delete cascade,
  item text not null,
  amount numeric(10, 2) not null default 0,
  deducted boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.kit_orders (
  id uuid primary key default gen_random_uuid(),
  child_name text not null,
  venue text not null default 'Unspecified venue',
  coach_id uuid references public.coaches(id) on delete set null,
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

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  text text not null,
  created_at timestamptz not null default now()
);

-- Singleton row (id is always `true`) holding the admin-configurable thresholds.
create table public.settings (
  id boolean primary key default true check (id),
  production_sla_days int not null default 14,
  urgency_days int not null default 3,
  refresh_months int not null default 6,
  supplier_name text not null default 'Duske Sports',
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (true);

-- Links an auth.users row to a role and (for coaches) a coaches row.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'coach',
  full_name text not null default '',
  coach_id uuid unique references public.coaches(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger coaches_set_updated_at before update on public.coaches
  for each row execute function public.set_updated_at();

create trigger kit_orders_set_updated_at before update on public.kit_orders
  for each row execute function public.set_updated_at();

create trigger settings_set_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- Auto-create a profile row (default role 'coach') whenever a new auth user is created.
-- Admin promotion and coach_id linking happen afterwards (see README bootstrap step /
-- the admin-invite-coach edge function).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'coach')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Helper functions used by RLS policies
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_coach_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select coach_id from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.coaches enable row level security;
alter table public.coach_extras enable row level security;
alter table public.kit_orders enable row level security;
alter table public.activity_log enable row level security;
alter table public.settings enable row level security;
alter table public.profiles enable row level security;

create policy "admin full access coaches" on public.coaches
  for all using (public.is_admin()) with check (public.is_admin());

create policy "admin full access coach_extras" on public.coach_extras
  for all using (public.is_admin()) with check (public.is_admin());

create policy "admin full access kit_orders" on public.kit_orders
  for all using (public.is_admin()) with check (public.is_admin());

-- Coaches only ever see their own kit-to-collect view: orders assigned to them
-- that are ready, packed, or already signed for (but not yet distributed).
-- They cannot see other coaches' orders, uniform ledger data, or edit anything.
create policy "coach reads own kit-to-collect orders" on public.kit_orders
  for select using (
    coach_id = public.current_coach_id()
    and stage in ('ready', 'packed', 'collected')
  );

create policy "admin full access activity_log" on public.activity_log
  for all using (public.is_admin()) with check (public.is_admin());

create policy "admin full access settings" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

create policy "authenticated read settings" on public.settings
  for select using (auth.role() = 'authenticated');

create policy "users read own profile" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "admin manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.coaches;
alter publication supabase_realtime add table public.coach_extras;
alter publication supabase_realtime add table public.kit_orders;
alter publication supabase_realtime add table public.activity_log;
alter publication supabase_realtime add table public.settings;
