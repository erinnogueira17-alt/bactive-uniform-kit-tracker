import { useKitOrders } from '../../hooks/useKitOrders';
import { useSettings } from '../../contexts/SettingsContext';
import { daysSince, formatDisplayDate, isUrgent } from '../../lib/dates';
import { printSummary } from '../../lib/kitOrderView';
import type { KitOrder, KitStage } from '../../lib/types';

const SECTIONS: { stage: KitStage; label: string; color: string }[] = [
  { stage: 'ready', label: 'Ready for Collection', color: '#8B5CF6' },
  { stage: 'packed', label: 'Packed at Office', color: '#0EA5A0' },
  { stage: 'collected', label: 'With You (Signed For)', color: '#FF6A39' },
];

export function CoachKitView() {
  const { orders, loading } = useKitOrders();
  const { settings } = useSettings();

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '20px 16px 60px' }}>
      <div className="heading-font" style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>
        Your Kit to Collect
      </div>
      <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>
        Kits assigned to you that are ready, packed, or already in your hands. This list is read-only — Gilda updates
        collection details on her side.
      </div>

      {loading && <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading…</div>}

      {!loading &&
        SECTIONS.map((section) => {
          const items = orders.filter((o) => o.stage === section.stage);
          if (items.length === 0) return null;
          return (
            <div key={section.stage} style={{ marginBottom: 24 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: section.color, marginBottom: 10 }}>
                {section.label} ({items.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map((o) => (
                  <CoachOrderCard key={o.id} order={o} urgencyDays={settings.urgency_days} />
                ))}
              </div>
            </div>
          );
        })}

      {!loading && orders.length === 0 && (
        <div style={{ color: 'var(--muted)', fontSize: 13.5, background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
          Nothing waiting for you right now.
        </div>
      )}
    </div>
  );
}

function CoachOrderCard({ order, urgencyDays }: { order: KitOrder; urgencyDays: number }) {
  const daysReady = daysSince(order.ready_date) ?? 0;
  const daysPacked = daysSince(order.packed_date) ?? 0;

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 14 }}>
      <div style={{ fontWeight: 700, fontSize: 15 }}>{order.child_name}</div>
      <div style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 8 }}>{order.venue}</div>
      <div className="chip" style={{ marginBottom: 8 }}>
        {order.item} · {order.size}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-4)', marginBottom: 8 }}>{printSummary(order)}</div>

      {order.stage === 'ready' && (
        <div style={{ fontSize: 12.5, color: 'var(--purple)', fontWeight: 600 }}>
          Ready since {formatDisplayDate(order.ready_date)}
          {isUrgent(daysReady, urgencyDays) && <span style={{ color: 'var(--amber-text)', marginLeft: 6 }}>⚠ URGENT</span>}
        </div>
      )}
      {order.stage === 'packed' && (
        <div style={{ fontSize: 12.5, color: 'var(--teal)', fontWeight: 600 }}>
          Packed {formatDisplayDate(order.packed_date)}
          {isUrgent(daysPacked, urgencyDays) && <span style={{ color: 'var(--red)', marginLeft: 6 }}>Overdue for collection</span>}
        </div>
      )}
      {order.stage === 'collected' && (
        <>
          <div style={{ fontSize: 12.5, color: 'var(--orange)', fontWeight: 600 }}>
            Signed for by {order.signed_by} · {formatDisplayDate(order.collected_date)}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>Kit is with you — not yet marked distributed to the child.</div>
        </>
      )}
    </div>
  );
}
