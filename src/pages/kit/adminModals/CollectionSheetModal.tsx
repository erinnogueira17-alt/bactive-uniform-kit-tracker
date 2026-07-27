import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { coachDisplayName } from '../../../lib/kitOrderView';
import { buildCollectionSheetText } from '../../../lib/messageTemplates';
import { formatDisplayDate } from '../../../lib/dates';

const COLS = '1.3fr 1.2fr 1.3fr 1.5fr 1fr';

export function CollectionSheetModal({ orders, coachMap, onClose }: { orders: KitOrder[]; coachMap: Map<string, string>; onClose: () => void }) {
  return (
    <ModalShell title="Kit Collection Sheet" subtitle="Coaches with kit packed and waiting at the office" onClose={onClose}>
      {orders.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12 }}>Nothing packed and waiting right now.</div>}
      <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', marginBottom: 18 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: COLS,
            padding: '9px 12px',
            background: 'var(--panel-bg-2)',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: 'var(--muted)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>Coach</div>
          <div>Venue</div>
          <div>Child</div>
          <div>Item</div>
          <div>Packed</div>
        </div>
        {orders.map((o) => (
          <div key={o.id} style={{ display: 'grid', gridTemplateColumns: COLS, padding: '9px 12px', fontSize: 12.5, borderBottom: '1px solid var(--border-light)' }}>
            <div>{coachDisplayName(o.coach_id, coachMap)}</div>
            <div>{o.venue}</div>
            <div>{o.child_name}</div>
            <div>{o.item}</div>
            <div>{formatDisplayDate(o.packed_date)}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <CopyButton text={buildCollectionSheetText(orders, coachMap)} label="Copy as Text" background="var(--teal)" />
      </div>
    </ModalShell>
  );
}
