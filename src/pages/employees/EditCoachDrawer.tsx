import { useState } from 'react';
import type { Coach } from '../../lib/types';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { formatDisplayDate, monthsAddedIsPast } from '../../lib/dates';
import { updateCoachUniform, type UniformDraft } from '../../lib/mutations';
import { UniformFieldsEditor } from './UniformFields';

interface Props {
  coach: Coach;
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

        <UniformFieldsEditor
          draft={draft}
          onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
          meta={{
            shortSleeveIssuedLabel: formatDisplayDate(coach.short_sleeve_issued_at),
            shortSleeveDue: shortDue,
            longSleeveIssuedLabel: formatDisplayDate(coach.long_sleeve_issued_at),
            longSleeveDue: longDue,
          }}
        />

        {(shortDue || longDue) && (
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 16 }}>
            Changing a garment's size or count counts as a fresh issue and clears its REFRESH DUE flag.
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={() => void handleSave()}
          disabled={!dirty || saving}
          style={{ width: '100%', opacity: !dirty ? 0.5 : 1 }}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
