import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

  if (req.method === 'GET') {
    const coaches = await sql`select * from coaches order by name`;
    return res.status(200).json(coaches);
  }

  if (req.method === 'POST') {
    const {
      name,
      daysPerWeek,
      shortSleeveSize,
      shortSleeveCount,
      longSleeveSize,
      longSleeveCount,
      capType,
      capCount,
      collarCount,
    } = req.body ?? {};
    if (!name || !daysPerWeek) return res.status(400).json({ error: 'name and daysPerWeek are required' });

    const issuedAt = today();
    const [coach] = await sql`
      insert into coaches (
        name, days_per_week, short_sleeve_size, short_sleeve_issued_at, short_sleeve_count,
        long_sleeve_size, long_sleeve_issued_at, long_sleeve_count, cap_type, cap_count, collar_count,
        status, owed_items
      ) values (
        ${name}, ${daysPerWeek}, ${shortSleeveSize}, ${issuedAt}, ${shortSleeveCount},
        ${longSleeveSize}, ${issuedAt}, ${longSleeveCount}, ${capType}, ${capCount}, ${collarCount},
        'active', '[]'
      )
      returning *
    `;
    await sql`insert into activity_log (date, text) values (${issuedAt}, ${`${name} added as new coach`})`;
    return res.status(201).json(coach);
  }

  return res.status(405).json({ error: 'Method not allowed' });
});
