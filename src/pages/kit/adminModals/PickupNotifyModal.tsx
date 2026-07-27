import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { coachDisplayName } from '../../../lib/kitOrderView';
import { pickupMessage } from '../../../lib/messageTemplates';

export function PickupNotifyModal({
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
  const messages = orders.map((o) => ({ order: o, ...pickupMessage(o, coachMap, urgencyDays) }));
  const allText = messages.map((m) => m.text).join('\n\n');

  return (
    <ModalShell title="Notify Coaches — Ready for Pickup" subtitle="Triaged by how long each kit has been waiting" onClose={onClose}>
      {orders.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>Nothing ready for collection right now.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
        {messages.map(({ order, text, urgentLabel }) => (
          <div key={order.id} style={{ background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>
                {coachDisplayName(order.coach_id, coachMap)} · {order.child_name}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--amber-text)' }}>{urgentLabel}</div>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.5, marginBottom: 10 }}>{text}</div>
            <CopyButton text={text} label="Copy Message" />
          </div>
        ))}
      </div>
      {orders.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <CopyButton text={allText} label="Copy All Messages" background="var(--purple)" />
        </div>
      )}
    </ModalShell>
  );
}
