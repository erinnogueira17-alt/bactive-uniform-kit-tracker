import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_db.js';
import { requireAuth, isAdmin } from './_auth.js';
import { withErrorHandling } from './_wrap.js';

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!user) return res.status(401).json({ error: 'Not signed in' });

  if (req.method === 'GET') {
    const [settings] = await sql`select * from settings where id = true`;
    return res.status(200).json(settings);
  }

  if (req.method === 'PATCH') {
    if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
    const { production_sla_days, urgency_days, refresh_months, supplier_name } = req.body ?? {};
    const [current] = await sql`select * from settings where id = true`;
    const [updated] = await sql`
      update settings set
        production_sla_days = ${production_sla_days ?? current.production_sla_days},
        urgency_days = ${urgency_days ?? current.urgency_days},
        refresh_months = ${refresh_months ?? current.refresh_months},
        supplier_name = ${supplier_name ?? current.supplier_name}
      where id = true
      returning *
    `;
    return res.status(200).json(updated);
  }

  return res.status(405).json({ error: 'Method not allowed' });
});
