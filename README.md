# B-Active Uniform & Kit Tracker

Production app for B-Active Group's admin team, recreating the design handoff
prototype (`Uniform Kit Tracker.dc.html`) on a real backend:

- **Frontend:** React + TypeScript + Vite, React Router
- **Backend:** Vercel Serverless Functions (`/api`) + Vercel Postgres (Neon)
- **Auth:** Clerk
- **Live sync:** polling (every 6–10s per screen) — not instant push, but no
  extra realtime service to run

Two screens (Employee Uniform, Client Kit Orders) for admins (Gilda), plus a
read-only mobile "kit to collect" view for coaches.

## Why this shape

The browser never talks to the database directly — everything goes through
the `/api/*` serverless functions, which verify the caller's Clerk session
and decide what they're allowed to do. That's a deliberate difference from a
backend-as-a-service setup: there's no client-side database client and no
row-level-security policies to keep in sync with the code, because access
control lives in one place — `api/_auth.ts` plus the checks at the top of
each handler.

## 1. Create the database

1. In the Vercel dashboard, open your project → **Storage** → **Create
   Database** → **Postgres** (this provisions a Neon-backed Postgres
   database and wires the connection env vars into your project
   automatically).
2. Connect to it from the **Storage** tab's **Query** editor (or any
   Postgres client using the connection string Vercel gives you), and run
   `db/schema.sql`.
3. Optional, local/demo only — never against real data: also run
   `db/seed.sql` for sample coaches/orders to click around with.
4. Confirm the env var Vercel added is named `DATABASE_URL` (Neon's
   integration sometimes names it `POSTGRES_URL` instead) — the API
   functions read `DATABASE_URL` first, falling back to `POSTGRES_URL`. If
   yours is under a different name, add a `DATABASE_URL` variable in
   **Project Settings → Environment Variables** pointing at the same
   connection string (use the pooled one, not `*_NON_POOLING`).

## 2. Create the Clerk app

1. Sign up at [clerk.com](https://clerk.com) and create a new application.
   Email + password is enough — you don't need social login for this.
2. **API Keys** page: copy the **Publishable key** and **Secret key**.
3. **Sessions → Customize session token**: add this claim so the API
   functions can see a user's role/coach link on every request without an
   extra database lookup:
   ```json
   { "metadata": "{{user.public_metadata}}" }
   ```
   This step is required — without it, every API call will treat the user
   as a plain coach with no linked coach record.

## 3. Configure environment variables

**Local (`.env`, copied from `.env.example`):**
```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
DATABASE_URL=postgres://...
CLERK_SECRET_KEY=sk_test_...
CLERK_INVITE_REDIRECT_URL=https://your-app.vercel.app
```

**On Vercel:** add the same four under **Project Settings → Environment
Variables** (DATABASE_URL is usually already there from step 1).

```bash
npm install
npm run dev
```

## 4. Bootstrap the first admin (Gilda)

1. Have Gilda sign up once through the app's login screen (Clerk handles the
   form). New users have no role set, so she'll land on the coach view
   (empty — no coach record linked) until promoted.
2. In the Clerk dashboard → **Users**, open her user → **Metadata** →
   **Public** → add:
   ```json
   { "role": "admin" }
   ```
3. Refresh the app — she now has the full admin view.

## 5. Coach accounts

From **Settings → Coach Accounts** in the app, Gilda enters a coach's email
and clicks **Send Invite**. This calls `/api/invite-coach`, which creates a
Clerk invitation carrying `{ role: "coach", coachId }` in its metadata —
Clerk copies that onto the user's `publicMetadata` automatically once they
accept and set a password, so no manual linking step is needed afterward.

A coach's login only ever grants them their own read-only kit-to-collect
view — enforced in `api/kit-orders/index.ts` (filtered to their `coachId`
and to `ready`/`packed`/`collected` orders), not just hidden in the UI.

## Data model

See `db/schema.sql`. Same four core tables as the original spec —
`coaches`, `coach_extras` (kept in the schema, no longer surfaced in the UI),
`kit_orders`, `activity_log` — plus `settings`, a single row holding the
admin-configurable thresholds (production SLA days, urgency/escalation days,
refresh window months, supplier name), editable from **Settings** in the app.

### Importing real data — critical

Per the design handoff's data-integrity note: the source spreadsheet can have
multiple identical-looking rows for the same child (e.g. two separate
"Tracksuit" line items). **Every spreadsheet row is its own trackable
garment.** When writing an import script, insert one `kit_orders` row per
source row — never group/deduplicate by child + item name into a single row
with a quantity. `db/seed.sql` demonstrates this with Tshegofatso Seabela's
two separate Tracksuit lines.

## Live sync

Every screen polls its `/api` endpoint on an interval (6–10s depending on
the screen) rather than an instant push subscription. A change made on one
device shows up on another within that window, not instantly. If that ever
stops being good enough, the natural upgrade path is a dedicated realtime
service (Pusher/Ably) publishing from inside the relevant `/api` handlers —
the polling hooks (`useCoaches`, `useKitOrders`, `useActivityLog`,
`SettingsContext`) are the only places that would need to change.

## Project structure

```
api/                Vercel serverless functions — the only code that talks
                     to the database. _auth.ts verifies the Clerk session
                     and resolves {role, coachId}; _db.ts is the Postgres
                     client. Every handler checks isAdmin()/coachId itself.
db/
  schema.sql         Plain Postgres schema (no RLS — access control is in
                     the API layer, not the database)
  seed.sql           Demo data (local/staging only)
src/
  lib/
    apiClient.ts      fetch() wrapper that attaches the Clerk session token
    mutations.ts      Every insert/update goes through here, calling /api
    types.ts, dates.ts, kitOrderView.ts, messageTemplates.ts — unchanged
  contexts/
    AuthContext.tsx    Thin wrapper deriving {role, coachId, full_name} from
                       Clerk's user.publicMetadata
    SettingsContext.tsx, ToastContext.tsx
  hooks/               useCoaches / useKitOrders / useActivityLog — poll
                       the API on an interval
  components/, pages/  Same screens/modals as before
```

## Build / lint

```bash
npm run build   # tsc -b && vite build (frontend only)
npm run lint    # oxlint
npx tsc --noEmit -p tsconfig.api.json   # typecheck the /api functions
```
