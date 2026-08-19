import { useState, type CSSProperties } from 'react';
import { useStockItems } from '../../hooks/useStockItems';
import { StatCard } from '../../components/StatCard';
import { addStockItem, adjustStockQuantity, deleteStockItem } from '../../lib/mutations';
import { useToast } from '../../contexts/ToastContext';
import type { StockItem } from '../../lib/types';

const GRID_COLS = '2fr 1.2fr 1fr 1.6fr';

export function StockTakeScreen() {
  const { items, loading } = useStockItems();
  const { showToast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const totalUnits = items.reduce((n, i) => n + i.quantity, 0);
  const lowStockCount = items.filter((i) => i.quantity <= 2).length;

  async function handleAdjust(item: StockItem, delta: number) {
    setBusyId(item.id);
    const msg = await adjustStockQuantity(item, delta);
    setBusyId(null);
    if (msg) showToast(msg);
  }

  async function handleDelete(item: StockItem) {
    if (!window.confirm(`Remove "${item.item}${item.size ? ` (${item.size})` : ''}" from stock take entirely?`)) return;
    setBusyId(item.id);
    const msg = await deleteStockItem(item);
    setBusyId(null);
    if (msg) showToast(msg);
  }

  return (
    <div className="page-container">
      <div className="stat-grid">
        <StatCard label="Items Tracked" value={items.length} />
        <StatCard label="Total Units on Hand" value={totalUnits} />
        <StatCard label="Low Stock (≤2)" value={lowStockCount} color="var(--red)" />
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 22px',
            borderBottom: '1px solid var(--border-light)',
          }}
        >
          <div className="heading-font" style={{ fontWeight: 700, fontSize: 16.5 }}>
            Stock Take
          </div>
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            + Add Item
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: GRID_COLS,
                padding: '12px 22px',
                background: 'var(--panel-bg-2)',
                borderBottom: '1px solid var(--border-light)',
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              <div>Item</div>
              <div>Size</div>
              <div>On Hand</div>
              <div>Actions</div>
            </div>

            {!loading && items.length === 0 && (
              <div style={{ padding: '24px 22px', color: 'var(--muted)', fontSize: 13 }}>
                No stock tracked yet — add the first item to start keeping count.
              </div>
            )}

            {items.map((i) => (
              <div
                key={i.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: GRID_COLS,
                  padding: '14px 22px',
                  borderBottom: '1px solid var(--border-light)',
                  alignItems: 'center',
                  fontSize: 13.5,
                }}
              >
                <div style={{ fontWeight: 700 }}>{i.item}</div>
                <div>{i.size || '—'}</div>
                <div style={{ fontWeight: 700, color: i.quantity <= 2 ? 'var(--red)' : 'inherit' }}>{i.quantity}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    onClick={() => void handleAdjust(i, -1)}
                    disabled={busyId === i.id || i.quantity <= 0}
                    style={qtyBtnStyle}
                  >
                    −1
                  </button>
                  <button onClick={() => void handleAdjust(i, 1)} disabled={busyId === i.id} style={qtyBtnStyle}>
                    +1
                  </button>
                  <button
                    onClick={() => void handleDelete(i)}
                    disabled={busyId === i.id}
                    style={{ ...qtyBtnStyle, border: '1px solid var(--red)', color: 'var(--red)' }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {addOpen && <AddStockItemModal onClose={() => setAddOpen(false)} />}
    </div>
  );
}

const qtyBtnStyle: CSSProperties = {
  border: '1px solid var(--border)',
  background: '#fff',
  color: 'var(--text-3)',
  fontSize: 12,
  fontWeight: 700,
  padding: '6px 10px',
  borderRadius: 7,
  cursor: 'pointer',
};

function AddStockItemModal({ onClose }: { onClose: () => void }) {
  const { showToast } = useToast();
  const [item, setItem] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!item.trim()) {
      onClose();
      return;
    }
    setSubmitting(true);
    const msg = await addStockItem(item.trim(), size.trim(), quantity);
    setSubmitting(false);
    if (msg) {
      setError(msg);
      return;
    }
    showToast('Stock item added');
    onClose();
  }

  return (
    <div className="overlay modal-center" onClick={onClose}>
      <div className="modal-panel-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title" style={{ marginBottom: 18 }}>
          Add Stock Item
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
          <input className="field" placeholder="Item (e.g. Full Training Kit)" value={item} onChange={(e) => setItem(e.target.value)} autoFocus />
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="field" style={{ flex: 1 }} placeholder="Size (optional)" value={size} onChange={(e) => setSize(e.target.value)} />
            <input
              className="field"
              style={{ flex: 1 }}
              type="number"
              min={0}
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>
        </div>
        {error && <div style={{ color: 'var(--red)', fontSize: 12.5, marginBottom: 12 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={() => void handleSubmit()} disabled={submitting}>
            {submitting ? 'Adding…' : 'Add Item'}
          </button>
        </div>
      </div>
    </div>
  );
}
