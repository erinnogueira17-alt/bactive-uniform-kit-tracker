import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });

  const id = req.query.id as string;
  const { action } = req.body ?? {};

  const [coach] = await sql`select * from coaches where id = ${id}`;
  if (!coach) return res.status(404).json({ error: 'Coach not found' });

  if (action === 'updateUniform') {
    const draft = req.body?.draft ?? {};
    const shortChanged = draft.shortSleeveSize !== coach.short_sleeve_size || draft.shortSleeveCount !== coach.short_sleeve_count;
    const longChanged = draft.longSleeveSize !== coach.long_sleeve_size || draft.longSleeveCount !== coach.long_sleeve_count;
    const capChanged = draft.capType !== coach.cap_type || draft.capCount !== coach.cap_count;
    const collarChanged = draft.collarCount !== coach.collar_count;

    if (!shortChanged && !longChanged && !capChanged && !collarChanged) {
      return res.status(200).json(coach);
    }

    const [updated] = await sql`
      update coaches set
        short_sleeve_size = ${draft.shortSleeveSize},
        short_sleeve_count = ${draft.shortSleeveCount},
        short_sleeve_issued_at = ${shortChanged ? today() : coach.short_sleeve_issued_at},
        long_sleeve_size = ${draft.longSleeveSize},
        long_sleeve_count = ${draft.longSleeveCount},
        long_sleeve_issued_at = ${longChanged ? today() : coach.long_sleeve_issued_at},
        cap_type = ${draft.capType},
        cap_count = ${draft.capCount},
        collar_count = ${draft.collarCount}
      where id = ${id}
      returning *
    `;

    const changes: string[] = [];
    if (shortChanged) changes.push(`Short Sleeve → ${draft.shortSleeveSize} ×${draft.shortSleeveCount} (refresh reset)`);
    if (longChanged) changes.push(`Long Sleeve → ${draft.longSleeveSize} ×${draft.longSleeveCount} (refresh reset)`);
    if (capChanged) changes.push(`Cap → ${draft.capType} ×${draft.capCount}`);
    if (collarChanged) changes.push(`Collar ×${draft.collarCount}`);
    await sql`insert into activity_log (date, text) values (${today()}, ${`${coach.name} uniform updated: ${changes.join(', ')}`})`;

    return res.status(200).json(updated);
  }

  if (action === 'offboard') {
    const owed: string[] = [];
    if (coach.short_sleeve_count) owed.push(`1x Short Sleeve (${coach.short_sleeve_size})`);
    if (coach.long_sleeve_count) owed.push(`1x Long Sleeve (${coach.long_sleeve_size})`);
    if (coach.cap_count) owed.push('1x Cap');
    if (coach.collar_count) owed.push('1x Collar Top');

    const [updated] = await sql`
      update coaches set status = 'terminated', owed_items = ${JSON.stringify(owed)}::jsonb
      where id = ${id}
      returning *
    `;
    await sql`insert into activity_log (date, text) values (${today()}, ${`${coach.name} marked Terminated — owes ${owed.length} items`})`;
    return res.status(200).json(updated);
  }

  if (action === 'markReturned') {
    const [updated] = await sql`update coaches set owed_items = '[]' where id = ${id} returning *`;
    await sql`insert into activity_log (date, text) values (${today()}, ${`${coach.name} returned all outstanding uniform`})`;
    return res.status(200).json(updated);
  }

  return res.status(400).json({ error: 'Unknown action' });
});
