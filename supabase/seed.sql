-- Demo/reference seed data, translated from the design prototype's in-memory
-- seed arrays. Safe to run against a fresh local dev database (`supabase db
-- reset` runs this automatically) or a throwaway staging project. Do NOT run
-- against production — real coach/order data should come from the actual
-- spreadsheet import (see README "Importing real data" — every source row
-- becomes its own kit_orders record, never deduplicated).

insert into public.coaches
  (name, days_per_week, short_sleeve_size, short_sleeve_issued_at, long_sleeve_size, long_sleeve_issued_at, cap_type, collar_count, status, owed_items)
values
  ('Jerome Pepin', 6, 'Small', '2025-06-01', 'Extra Small', '2025-06-01', 'Mens', 1, 'active', '[]'),
  ('Paul Jan-Hendrik Barkhuizen', 6, 'Large', '2026-06-01', 'Large', '2026-06-01', 'Mens', 1, 'active', '[]'),
  ('Harnu Kloppers', 6, 'Extra Large', '2025-06-01', 'Extra Large', '2025-06-01', 'Mens', 1, 'active', '[]'),
  ('Nsovo Khumalo', 6, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 1, 'active', '[]'),
  ('Emmanuel Masina', 6, 'Medium', '2025-06-01', 'Medium', '2025-06-01', 'Mens', 1, 'active', '[]'),
  ('Breeze Kobola', 3, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 0, 'active', '[]'),
  ('Ken (Mpho) Sithole', 6, 'Medium', '2025-06-01', 'Medium', '2025-06-01', 'Visors', 0, 'active', '[]'),
  ('Mbakisi Moyo', 5, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 0, 'active', '[]'),
  ('Tumisang Khunou', 3, 'Medium', '2025-06-01', 'Medium', '2025-06-01', 'Mens', 0, 'active', '[]'),
  ('Kerryn Hindle', 4, 'Small', '2026-05-01', 'Small', '2026-05-01', 'Visors', 0, 'active', '[]'),
  ('Curtis Griffiths', 6, 'XX Large', '2025-06-01', 'XX Large', '2025-06-01', 'Mens', 0, 'active', '[]'),
  ('Sandiso Vilakazi', 6, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 1, 'active', '[]'),
  ('Jaden Carter', 2, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 0, 'terminated', '["1x Short Sleeve (Medium)", "1x Long Sleeve (Medium)", "1x Cap"]'),
  ('Marno De Villiers', 3, 'Medium', '2026-05-01', 'Medium', '2026-05-01', 'Mens', 0, 'terminated', '["1x Short Sleeve (Medium)", "1x Long Sleeve (Medium)", "1x Cap"]');

insert into public.coach_extras (coach_id, item, amount, deducted)
values
  ((select id from public.coaches where name = 'Jerome Pepin'), 'Hoodie', 450, true),
  ((select id from public.coaches where name = 'Paul Jan-Hendrik Barkhuizen'), 'Extra Cap', 120, false),
  ((select id from public.coaches where name = 'Emmanuel Masina'), 'Hoodie', 450, false);

insert into public.activity_log (date, text)
values
  ('2026-07-23', 'Jaden Carter marked Terminated — owes 3 items'),
  ('2026-07-15', 'Paul Jan-Hendrik Barkhuizen added as new coach'),
  ('2026-07-02', 'Marno De Villiers marked Terminated — owes 3 items');

-- Live kit orders — pulled from "Kit Orders To Diski". Every row is its own
-- trackable garment, including the two separate "Tracksuit" lines for
-- Tshegofatso Seabela below — do not collapse them.
insert into public.kit_orders
  (child_name, venue, coach_id, item, size, print_name, print_number, extras, order_date, stage, po_date)
values
  ('Coach D', 'Northriding Pre', null, 'T-Shirt Only', 'XS', 'Coach D', '26', 'None', '2026-06-04', 'production', '2026-06-04'),
  ('Onaka Mulaudzi', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'T-Shirt Only', '13-14', 'Mulaudzi', '10', 'None', '2026-06-26', 'production', '2026-06-26'),
  ('Tshegofatso Seabela', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'Full Training Kit', '7-8', 'Tshego', '10', 'None', '2026-06-29', 'production', '2026-06-29'),
  ('Tshegofatso Seabela', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'Tracksuit', '7-8', null, null, 'None', '2026-06-29', 'production', '2026-06-29'),
  ('Tshegofatso Seabela', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'Tracksuit', '7-8', null, null, 'None', '2026-06-29', 'production', '2026-06-29'),
  ('Tshegofatso Seabela', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'Long Sleeve Top Only', '7-8', null, null, 'None', '2026-06-29', 'production', '2026-06-29'),
  ('Sibusiso Rampeba', 'Lion Pride', (select id from public.coaches where name = 'Emmanuel Masina'), 'Full Training Kit', '13-14', 'Dhlamini', '20', 'Socks', '2026-07-08', 'production', '2026-07-08');
