import { useState, type ReactNode } from 'react';
import type { CoachWithExtras } from '../../hooks/useCoaches';
import { Stepper } from '../../components/Stepper';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { UNIFORM_SIZES } from '../../lib/constants';
import { formatDisplayDate, monthsAddedIsPast } from '../../lib/dates';
import { formatRand } from '../../lib/format';
import { addCoachExtra, deleteCoachExtra, setExtraDeducted, updateCoachUniform, type UniformDraft } from '../../lib/mutations';

interface Props {
  coach: CoachWithExtras;
  onClose: () => void;
}

export function EditCoachDrawer({ coach, onClose }: Props) {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [draft, setDraft] = useState<UniformDraft>({
    shortSleeveSize: coach.short_sleeve_size,
    shortSleeveCount: coach.short_sleeve_count,
    longSleeveSize: coach.long_sleeve_size,
    longSleeveCount: coach.long_sleeve_count,
    capType: coach.cap_type,
    capCount: coach.cap_count,
    collarCount: coach.collar_count,
  });
  const [saving, setSaving] = useState(false);

  const [newExtraItem, setNewExtraItem] = useState('');
  const [newExtraAmount, setNewExtraAmount] = useState('');
  const [addingExtra, setAddingExtra] = useState(false);

  const dirty =
    draft.shortSleeveSize !== coach.short_sleeve_size ||
    draft.shortSleeveCount !== coach.short_sleeve_count ||
    draft.longSleeveSize !== coach.long_sleeve_size ||
    draft.longSleeveCount !== coach.long_sleeve_count ||
    draft.capType !== coach.cap_type ||
    draft.capCount !== coach.cap_count ||
    draft.collarCount !== coach.collar_count;

  const shortDue = monthsAddedIsPast(coach.short_sleeve_issued_at, settings.refresh_months);
  const longDue = monthsAddedIsPast(coach.long_sleeve_issued_at, settings.refresh_months);

  async function handleSave() {
    setSaving(true);
    const msg = await updateCoachUniform(coach, draft);
    setSaving(false);
    if (msg) {
      showToast(msg);
      return;
    }
    showToast('Uniform updated');
    onClose();
  }

  async function handleAddExtra() {
    const amount = Number(newExtraAmount);
    if (!newExtraItem.trim() || !Number.isFinite(amount) || amount < 0) return;
    setAddingExtra(true);
    const msg = await addCoachExtra(coach.id, newExtraItem.trim(), amount);
    setAddingExtra(false);
    if (msg) {
      showToast(msg);
      return;
    }
    setNewExtraItem('');
    setNewExtraAmount('');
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
          <div className="heading-font" style={{ fontWeight: 700, fontSize: 19 }}>
            {coach.name}
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--muted)' }}>
            ×
          </button>
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 20 }}>
          {coach.days_per_week} Day{coach.days_per_week === 1 ? '' : 's'} / week ·{' '}
          <span style={{ color: coach.status === 'active' ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
            {coach.status === 'active' ? 'Active' : 'Terminated'}
          </span>
        </div>

        <UniformSection title="Short Sleeve">
          <select className="field" value={draft.shortSleeveSize} onChange={(e) => setDraft((d) => ({ ...d, shortSleeveSize: e.target.value }))}>
            {UNIFORM_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Stepper value={draft.shortSleeveCount} onChange={(v) => setDraft((d) => ({ ...d, shortSleeveCount: v }))} />
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>
            Issued {formatDisplayDate(coach.short_sleeve_issued_at)}
            {shortDue && <span style={{ color: 'var(--amber-text)', fontWeight: 700, marginLeft: 6 }}>REFRESH DUE</span>}
          </div>
        </UniformSection>

        <UniformSection title="Long Sleeve">
          <select className="field" value={draft.longSleeveSize} onChange={(e) => setDraft((d) => ({ ...d, longSleeveSize: e.target.value }))}>
            {UNIFORM_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Stepper value={draft.longSleeveCount} onChange={(v) => setDraft((d) => ({ ...d, longSleeveCount: v }))} />
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>
            Issued {formatDisplayDate(coach.long_sleeve_issued_at)}
            {longDue && <span style={{ color: 'var(--amber-text)', fontWeight: 700, marginLeft: 6 }}>REFRESH DUE</span>}
          </div>
        </UniformSection>

        <UniformSection title="Cap">
          <input
            className="field"
            value={draft.capType}
            onChange={(e) => setDraft((d) => ({ ...d, capType: e.target.value }))}
            placeholder="e.g. Mens, Visors"
          />
          <Stepper value={draft.capCount} onChange={(v) => setDraft((d) => ({ ...d, capCount: v }))} />
        </UniformSection>

        <UniformSection title="Collar" last>
          <Stepper value={draft.collarCount} onChange={(v) => setDraft((d) => ({ ...d, collarCount: v }))} />
        </UniformSection>

        {shortDue || longDue ? (
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 16 }}>
            Changing a garment's size or count counts as a fresh issue and clears its REFRESH DUE flag.
          </div>
        ) : null}

        <button
          className="btn btn-primary"
          onClick={() => void handleSave()}
          disabled={!dirty || saving}
          style={{ width: '100%', marginBottom: 28, opacity: !dirty ? 0.5 : 1 }}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>

        <div className="field-label" style={{ marginBottom: 10 }}>
          Extras &amp; Payroll
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
          {coach.extras.length === 0 && <div style={{ color: '#C2C6D6', fontSize: 12.5 }}>No extras yet.</div>}
          {coach.extras.map((extra) => (
            <div
              key={extra.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                background: 'var(--panel-bg-2)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '8px 10px',
              }}
            >
              <div style={{ fontSize: 12.5 }}>
                {extra.item} · {formatRand(extra.amount)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-3)' }}>
                  <input
                    type="checkbox"
                    checked={extra.deducted}
                    onChange={(e) => void setExtraDeducted(extra, e.target.checked).then((m) => m && showToast(m))}
                  />
                  Deducted
                </label>
                <button
                  onClick={() => void deleteCoachExtra(extra.id).then((m) => m && showToast(m))}
                  style={{ border: 'none', background: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 13 }}
                  title="Remove extra"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="field"
            placeholder="Item (e.g. Hoodie)"
            value={newExtraItem}
            onChange={(e) => setNewExtraItem(e.target.value)}
            style={{ flex: 2 }}
          />
          <input
            className="field"
            placeholder="Amount"
            type="number"
            min={0}
            value={newExtraAmount}
            onChange={(e) => setNewExtraAmount(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btn-secondary" onClick={() => void handleAddExtra()} disabled={addingExtra || !newExtraItem.trim()}>
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

function UniformSection({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ marginBottom: last ? 20 : 16, paddingBottom: last ? 0 : 16, borderBottom: last ? 'none' : '1px solid var(--border-light)' }}>
      <div className="field-label" style={{ marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>{children}</div>
    </div>
  );
}
