import { useState } from 'react';
import type { CoachWithExtras } from '../../hooks/useCoaches';
import { addKitOrder } from '../../lib/mutations';
import type { ExtrasChoice } from '../../lib/types';
import { useToast } from '../../contexts/ToastContext';

interface Props {
  coaches: CoachWithExtras[];
  onClose: () => void;
}

export function NewOrderModal({ coaches, onClose }: Props) {
  const { showToast } = useToast();
  const [childName, setChildName] = useState('');
  const [venue, setVenue] = useState('');
  const [coachId, setCoachId] = useState('');
  const [item, setItem] = useState('');
  const [size, setSize] = useState('');
  const [printName, setPrintName] = useState('');
  const [printNumber, setPrintNumber] = useState('');
  const [extras, setExtras] = useState<ExtrasChoice>('None');
  const [parentName, setParentName] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!childName.trim()) {
      onClose();
      return;
    }
    setSubmitting(true);
    const msg = await addKitOrder({
      childName: childName.trim(),
      venue,
      coachId: coachId || null,
      item,
      size,
      printName,
      printNumber,
      extras,
      parentName,
      parentContact,
      parentEmail,
    });
    setSubmitting(false);
    if (msg) {
      setError(msg);
      return;
    }
    showToast('Order placed');
    onClose();
  }

  return (
    <div className="overlay modal-center" onClick={onClose}>
      <div className="modal-panel-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title" style={{ marginBottom: 18 }}>
          New Kit Order
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
          <input className="field" placeholder="Child's name" value={childName} onChange={(e) => setChildName(e.target.value)} autoFocus />
          <input className="field" placeholder="Venue / school" value={venue} onChange={(e) => setVenue(e.target.value)} />
          <select className="field" value={coachId} onChange={(e) => setCoachId(e.target.value)}>
            <option value="">Unassigned</option>
            {coaches
              .filter((c) => c.status === 'active')
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="field"
              style={{ flex: 2 }}
              placeholder="Item (e.g. T-Shirt Only)"
              value={item}
              onChange={(e) => setItem(e.target.value)}
            />
            <input className="field" style={{ flex: 1 }} placeholder="Size" value={size} onChange={(e) => setSize(e.target.value)} />
          </div>

          <div className="field-label" style={{ borderTop: '1px solid var(--border-light)', margin: '4px 0 2px', paddingTop: 14 }}>
            Custom Print
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="field"
              style={{ flex: 2 }}
              placeholder="Printed name"
              value={printName}
              onChange={(e) => setPrintName(e.target.value)}
            />
            <input
              className="field"
              style={{ flex: 1 }}
              placeholder="Shirt number"
              value={printNumber}
              onChange={(e) => setPrintNumber(e.target.value)}
            />
          </div>

          <div className="field-label" style={{ marginTop: 6 }}>
            Extras (no price impact)
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {(['None', 'Socks', 'Cap'] as ExtrasChoice[]).map((opt) => (
              <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-3)' }}>
                <input type="radio" name="extras" checked={extras === opt} onChange={() => setExtras(opt)} /> {opt}
              </label>
            ))}
          </div>

          <div className="field-label" style={{ borderTop: '1px solid var(--border-light)', margin: '4px 0 2px', paddingTop: 14 }}>
            Parent / Guardian
          </div>
          <input className="field" placeholder="Parent's name" value={parentName} onChange={(e) => setParentName(e.target.value)} />
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="field"
              style={{ flex: 1 }}
              placeholder="Contact number"
              value={parentContact}
              onChange={(e) => setParentContact(e.target.value)}
            />
            <input
              className="field"
              style={{ flex: 1 }}
              placeholder="Email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
            />
          </div>
        </div>
        {error && <div style={{ color: 'var(--red)', fontSize: 12.5, marginBottom: 12 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={() => void handleSubmit()} disabled={submitting}>
            {submitting ? 'Placing…' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
