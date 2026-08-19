import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

  const id = req.query.id as string;

  if (req.method === 'DELETE') {
    const [deleted] = await sql`delete from stock_items where id = ${id} returning id`;
    if (!deleted) return res.status(404).json({ error: 'Stock item not found' });
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'PATCH') {
    const { delta } = req.body ?? {};
    if (typeof delta !== 'number') return res.status(400).json({ error: 'delta must be a number' });

    const [updated] = await sql`
      update stock_items set quantity = greatest(0, quantity + ${delta})
      where id = ${id}
      returning *
    `;
    if (!updated) return res.status(404).json({ error: 'Stock item not found' });
    return res.status(200).json(updated);
  }

  return res.status(405).json({ error: 'Method not allowed' });
});
