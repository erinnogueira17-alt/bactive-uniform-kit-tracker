import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_db.js';
import { requireAuth, isAdmin } from '../_auth.js';
import { STAGES, STAGE_KEYS } from '../../src/lib/types.js';
import { withErrorHandling } from '../_wrap.js';

const today = () => new Date().toISOString().slice(0, 10);

export default withErrorHandling(async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireAuth(req);
  if (!isAdmin(user)) return res.status(403).json({ error: 'Admin access required' });

  const id = req.query.id as string;

  if (req.method === 'DELETE') {
    const [deleted] = await sql`delete from kit_orders where id = ${id} returning child_name`;
    if (!deleted) return res.status(404).json({ error: 'Order not found' });
    await sql`insert into activity_log (date, text) values (${today()}, ${`${deleted.child_name}'s kit order deleted`})`;
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });

  const { action } = req.body ?? {};

  const [order] = await sql`select * from kit_orders where id = ${id}`;
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (action === 'advance') {
    const idx = STAGE_KEYS.indexOf(order.stage);
    if (idx >= STAGE_KEYS.length - 1) return res.status(200).json(order);
    const nextStage = STAGE_KEYS[idx + 1];
    const { signedByDraft, coachName } = req.body ?? {};

    const poDate = order.stage === 'ordered' ? today() : order.po_date;
    const readyDate = order.stage === 'production' ? today() : order.ready_date;
    const packedDate = order.stage === 'ready' ? today() : order.packed_date;
    const signedBy =
      order.stage === 'packed' ? (signedByDraft && signedByDraft.trim() ? signedByDraft.trim() : coachName ?? 'Unassigned') : order.signed_by;
    const collectedDate = order.stage === 'packed' ? today() : order.collected_date;
    const distributedDate = order.stage === 'collected' ? today() : order.distributed_date;

    const [updated] = await sql`
      update kit_orders set
        stage = ${nextStage}::kit_stage,
        po_date = ${poDate},
        ready_date = ${readyDate},
        packed_date = ${packedDate},
        signed_by = ${signedBy},
        collected_date = ${collectedDate},
        distributed_date = ${distributedDate}
      where id = ${id}
      returning *
    `;
    return res.status(200).json(updated);
  }

  if (action === 'revert') {
    const idx = STAGE_KEYS.indexOf(order.stage);
    if (idx <= 0) return res.status(200).json(order);
    const prevStage = STAGE_KEYS[idx - 1];

    const poDate = order.stage === 'supplier' ? null : order.po_date;
    const readyDate = order.stage === 'ready' ? null : order.ready_date;
    const packedDate = order.stage === 'packed' ? null : order.packed_date;
    const signedBy = order.stage === 'collected' ? null : order.signed_by;
    const collectedDate = order.stage === 'collected' ? null : order.collected_date;
    const distributedDate = order.stage === 'distributed' ? null : order.distributed_date;
    const photoProof = order.stage === 'distributed' ? false : order.photo_proof;

    const [updated] = await sql`
      update kit_orders set
        stage = ${prevStage}::kit_stage,
        po_date = ${poDate},
        ready_date = ${readyDate},
        packed_date = ${packedDate},
        signed_by = ${signedBy},
        collected_date = ${collectedDate},
        distributed_date = ${distributedDate},
        photo_proof = ${photoProof}
      where id = ${id}
      returning *
    `;
    await sql`insert into activity_log (date, text) values (${today()}, ${`${order.child_name}'s kit order moved back to "${STAGES[idx - 1].label}"`})`;
    return res.status(200).json(updated);
  }

  if (action === 'setPhotoProof') {
    const { value } = req.body ?? {};
    const [updated] = await sql`update kit_orders set photo_proof = ${!!value} where id = ${id} returning *`;
    return res.status(200).json(updated);
  }

  return res.status(400).json({ error: 'Unknown action' });
});
