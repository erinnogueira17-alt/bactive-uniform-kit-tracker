import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClerkClient } from '@clerk/backend';
import { sql } from './_db.js';
import { requireAuth, isAdmin } from './_auth.js';
import { withErrorHandling } from './_wrap.js';

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { coachId, email, fullName } = req.body ?? {};
  if (!coachId || !email) return res.status(400).json({ error: 'coachId and email are required' });

  const [coach] = await sql`select id, name from coaches where id = ${coachId}`;
  if (!coach) return res.status(404).json({ error: 'Coach not found' });

  try {
    await clerk.invitations.createInvitation({
      emailAddress: email,
      publicMetadata: { role: 'coach', coachId, fullName: fullName ?? coach.name },
      ...(process.env.CLERK_INVITE_REDIRECT_URL ? { redirectUrl: process.env.CLERK_INVITE_REDIRECT_URL } : {}),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to send invite';
    return res.status(400).json({ error: message });
  }

  await sql`update coaches set email = ${email} where id = ${coachId}`;
  return res.status(200).json({ ok: true });
});
