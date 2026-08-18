import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!user) return res.status(401).json({ error: 'Not signed in' });

  if (req.method === 'GET') {
    if (isAdmin(user)) {
      const orders = await sql`select * from kit_orders order by created_at asc`;
      return res.status(200).json(orders);
    }
    if (!user.coachId) return res.status(200).json([]);
    const orders = await sql`
      select * from kit_orders
      where coach_id = ${user.coachId} and stage in ('ready', 'packed', 'collected')
      order by created_at asc
    `;
    return res.status(200).json(orders);
  }

  if (req.method === 'POST') {
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    const {
      childName,
      venue,
      coachId,
      item,
      size,
      printName,
      printNumber,
      extras,
      parentName,
      parentContact,
      parentEmail,
    } = req.body ?? {};
    if (!childName) return res.status(400).json({ error: 'childName is required' });

    const [order] = await sql`
      insert into kit_orders (
        child_name, venue, coach_id, item, size, print_name, print_number, extras,
        parent_name, parent_contact, parent_email, stage, order_date
      ) values (
        ${childName}, ${venue || 'Unspecified venue'}, ${coachId || null}, ${item || 'Kit Item'}, ${size || '—'},
        ${printName || null}, ${printNumber || null}, ${(extras || 'None') as string}::extras_choice,
        ${parentName || null}, ${parentContact || null}, ${parentEmail || null}, 'ordered', ${today()}
      )
      returning *
    `;
    return res.status(201).json(order);
  }

  return res.status(405).json({ error: 'Method not allowed' });
});
