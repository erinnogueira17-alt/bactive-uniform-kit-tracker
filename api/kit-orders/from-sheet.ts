import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

// Receives new rows pushed from the "Diski New Orders" Google Sheet via Apps Script.
// Authenticated with a shared secret (not Clerk) since the caller is Google, not a signed-in user.
export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const secret = req.headers['x-sheet-secret'];
  if (!process.env.SHEET_SYNC_SECRET || secret !== process.env.SHEET_SYNC_SECRET) {
    return res.status(401).json({ error: 'Invalid sync secret' });
  }

  const { childName, venue, item, size, printName, printNumber, extras, coachName, parentName, parentContact, parentEmail, orderDate } =
    req.body ?? {};
  if (!childName) return res.status(400).json({ error: 'childName is required' });

  let coachId: string | null = null;
  if (coachName && String(coachName).trim()) {
    const [match] = await sql`select id from coaches where lower(name) = lower(${String(coachName).trim()}) limit 1`;
    coachId = match?.id ?? null;
  }

  const validExtras = ['None', 'Socks', 'Cap'].includes(extras) ? extras : 'None';

  const [order] = await sql`
    insert into kit_orders (
      child_name, venue, coach_id, item, size, print_name, print_number, extras,
      parent_name, parent_contact, parent_email, stage, order_date
    ) values (
      ${childName}, ${venue || 'Unspecified venue'}, ${coachId}, ${item || 'Kit Item'}, ${size || '—'},
      ${printName || null}, ${printNumber || null}, ${validExtras}::extras_choice,
      ${parentName || null}, ${parentContact || null}, ${parentEmail || null}, 'ordered', ${orderDate || today()}
    )
    returning *
  `;

  if (coachName && String(coachName).trim() && !coachId) {
    await sql`insert into activity_log (date, text) values (${today()}, ${`Sheet import: coach "${String(coachName).trim()}" not recognized for ${childName} — order created as Unassigned`})`;
  }

  return res.status(201).json({ ok: true, id: order.id, coachMatched: !!coachId });
});
