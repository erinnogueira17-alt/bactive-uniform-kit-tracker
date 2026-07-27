import type { ReactNode } from 'react';
import { Stepper } from '../../components/Stepper';
import { UNIFORM_SIZES } from '../../lib/constants';
import type { UniformDraft } from '../../lib/mutations';

export interface UniformIssuedMeta {
  shortSleeveIssuedLabel: string;
  shortSleeveDue: boolean;
  longSleeveIssuedLabel: string;
  longSleeveDue: boolean;
}

export function UniformFieldsEditor({
  draft,
  onChange,
  meta,
}: {
  draft: UniformDraft;
  onChange: (patch: Partial<UniformDraft>) => void;
  meta?: UniformIssuedMeta;
}) {
  return (
    <>
      <UniformSection title="Short Sleeve">
        <select className="field" value={draft.shortSleeveSize} onChange={(e) => onChange({ shortSleeveSize: e.target.value })}>
          {UNIFORM_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <Stepper value={draft.shortSleeveCount} onChange={(v) => onChange({ shortSleeveCount: v })} />
        {meta && (
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            Issued {meta.shortSleeveIssuedLabel}
            {meta.shortSleeveDue && <span style={{ color: 'var(--amber-text)', fontWeight: 700, marginLeft: 6 }}>REFRESH DUE</span>}
          </div>
        )}
      </UniformSection>

      <UniformSection title="Long Sleeve">
        <select className="field" value={draft.longSleeveSize} onChange={(e) => onChange({ longSleeveSize: e.target.value })}>
          {UNIFORM_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <Stepper value={draft.longSleeveCount} onChange={(v) => onChange({ longSleeveCount: v })} />
        {meta && (
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            Issued {meta.longSleeveIssuedLabel}
            {meta.longSleeveDue && <span style={{ color: 'var(--amber-text)', fontWeight: 700, marginLeft: 6 }}>REFRESH DUE</span>}
          </div>
        )}
      </UniformSection>

      <UniformSection title="Cap">
        <input
          className="field"
          value={draft.capType}
          onChange={(e) => onChange({ capType: e.target.value })}
          placeholder="e.g. Mens, Visors"
        />
        <Stepper value={draft.capCount} onChange={(v) => onChange({ capCount: v })} />
      </UniformSection>

      <UniformSection title="Collar" last>
        <Stepper value={draft.collarCount} onChange={(v) => onChange({ collarCount: v })} />
      </UniformSection>
    </>
  );
}

function UniformSection({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ marginBottom: last ? 20 : 16, paddingBottom: last ? 0 : 16, borderBottom: last ? 'none' : '1px solid var(--border-light)' }}>
      <div className="field-label" style={{ marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}
