import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

  if (req.method === 'GET') {
    const items = await sql`select * from stock_items order by item, size`;
    return res.status(200).json(items);
  }

  if (req.method === 'POST') {
    const { item, size, quantity } = req.body ?? {};
    if (!item || !String(item).trim()) return res.status(400).json({ error: 'item is required' });

    const [row] = await sql`
      insert into stock_items (item, size, quantity)
      values (${String(item).trim()}, ${size ? String(size).trim() : ''}, ${Number(quantity) || 0})
      on conflict (item, size) do update set quantity = stock_items.quantity + excluded.quantity
      returning *
    `;
    return res.status(201).json(row);
  }

  return res.status(405).json({ error: 'Method not allowed' });
});
