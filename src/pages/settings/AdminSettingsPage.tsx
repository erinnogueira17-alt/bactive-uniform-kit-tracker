import { useState, type ReactNode } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import { useCoaches } from '../../hooks/useCoaches';
import { useToast } from '../../contexts/ToastContext';
import { inviteCoach } from '../../lib/mutations';

export function AdminSettingsPage() {
  const { settings, updateSettings } = useSettings();
  const { coaches } = useCoaches();
  const { showToast } = useToast();

  const [slaDays, setSlaDays] = useState(settings.production_sla_days);
  const [urgencyDays, setUrgencyDays] = useState(settings.urgency_days);
  const [refreshMonths, setRefreshMonths] = useState(settings.refresh_months);
  const [supplierName, setSupplierName] = useState(settings.supplier_name);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    const msg = await updateSettings({
      production_sla_days: slaDays,
      urgency_days: urgencyDays,
      refresh_months: refreshMonths,
      supplier_name: supplierName,
    });
    setSaving(false);
    showToast(msg ?? 'Settings saved');
  }

  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      <div className="heading-font" style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
        Admin Settings
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 22, marginBottom: 24 }}>
        <div className="heading-font" style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>
          Thresholds
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Production SLA (working days)" hint="Order cards flip to OVERDUE past this many days in production.">
            <input className="field" type="number" min={1} value={slaDays} onChange={(e) => setSlaDays(Number(e.target.value))} />
          </Field>
          <Field label="Urgency / escalation threshold (days)" hint="Days waiting before a ready-for-pickup kit is tagged URGENT, or a packed kit is included in Escalate Overdue.">
            <input className="field" type="number" min={1} value={urgencyDays} onChange={(e) => setUrgencyDays(Number(e.target.value))} />
          </Field>
          <Field label="Free uniform refresh window (months)" hint="Coaches show REFRESH DUE this many months after a garment was issued.">
            <input className="field" type="number" min={1} value={refreshMonths} onChange={(e) => setRefreshMonths(Number(e.target.value))} />
          </Field>
          <Field label="Kit supplier name" hint="Used in the Purchase Order title and generated PO text.">
            <input className="field" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} />
          </Field>
        </div>
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={() => void handleSave()} disabled={saving}>
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 22 }}>
        <div className="heading-font" style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
          Coach Accounts
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 16 }}>
          Invite a coach by email to give them a login for their read-only kit-to-collect view.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {coaches
            .filter((c) => c.status === 'active')
            .map((c) => (
              <CoachInviteRow key={c.id} coachId={c.id} name={c.name} email={c.email} />
            ))}
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <div className="field-label" style={{ marginBottom: 6 }}>
        {label}
      </div>
      {children}
      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4 }}>{hint}</div>
    </div>
  );
}

function CoachInviteRow({ coachId, name, email }: { coachId: string; name: string; email: string | null }) {
  const { showToast } = useToast();
  const [draftEmail, setDraftEmail] = useState(email ?? '');
  const [sending, setSending] = useState(false);

  async function handleInvite() {
    if (!draftEmail.trim()) return;
    setSending(true);
    const msg = await inviteCoach(coachId, draftEmail.trim(), name);
    setSending(false);
    showToast(msg ?? `Invite sent to ${draftEmail.trim()}`);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border-light)', paddingBottom: 10 }}>
      <div style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{name}</div>
      <input
        className="field"
        style={{ flex: 1 }}
        type="email"
        placeholder="coach@email.com"
        value={draftEmail}
        onChange={(e) => setDraftEmail(e.target.value)}
      />
      <button className="btn btn-secondary" onClick={() => void handleInvite()} disabled={sending || !draftEmail.trim()}>
        {sending ? 'Sending…' : email ? 'Re-send Invite' : 'Send Invite'}
      </button>
    </div>
  );
}
