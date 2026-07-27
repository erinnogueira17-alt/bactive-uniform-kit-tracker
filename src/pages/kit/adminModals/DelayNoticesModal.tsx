import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { delayMessageText } from '../../../lib/messageTemplates';

export function DelayNoticesModal({ orders, slaDays, onClose }: { orders: KitOrder[]; slaDays: number; onClose: () => void }) {
  return (
    <ModalShell title="Delay Notices for Parents" subtitle={`Overdue kit orders (past ${slaDays} working days in production)`} onClose={onClose}>
      {orders.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>Nothing overdue right now — nice.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {orders.map((o) => (
          <div key={o.id} style={{ background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{o.child_name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.5, marginBottom: 10 }}>{delayMessageText(o)}</div>
            <CopyButton text={delayMessageText(o)} label="Copy Message" />
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
