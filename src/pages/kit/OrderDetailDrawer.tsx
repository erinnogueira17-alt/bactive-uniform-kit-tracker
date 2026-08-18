import { useState } from 'react';
import { STAGES, STAGE_KEYS, type KitOrder } from '../../lib/types';
import { formatDisplayDate } from '../../lib/dates';
import { printSummary, coachDisplayName, buildTimeline } from '../../lib/kitOrderView';
import { revertOrder, deleteOrder } from '../../lib/mutations';
import { useToast } from '../../contexts/ToastContext';

interface Props {
  order: KitOrder;
  coachMap: Map<string, string>;
  onClose: () => void;
}

export function OrderDetailDrawer({ order, coachMap, onClose }: Props) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const timeline = buildTimeline(order);
  const stageIdx = STAGE_KEYS.indexOf(order.stage);
  const prevLabel = stageIdx > 0 ? STAGES[stageIdx - 1].label : null;

  async function handleRevert() {
    setBusy(true);
    const msg = await revertOrder(order);
    setBusy(false);
    if (msg) showToast(msg);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete this kit order for "${order.child_name}"? This can't be undone.`)) return;
    setBusy(true);
    const msg = await deleteOrder(order);
    setBusy(false);
    if (msg) {
      showToast(msg);
      return;
    }
    showToast('Order deleted');
    onClose();
  }

  return (
    <div className="overlay" style={{ zIndex: 40 }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 420,
          maxWidth: '92vw',
          background: '#fff',
          boxShadow: '-8px 0 30px rgba(16,27,61,0.15)',
          padding: 28,
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <div className="heading-font" style={{ fontWeight: 700, fontSize: 19 }}>
            {order.child_name}
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--muted)' }}>
            ×
          </button>
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>{order.venue}</div>
        <div className="chip" style={{ marginBottom: 4, padding: '3px 8px', fontSize: 12 }}>
          {order.item} · {order.size}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8 }}>
          Coach: {coachDisplayName(order.coach_id, coachMap)} · Ordered {formatDisplayDate(order.order_date)}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          {prevLabel && (
            <button
              onClick={() => void handleRevert()}
              disabled={busy}
              style={{
                border: '1px solid var(--border)',
                background: '#fff',
                color: 'var(--text-3)',
                fontSize: 11.5,
                fontWeight: 600,
                padding: '6px 10px',
                borderRadius: 7,
                cursor: busy ? 'not-allowed' : 'pointer',
              }}
            >
              ← Move back to {prevLabel}
            </button>
          )}
          <button
            onClick={() => void handleDelete()}
            disabled={busy}
            style={{
              border: '1px solid var(--red)',
              background: '#fff',
              color: 'var(--red)',
              fontSize: 11.5,
              fontWeight: 600,
              padding: '6px 10px',
              borderRadius: 7,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            Delete order
          </button>
        </div>

        <div style={{ background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
          <div className="field-label" style={{ marginBottom: 6 }}>
            Custom Print
          </div>
          <div style={{ fontSize: 13 }}>{printSummary(order)}</div>
          <div className="field-label" style={{ margin: '10px 0 4px' }}>
            Extras
          </div>
          <div style={{ fontSize: 13 }}>{order.extras}</div>
        </div>

        <div style={{ background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 20 }}>
          <div className="field-label" style={{ marginBottom: 6 }}>
            Parent / Guardian
          </div>
          <div style={{ fontSize: 13 }}>{order.parent_name || '—'}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-4)' }}>
            {order.parent_contact || '—'} · {order.parent_email || '—'}
          </div>
        </div>

        <div className="heading-font" style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
          Progress
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {timeline.map((step) => (
            <div key={step.key} style={{ display: 'flex', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: step.dotColor, flexShrink: 0, marginTop: 2 }} />
                <div style={{ width: 2, flex: 1, background: 'var(--border)', minHeight: 22 }} />
              </div>
              <div style={{ paddingBottom: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: step.labelColor }}>{step.label}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{step.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
