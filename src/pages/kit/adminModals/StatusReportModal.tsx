import type { KitOrder } from '../../../lib/types';
import { ModalShell } from '../../../components/ModalShell';
import { CopyButton } from '../../../components/CopyButton';
import { buildProdReportText } from '../../../lib/messageTemplates';

export function StatusReportModal({
  overdue,
  onTrack,
  slaDays,
  onClose,
}: {
  overdue: KitOrder[];
  onTrack: KitOrder[];
  slaDays: number;
  onClose: () => void;
}) {
  const text = buildProdReportText(overdue, onTrack, slaDays);
  return (
    <ModalShell title="Production Status Report" subtitle={`${overdue.length} overdue · ${onTrack.length} on track`} onClose={onClose}>
      <div
        style={{
          background: 'var(--panel-bg-2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
          whiteSpace: 'pre-wrap',
          fontSize: 12.5,
          lineHeight: 1.6,
          fontFamily: 'monospace',
          marginBottom: 18,
        }}
      >
        {text}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <CopyButton text={text} label="Copy Report" />
      </div>
    </ModalShell>
  );
}
