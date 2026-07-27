// Admin-only edge function: creates (or re-invites) a Supabase Auth user for
// a coach and links it to their `coaches` row via `profiles.coach_id`.
//
// The service-role key never leaves this function — it's read from a
// function secret (`SUPABASE_SERVICE_ROLE_KEY`), set with:
//   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<your service role key>
// Deploy with: supabase functions deploy admin-invite-coach
import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return json({ error: 'Missing Authorization header' }, 401);
    }

    const { coachId, email, fullName } = await req.json();
    if (!coachId || !email) {
      return json({ error: 'coachId and email are required' }, 400);
    }

    const callerClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user: caller },
    } = await callerClient.auth.getUser();
    if (!caller) return json({ error: 'Invalid session' }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: callerProfile } = await admin.from('profiles').select('role').eq('id', caller.id).single();
    if (callerProfile?.role !== 'admin') {
      return json({ error: 'Only admins can invite coaches' }, 403);
    }

    const { data: coach, error: coachErr } = await admin.from('coaches').select('id, name').eq('id', coachId).single();
    if (coachErr || !coach) return json({ error: 'Coach not found' }, 404);

    const { data: invited, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName ?? coach.name },
    });
    if (inviteErr) return json({ error: inviteErr.message }, 400);

    const newUserId = invited.user.id;

    const { error: profileErr } = await admin
      .from('profiles')
      .update({ role: 'coach', coach_id: coachId, full_name: fullName ?? coach.name })
      .eq('id', newUserId);
    if (profileErr) return json({ error: profileErr.message }, 400);

    await admin.from('coaches').update({ email }).eq('id', coachId);

    return json({ ok: true, userId: newUserId });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
