import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { coachDisplayName } from '../../../lib/kitOrderView';
import { escalateMessage } from '../../../lib/messageTemplates';

export function EscalateModal({
  orders,
  coachMap,
  urgencyDays,
  onClose,
}: {
  orders: KitOrder[];
  coachMap: Map<string, string>;
  urgencyDays: number;
  onClose: () => void;
}) {
  return (
    <ModalShell title="Escalate Overdue Collection" subtitle={`Coaches sitting on packed kit for ${urgencyDays}+ days`} onClose={onClose}>
      {orders.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No coach is overdue on collection.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {orders.map((o) => (
          <div key={o.id} style={{ background: 'var(--red-bg)', border: '1px solid var(--red-border)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: 'var(--red)' }}>
              {coachDisplayName(o.coach_id, coachMap)} · {o.child_name}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.5, marginBottom: 10 }}>{escalateMessage(o, coachMap)}</div>
            <CopyButton text={escalateMessage(o, coachMap)} label="Copy Message" />
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
