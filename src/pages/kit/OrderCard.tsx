import { useState, type ChangeEvent, type MouseEvent } from 'react';
import { STAGES, STAGE_KEYS, type KitOrder } from '../../lib/types';
import { formatDisplayDate, daysSince, isUrgent } from '../../lib/dates';
import { printSummary, productionDaysElapsed, coachDisplayName } from '../../lib/kitOrderView';
import { advanceOrder, revertOrder, setPhotoProof } from '../../lib/mutations';
import { useToast } from '../../contexts/ToastContext';
import { useSettings } from '../../contexts/SettingsContext';

interface Props {
  order: KitOrder;
  coachMap: Map<string, string>;
  onOpenDetail: (id: string) => void;
}

export function OrderCard({ order, coachMap, onOpenDetail }: Props) {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const [signedByDraft, setSignedByDraft] = useState('');
  const [busy, setBusy] = useState(false);

  const coachName = coachDisplayName(order.coach_id, coachMap);
  const de = productionDaysElapsed(order);
  const overdue = order.stage === 'production' && de > settings.production_sla_days;

  let advanceLabel = 'Advance →';
  let advanceDisabled = false;
  if (order.stage === 'ordered') advanceLabel = 'Send to Supplier';
  if (order.stage === 'supplier') advanceLabel = 'Mark In Production';
  if (order.stage === 'production') advanceLabel = 'Mark Ready';
  if (order.stage === 'ready') advanceLabel = 'Mark Packed';
  if (order.stage === 'packed') {
    advanceLabel = 'Mark Collected';
    advanceDisabled = !signedByDraft.trim();
  }
  if (order.stage === 'collected') {
    advanceLabel = 'Mark Delivered → Archive';
    advanceDisabled = !order.photo_proof;
  }

  const stageIdx = STAGE_KEYS.indexOf(order.stage);
  const prevLabel = stageIdx > 0 ? STAGES[stageIdx - 1].label : null;

  async function handleAdvance(e: MouseEvent) {
    e.stopPropagation();
    setBusy(true);
    const msg = await advanceOrder(order, signedByDraft, coachName);
    setBusy(false);
    if (msg) showToast(msg);
  }

  async function handleRevert(e: MouseEvent) {
    e.stopPropagation();
    setBusy(true);
    const msg = await revertOrder(order);
    setBusy(false);
    if (msg) showToast(msg);
  }

  async function handlePhotoProof(e: ChangeEvent<HTMLInputElement>) {
    const msg = await setPhotoProof(order, e.target.checked);
    if (msg) showToast(msg);
  }

  return (
    <div
      onClick={() => onOpenDetail(order.id)}
      style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: 12,
        marginBottom: 10,
        cursor: 'pointer',
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{order.child_name}</div>
      <div style={{ color: 'var(--muted)', fontSize: 11.5, marginBottom: 6 }}>{order.venue}</div>
      <div className="chip" style={{ marginBottom: 6 }}>
        {order.item} · {order.size}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-4)', marginBottom: 2 }}>{printSummary(order)}</div>
      <div style={{ fontSize: 11, color: 'var(--text-4)', marginBottom: 8 }}>
        Extras: {order.extras} · Coach: {coachName}
      </div>

      {order.stage === 'production' && (
        <>
          <div style={{ fontSize: 11, fontWeight: 700, color: overdue ? 'var(--red)' : 'var(--amber)', marginBottom: 4 }}>
            {overdue ? `Day ${de} of ${settings.production_sla_days} · OVERDUE` : `Day ${de} of ${settings.production_sla_days} working days`}
          </div>
          <div style={{ background: 'var(--border-light)', borderRadius: 6, height: 6, overflow: 'hidden', marginBottom: 8 }}>
            <div
              style={{
                height: 6,
                width: `${Math.min(100, Math.round((de / settings.production_sla_days) * 100))}%`,
                background: overdue ? 'var(--red)' : 'var(--amber)',
              }}
            />
          </div>
        </>
      )}

      {order.stage === 'ready' && (
        <div style={{ fontSize: 11.5, color: 'var(--purple)', fontWeight: 600, marginBottom: 8 }}>
          Ready since {formatDisplayDate(order.ready_date)}
          {isUrgent(daysSince(order.ready_date) ?? 0, settings.urgency_days) && (
            <span style={{ color: 'var(--amber-text)', marginLeft: 6 }}>⚠ URGENT</span>
          )}
        </div>
      )}

      {order.stage === 'packed' && (
        <>
          <div style={{ fontSize: 11.5, color: 'var(--teal)', fontWeight: 600, marginBottom: 6 }}>
            Packed {formatDisplayDate(order.packed_date)}
          </div>
          <input
            value={signedByDraft}
            onChange={(e) => setSignedByDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Signed by…"
            className="field"
            style={{ fontSize: 12, padding: '6px 8px', marginBottom: 8 }}
          />
        </>
      )}

      {order.stage === 'collected' && (
        <>
          <div style={{ fontSize: 11.5, color: 'var(--orange)', fontWeight: 600, marginBottom: 2 }}>
            Signed for by {order.signed_by} · {formatDisplayDate(order.collected_date)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6 }}>Kit is with the coach — not yet distributed</div>
          <label onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
            <input type="checkbox" checked={order.photo_proof} onChange={(e) => void handlePhotoProof(e)} /> Handout photo received
          </label>
        </>
      )}

      {prevLabel && (
        <button
          onClick={(e) => void handleRevert(e)}
          disabled={busy}
          style={{
            border: 'none',
            background: 'none',
            color: 'var(--muted)',
            fontSize: 11,
            fontWeight: 600,
            padding: '4px 0',
            marginBottom: 4,
            cursor: busy ? 'not-allowed' : 'pointer',
            width: '100%',
            textAlign: 'left',
          }}
        >
          ← Move back to {prevLabel}
        </button>
      )}

      <button
        onClick={(e) => void handleAdvance(e)}
        disabled={advanceDisabled || busy}
        style={{
          border: 'none',
          cursor: advanceDisabled ? 'not-allowed' : 'pointer',
          background: advanceDisabled ? 'var(--border-light)' : 'var(--navy)',
          color: advanceDisabled ? '#B7BCCC' : '#fff',
          fontSize: 11.5,
          fontWeight: 700,
          padding: '7px 10px',
          borderRadius: 7,
          width: '100%',
        }}
      >
        {advanceLabel}
      </button>
    </div>
  );
}
