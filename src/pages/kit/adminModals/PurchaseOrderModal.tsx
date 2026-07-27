import { useState } from 'react';
import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { buildPoText, poLineText } from '../../../lib/messageTemplates';
import { sendAllToSupplier } from '../../../lib/mutations';
import { useToast } from '../../../contexts/ToastContext';

export function PurchaseOrderModal({ orders, supplierName, onClose }: { orders: KitOrder[]; supplierName: string; onClose: () => void }) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  async function handleSendAll() {
    setSubmitting(true);
    const msg = await sendAllToSupplier(orders.map((o) => o.id));
    setSubmitting(false);
    if (msg) {
      showToast(msg);
      return;
    }
    onClose();
  }

  return (
    <ModalShell title={`Purchase Order — ${supplierName}`} subtitle={`Everything currently in "Order Placed" (${orders.length})`} onClose={onClose}>
      {orders.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>Nothing waiting to be ordered.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
        {orders.map((o) => (
          <div key={o.id} style={{ background: 'var(--panel-bg-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', fontSize: 13 }}>
            {poLineText(o)}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <CopyButton text={buildPoText(orders, supplierName)} label="Copy PO Text" />
        <button className="btn btn-dark" onClick={() => void handleSendAll()} disabled={orders.length === 0 || submitting}>
          {submitting ? 'Sending…' : 'Send All to Supplier'}
        </button>
      </div>
    </ModalShell>
  );
}
