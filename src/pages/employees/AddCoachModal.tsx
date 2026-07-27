import { useState } from 'react';
import { addCoach } from '../../lib/mutations';
import { useToast } from '../../contexts/ToastContext';

const SIZES = ['Extra Small', 'Small', 'Medium', 'Large', 'Extra Large', 'XX Large'];

export function AddCoachModal({ onClose }: { onClose: () => void }) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [days, setDays] = useState(6);
  const [size, setSize] = useState('Medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!name.trim()) {
      onClose();
      return;
    }
    setSubmitting(true);
    const msg = await addCoach({ name: name.trim(), daysPerWeek: days, size });
    setSubmitting(false);
    if (msg) {
      setError(msg);
      return;
    }
    showToast('Coach added');
    onClose();
  }

  return (
    <div className="overlay modal-center" onClick={onClose}>
      <div className="modal-panel-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title" style={{ marginBottom: 18 }}>
          Add Coach
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
          <input
            className="field"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <select className="field" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <option key={d} value={d}>
                {d} Day{d > 1 ? 's' : ''} / week
              </option>
            ))}
          </select>
          <select className="field" value={size} onChange={(e) => setSize(e.target.value)}>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        {error && <div style={{ color: 'var(--red)', fontSize: 12.5, marginBottom: 12 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={() => void handleSubmit()} disabled={submitting}>
            {submitting ? 'Adding…' : 'Add Coach'}
          </button>
        </div>
      </div>
    </div>
  );
}
