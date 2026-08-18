import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_db.js';
import { requireAuth, isAdmin } from './_auth.js';
import { withErrorHandling } from './_wrap.js';

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const entries = await sql`select * from activity_log order by created_at desc limit 100`;
  return res.status(200).json(entries);
});
