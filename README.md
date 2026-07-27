# B-Active Uniform & Kit Tracker

Production app for B-Active Group's admin team, recreating the design handoff
prototype (`Uniform Kit Tracker.dc.html`) on a real backend:

- **Frontend:** React + TypeScript + Vite, React Router
- **Backend:** Supabase (Postgres + Auth + Realtime)

Two screens (Employee Uniform, Client Kit Orders) for admins (Gilda), plus a
read-only mobile "kit to collect" view for coaches.

## 1. Create the Supabase project

1. Create a new project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `supabase/migrations/0001_init.sql` (schema, RLS
   policies, realtime publication). Optionally follow with `supabase/seed.sql`
   for demo data on a throwaway/staging project only — never run the seed
   against real production data.
3. In **Project Settings → API**, copy the **Project URL** and **anon public
   key**.

## 2. Configure the frontend

```bash
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## 3. Bootstrap the first admin (Gilda)

New signups get a `profiles` row with `role = 'coach'` by default (see the
`handle_new_user` trigger in the migration). To make the first user an admin:

1. Have Gilda sign in once (or create the user from the Supabase dashboard
   under Authentication → Users, with a password you share with her).
2. In the SQL editor, promote her:
   ```sql
   update public.profiles set role = 'admin' where id = '<her-auth-user-uuid>';
   ```

All admins created after that can be promoted the same way, or you can add an
"invite as admin" flow later — out of scope for this build since there's
normally one admin (Gilda).

## 4. Coach accounts

Coaches never self-sign-up. From the app's **Settings → Coach Accounts**
panel, Gilda enters a coach's email and clicks **Send Invite**. This calls the
`admin-invite-coach` edge function, which:

- Verifies the caller is an admin.
- Creates the Supabase Auth user and emails them an invite link to set a
  password.
- Links the new auth user to the existing `coaches` row via `profiles.coach_id`.

Deploy the function once per project:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<service-role-key-from-project-settings>
supabase functions deploy admin-invite-coach
```

The service-role key is stored only as a Supabase function secret — it is
never in the frontend bundle, `.env`, or the git history.

A coach's login only ever grants them their own read-only kit-to-collect view
(RLS-enforced — see "Coach view scope" below); they cannot see the uniform
ledger, other coaches' orders, or edit anything.

## Data model

See `supabase/migrations/0001_init.sql` for the full schema. Mirrors the
handoff README's `coaches`, `coach_extras`, `kit_orders`, `activity_log`
tables, plus two additions needed for a real multi-user app:

- `profiles` — links a Supabase Auth user to a `role` (`admin` | `coach`) and,
  for coaches, a `coach_id`.
- `settings` — a single row holding the admin-configurable thresholds
  (production SLA days, urgency/escalation days, refresh window months,
  supplier name) instead of hardcoding them. Editable from **Settings** in the
  app; every screen reads live values via `SettingsContext`, and the row is
  realtime-subscribed so a threshold change applies everywhere instantly.

### Coach view scope

Per the product decision made before this build: coaches get a **read-only**
list of kit orders assigned to them that are `ready`, `packed`, or `collected`
(i.e. "kit to collect" / "kit currently with you"). They cannot edit
`signed_by` or `photo_proof` — those stay admin actions Gilda performs in
person, alongside physical handover. This is enforced server-side by the
`coach reads own kit-to-collect orders` RLS policy, not just hidden in the UI.

### Importing real data — critical

Per the design handoff's data-integrity note: the source spreadsheet can have
multiple identical-looking rows for the same child (e.g. two separate
"Tracksuit" line items). **Every spreadsheet row is its own trackable
garment.** When writing an import script, insert one `kit_orders` row per
source row — never group/deduplicate by child + item name into a single row
with a quantity. `supabase/seed.sql` demonstrates this with Tshegofatso
Seabela's two separate Tracksuit lines.

## Realtime sync

Every screen subscribes to Postgres changes (`supabase.channel(...).on('postgres_changes', ...)`)
on the relevant tables (`coaches`, `coach_extras`, `kit_orders`,
`activity_log`, `settings`). There is no local/in-memory source of truth —
all reads come from Supabase and all writes go straight to Supabase; the
realtime subscription is what updates every connected screen (Gilda's laptop,
a coach's phone) live, with no manual refresh. RLS policies apply to realtime
delivery too, so a coach's realtime stream only ever emits their own
permitted rows.

## Project structure

```
src/
  lib/            Supabase client, types, date/business-rule helpers,
                   mutations (every insert/update goes through here),
                   message-template generators for the admin-assist modals
  contexts/        Auth, Settings, Toast (React context, not app state)
  hooks/           useCoaches / useKitOrders / useActivityLog — realtime-synced reads
  components/      Shared UI: Header, StatCard, CopyButton, ModalShell
  pages/
    employees/     Employee Uniform screen + Add Coach modal
    kit/           Client Kit Orders screen, kanban card, detail drawer,
                    New Order modal, and the 6 admin-assist modals
    coach/         Coach's mobile read-only view
    settings/      Admin Settings (thresholds + coach invites)
supabase/
  migrations/      SQL schema + RLS + realtime publication
  seed.sql         Demo data (local/staging only)
  functions/       admin-invite-coach edge function
```

## Build / lint

```bash
npm run build   # tsc -b && vite build
npm run lint    # oxlint
```
