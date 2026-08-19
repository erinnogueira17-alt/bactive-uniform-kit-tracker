import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { collectionDueMessage } from '../../../lib/messageTemplates';

export function SupplierCollectionModal({
  orders,
  supplierName,
  onClose,
}: {
  orders: KitOrder[];
  supplierName: string;
  onClose: () => void;
}) {
  const text = collectionDueMessage(orders, supplierName);

  return (
    <ModalShell title="Collection Due at Supplier" subtitle="Message for the team — who can go grab it?" onClose={onClose}>
      {orders.length === 0 ? (
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>Nothing waiting for collection from the supplier right now.</div>
      ) : (
        <>
          <div
            style={{
              background: 'var(--panel-bg-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '12px 14px',
              marginBottom: 16,
              fontSize: 12.5,
              color: 'var(--text-2)',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.5,
            }}
          >
            {text}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <CopyButton text={text} label="Copy Message" background="var(--orange)" />
          </div>
        </>
      )}
    </ModalShell>
  );
}
