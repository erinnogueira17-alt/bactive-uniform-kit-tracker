import { useState } from 'react';
import { useCoaches } from '../../hooks/useCoaches';
import { useActivityLog } from '../../hooks/useActivityLog';
import { useSettings } from '../../contexts/SettingsContext';
import { StatCard } from '../../components/StatCard';
import { AddCoachModal } from './AddCoachModal';
import { EditCoachDrawer } from './EditCoachDrawer';
import { monthsAddedIsPast, formatDisplayDate } from '../../lib/dates';
import { formatDays } from '../../lib/format';
import { offboardCoach, markCoachReturned } from '../../lib/mutations';
import { useToast } from '../../contexts/ToastContext';
import type { Coach } from '../../lib/types';

const GRID_COLS = '2fr 1.2fr 1.2fr 1.2fr 0.8fr 1.1fr 1.3fr';

export function EmployeeUniformScreen() {
  const { coaches, loading } = useCoaches();
  const { entries } = useActivityLog();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const editCoach = editId ? coaches.find((c) => c.id === editId) ?? null : null;

  const isDue = (issuedAt: string | null) => monthsAddedIsPast(issuedAt, settings.refresh_months);

  const activeCoaches = coaches.filter((c) => c.status === 'active');
  const terminatedCoaches = coaches.filter((c) => c.status === 'terminated');
  const activeCoachCount = activeCoaches.length;
  const totalIssuedCount = coaches.reduce(
    (n, c) => n + c.short_sleeve_count + c.long_sleeve_count + c.cap_count + c.collar_count,
    0,
  );
  const dueRefreshCount = coaches.filter((c) => isDue(c.short_sleeve_issued_at) || isDue(c.long_sleeve_issued_at)).length;
  const owingCount = coaches.filter((c) => c.status === 'terminated' && c.owed_items.length > 0).length;

  async function handleOffboard(c: Coach) {
    setBusyId(c.id);
    const msg = await offboardCoach(c);
    setBusyId(null);
    if (msg) showToast(msg);
  }

  async function handleMarkReturned(c: Coach) {
    setBusyId(c.id);
    const msg = await markCoachReturned(c);
    setBusyId(null);
    if (msg) showToast(msg);
  }

  return (
    <div className="page-container">
      <div className="stat-grid">
        <StatCard label="Active Coaches" value={activeCoachCount} />
        <StatCard label="Uniform Sets Issued" value={totalIssuedCount} />
        <StatCard label="Due for Free Refresh" value={dueRefreshCount} color="var(--amber)" />
        <StatCard label="Owing Return (Exited)" value={owingCount} color="var(--red)" />
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 3, minWidth: 640, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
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
              Coach Uniform Ledger
            </div>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              + Add Coach
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: 980 }}>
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
                <div>Coach</div>
                <div>Short Sleeve</div>
                <div>Long Sleeve</div>
                <div>Cap</div>
                <div>Collar</div>
                <div>Status</div>
                <div>Actions</div>
              </div>

              {!loading && coaches.length === 0 && (
                <div style={{ padding: '24px 22px', color: 'var(--muted)', fontSize: 13 }}>No coaches yet — add the first one.</div>
              )}

              {!loading && coaches.length > 0 && activeCoaches.length === 0 && (
                <div style={{ padding: '24px 22px', color: 'var(--muted)', fontSize: 13 }}>No active coaches.</div>
              )}

              {activeCoaches.map((c) => (
                <CoachRow key={c.id} coach={c} isDue={isDue} busyId={busyId} onEdit={setEditId} onOffboard={handleOffboard} onMarkReturned={handleMarkReturned} />
              ))}

              {terminatedCoaches.length > 0 && (
                <>
                  <div
                    style={{
                      padding: '10px 22px',
                      background: 'var(--panel-bg-2)',
                      borderBottom: '1px solid var(--border-light)',
                      borderTop: '1px solid var(--border-light)',
                      fontSize: 11.5,
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      color: 'var(--muted)',
                    }}
                  >
                    Terminated Coaches
                  </div>
                  {terminatedCoaches.map((c) => (
                    <CoachRow key={c.id} coach={c} isDue={isDue} busyId={busyId} onEdit={setEditId} onOffboard={handleOffboard} onMarkReturned={handleMarkReturned} />
                  ))}
                </>
              )}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 280, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
          <div className="heading-font" style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
            Recent Activity
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 520, overflowY: 'auto' }}>
            {entries.map((entry) => (
              <div key={entry.id} style={{ borderLeft: '2px solid var(--orange)', paddingLeft: 10 }}>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 600 }}>{formatDisplayDate(entry.date)}</div>
                <div style={{ fontSize: 13, lineHeight: 1.4 }}>{entry.text}</div>
              </div>
            ))}
            {entries.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No activity yet.</div>}
          </div>
        </div>
      </div>

      {addOpen && <AddCoachModal onClose={() => setAddOpen(false)} />}
      {editCoach && <EditCoachDrawer coach={editCoach} onClose={() => setEditId(null)} />}
    </div>
  );
}

function CoachRow({
  coach: c,
  isDue,
  busyId,
  onEdit,
  onOffboard,
  onMarkReturned,
}: {
  coach: Coach;
  isDue: (issuedAt: string | null) => boolean;
  busyId: string | null;
  onEdit: (id: string) => void;
  onOffboard: (c: Coach) => void;
  onMarkReturned: (c: Coach) => void;
}) {
  const isActive = c.status === 'active';
  const shortDue = isDue(c.short_sleeve_issued_at);
  const longDue = isDue(c.long_sleeve_issued_at);
  return (
    <div
      onClick={() => onEdit(c.id)}
      style={{
        display: 'grid',
        gridTemplateColumns: GRID_COLS,
        padding: '14px 22px',
        borderBottom: '1px solid var(--border-light)',
        alignItems: 'center',
        fontSize: 13.5,
        cursor: 'pointer',
      }}
    >
      <div>
        <div style={{ fontWeight: 700 }}>{c.name}</div>
        <div style={{ color: 'var(--muted)', fontSize: 12 }}>{formatDays(c.days_per_week)}</div>
      </div>
      <div>
        <div>
          {c.short_sleeve_size} · x{c.short_sleeve_count}
        </div>
        {shortDue && <RefreshDueChip />}
      </div>
      <div>
        <div>
          {c.long_sleeve_size} · x{c.long_sleeve_count}
        </div>
        {longDue && <RefreshDueChip />}
      </div>
      <div>
        {c.cap_type} · x{c.cap_count}
      </div>
      <div>{c.collar_count ? `x${c.collar_count}` : '—'}</div>
      <div>
        <div
          className="pill"
          style={{
            background: isActive ? 'var(--green-bg)' : 'var(--red-bg)',
            color: isActive ? 'var(--green)' : 'var(--red)',
          }}
        >
          {isActive ? 'Active' : 'Terminated'}
        </div>
      </div>
      <div>
        {isActive ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOffboard(c);
            }}
            disabled={busyId === c.id}
            style={{
              border: '1px solid var(--red)',
              color: 'var(--red)',
              background: '#fff',
              fontSize: 12,
              fontWeight: 700,
              padding: '7px 12px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            Offboard
          </button>
        ) : (
          <>
            <div style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>
              {c.owed_items.length > 0 ? `Owes: ${c.owed_items.join(', ')}` : 'Fully returned'}
            </div>
            {c.owed_items.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkReturned(c);
                }}
                disabled={busyId === c.id}
                style={{
                  border: '1px solid var(--green)',
                  color: 'var(--green)',
                  background: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '6px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Mark Returned
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RefreshDueChip() {
  return (
    <div
      style={{
        display: 'inline-block',
        marginTop: 4,
        background: 'var(--amber-bg)',
        color: 'var(--amber-text)',
        fontSize: 10.5,
        fontWeight: 700,
        padding: '2px 7px',
        borderRadius: 6,
      }}
    >
      REFRESH DUE
    </div>
  );
}
