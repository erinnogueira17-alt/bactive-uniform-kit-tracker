import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { orderIds } = req.body ?? {};
  if (!Array.isArray(orderIds) || orderIds.length === 0) return res.status(200).json({ ok: true });

  const poDate = today();
  await sql`update kit_orders set stage = 'supplier', po_date = ${poDate} where id = any(${orderIds}::uuid[]) and stage = 'ordered'`;
  await sql`insert into activity_log (date, text) values (${poDate}, ${`Purchase order generated — ${orderIds.length} order(s) sent to supplier`})`;

  return res.status(200).json({ ok: true });
});
