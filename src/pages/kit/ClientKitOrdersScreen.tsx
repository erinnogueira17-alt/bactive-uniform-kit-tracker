import { useMemo, useState } from 'react';
import { useCoaches } from '../../hooks/useCoaches';
import { useKitOrders } from '../../hooks/useKitOrders';
import { useSettings } from '../../contexts/SettingsContext';
import { StatCard } from '../../components/StatCard';
import { STAGES } from '../../lib/types';
import { OrderCard } from './OrderCard';
import { OrderDetailDrawer } from './OrderDetailDrawer';
import { NewOrderModal } from './NewOrderModal';
import { daysSince, formatDisplayDate, isUrgent } from '../../lib/dates';
import { isProductionOverdue, coachDisplayName } from '../../lib/kitOrderView';
import { PurchaseOrderModal } from './adminModals/PurchaseOrderModal';
import { DelayNoticesModal } from './adminModals/DelayNoticesModal';
import { StatusReportModal } from './adminModals/StatusReportModal';
import { PickupNotifyModal } from './adminModals/PickupNotifyModal';
import { CollectionSheetModal } from './adminModals/CollectionSheetModal';
import { EscalateModal } from './adminModals/EscalateModal';
import { SupplierCollectionModal } from './adminModals/SupplierCollectionModal';

type ModalType = 'po' | 'delay' | 'prodReport' | 'pickup' | 'collectionSheet' | 'escalate' | 'supplierCollection' | null;

const BOARD_STAGES = STAGES.filter((s) => s.key !== 'distributed');
const ARCHIVE_COLS = '1.4fr 1.4fr 1.2fr 1fr 1fr';

export function ClientKitOrdersScreen() {
  const { coaches } = useCoaches();
  const { orders } = useKitOrders();
  const { settings } = useSettings();
  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);

  const coachMap = useMemo(() => new Map(coaches.map((c) => [c.id, c.name])), [coaches]);

  const activeOrders = orders.filter((o) => o.stage !== 'distributed');
  const overdueOrders = activeOrders.filter((o) => isProductionOverdue(o, settings.production_sla_days));
  const awaitingOrders = orders.filter((o) => ['ready', 'packed', 'collected'].includes(o.stage));
  const archivedOrders = orders.filter((o) => o.stage === 'distributed');

  const orderedOrders = orders.filter((o) => o.stage === 'ordered');
  const productionOrders = orders.filter((o) => o.stage === 'production');
  const onTrackProdOrders = productionOrders.filter((o) => !isProductionOverdue(o, settings.production_sla_days));
  const readyOrders = orders.filter((o) => o.stage === 'ready');
  const packedOrders = orders.filter((o) => o.stage === 'packed');
  const escalateOrders = packedOrders.filter((o) => isUrgent(daysSince(o.packed_date) ?? 0, settings.urgency_days));

  const detailOrder = detailOrderId ? orders.find((o) => o.id === detailOrderId) ?? null : null;

  return (
    <div className="page-container">
      <div className="stat-grid">
        <StatCard label="Active Orders" value={activeOrders.length} />
        <StatCard label="Overdue at Supplier" value={overdueOrders.length} color="var(--red)" />
        <StatCard label="Awaiting Pickup / Handover" value={awaitingOrders.length} color="var(--amber)" />
        <StatCard label="Loop Closed (Photo Proof)" value={archivedOrders.length} color="var(--green)" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div className="heading-font" style={{ fontWeight: 700, fontSize: 16.5 }}>
          Client Kit Pipeline
        </div>
        <button className="btn btn-primary" onClick={() => setNewOrderOpen(true)}>
          + New Order
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,minmax(0,1fr))', gap: 10, paddingBottom: 14 }}>
        {BOARD_STAGES.map((col) => {
          const colOrders = orders.filter((o) => o.stage === col.key);
          return (
            <div key={col.key} style={{ minWidth: 0, background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 12.5, color: col.color }}>{col.label}</div>
                <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 999, fontSize: 11, fontWeight: 700, padding: '2px 8px', color: 'var(--text-4)' }}>
                  {colOrders.length}
                </div>
              </div>

              {colOrders.map((o) => (
                <OrderCard key={o.id} order={o} coachMap={coachMap} onOpenDetail={setDetailOrderId} />
              ))}

              {col.key === 'ordered' && (
                <button
                  className="btn"
                  disabled={orderedOrders.length === 0}
                  onClick={() => setModal('po')}
                  style={{
                    width: '100%',
                    background: col.color,
                    color: '#fff',
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '8px 10px',
                    borderRadius: 8,
                    opacity: orderedOrders.length === 0 ? 0.5 : 1,
                  }}
                >
                  Generate Purchase Order
                </button>
              )}

              {col.key === 'production' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button className="btn" onClick={() => setModal('delay')} style={{ background: 'var(--amber-bg)', color: 'var(--amber-text)', fontSize: 11.5, padding: '8px 10px' }}>
                    Delay Notices
                  </button>
                  <button className="btn" onClick={() => setModal('prodReport')} style={{ background: 'var(--border-light)', color: 'var(--text-3)', fontSize: 11.5, padding: '8px 10px' }}>
                    Status Report
                  </button>
                </div>
              )}

              {col.key === 'ready' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button className="btn" onClick={() => setModal('supplierCollection')} style={{ background: 'var(--orange)', color: '#fff', fontSize: 11.5, padding: '8px 10px' }}>
                    Collect from Supplier
                  </button>
                  <button className="btn" onClick={() => setModal('pickup')} style={{ background: 'var(--purple)', color: '#fff', fontSize: 11.5, padding: '8px 10px' }}>
                    Notify Coaches — Ready
                  </button>
                </div>
              )}

              {col.key === 'packed' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button className="btn" onClick={() => setModal('collectionSheet')} style={{ background: 'var(--teal)', color: '#fff', fontSize: 11.5, padding: '8px 10px' }}>
                    Collection Sheet
                  </button>
                  <button className="btn" onClick={() => setModal('escalate')} style={{ background: 'var(--red-bg)', color: 'var(--red)', fontSize: 11.5, padding: '8px 10px' }}>
                    Escalate Overdue
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 8, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border-light)' }}>
          <div className="heading-font" style={{ fontWeight: 700, fontSize: 15 }}>
            Delivered Archive
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
            Closed loops with photo proof — moved out of the active board, kept here as the permanent record.
          </div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: ARCHIVE_COLS,
            padding: '10px 22px',
            background: 'var(--panel-bg-2)',
            borderBottom: '1px solid var(--border-light)',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
          }}
        >
          <div>Child</div>
          <div>Venue</div>
          <div>Coach</div>
          <div>Signed For</div>
          <div>Delivered</div>
        </div>
        {archivedOrders.map((o) => (
          <div
            key={o.id}
            onClick={() => setDetailOrderId(o.id)}
            style={{ display: 'grid', gridTemplateColumns: ARCHIVE_COLS, padding: '12px 22px', borderBottom: '1px solid var(--border-light)', fontSize: 13, cursor: 'pointer' }}
          >
            <div style={{ fontWeight: 700 }}>{o.child_name}</div>
            <div style={{ color: 'var(--text-4)' }}>{o.venue}</div>
            <div>{coachDisplayName(o.coach_id, coachMap)}</div>
            <div>{formatDisplayDate(o.collected_date)}</div>
            <div style={{ color: 'var(--green)', fontWeight: 600 }}>✓ {formatDisplayDate(o.distributed_date)}</div>
          </div>
        ))}
        {archivedOrders.length === 0 && (
          <div style={{ padding: '24px 22px', color: 'var(--muted)', fontSize: 13 }}>
            No kit has closed the loop yet — nothing in the source data has a photo-proof handout logged. As soon as an order is marked delivered
            above, it will appear here.
          </div>
        )}
      </div>

      {detailOrder && <OrderDetailDrawer order={detailOrder} coachMap={coachMap} onClose={() => setDetailOrderId(null)} />}
      {newOrderOpen && <NewOrderModal coaches={coaches} onClose={() => setNewOrderOpen(false)} />}

      {modal === 'po' && <PurchaseOrderModal orders={orderedOrders} supplierName={settings.supplier_name} onClose={() => setModal(null)} />}
      {modal === 'delay' && <DelayNoticesModal orders={overdueOrders} slaDays={settings.production_sla_days} onClose={() => setModal(null)} />}
      {modal === 'prodReport' && (
        <StatusReportModal
          overdue={overdueOrders}
          onTrack={onTrackProdOrders}
          slaDays={settings.production_sla_days}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'pickup' && <PickupNotifyModal orders={readyOrders} coachMap={coachMap} urgencyDays={settings.urgency_days} onClose={() => setModal(null)} />}
      {modal === 'supplierCollection' && <SupplierCollectionModal orders={readyOrders} supplierName={settings.supplier_name} onClose={() => setModal(null)} />}
      {modal === 'collectionSheet' && <CollectionSheetModal orders={packedOrders} coachMap={coachMap} onClose={() => setModal(null)} />}
      {modal === 'escalate' && <EscalateModal orders={escalateOrders} coachMap={coachMap} urgencyDays={settings.urgency_days} onClose={() => setModal(null)} />}
    </div>
  );
}
