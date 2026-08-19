import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Header({ showTabs }: { showTabs: boolean }) {
  const { profile, signOut } = useAuth();
  const initial = (profile?.full_name || '?').trim().charAt(0).toUpperCase() || '?';
  const roleLabel = profile?.role === 'admin' ? 'Admin' : 'Coach';

  return (
    <div
      style={{
        background: 'var(--navy)',
        padding: '18px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <div className="heading-font" style={{ fontWeight: 800, fontSize: 22, letterSpacing: 0.5 }}>
          <span style={{ color: 'var(--orange)' }}>B-ACTIVE</span>
          <span style={{ color: '#fff' }}> GROUP</span>
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>Uniform &amp; Kit Tracker</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {showTabs && (
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.08)', borderRadius: 999, padding: 4, gap: 2 }}>
            <NavLink
              to="/employees"
              style={({ isActive }) => ({
                border: 'none',
                cursor: 'pointer',
                padding: '9px 20px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 13.5,
                textDecoration: 'none',
                background: isActive ? 'var(--orange)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
              })}
            >
              Employee Uniform
            </NavLink>
            <NavLink
              to="/kit"
              style={({ isActive }) => ({
                border: 'none',
                cursor: 'pointer',
                padding: '9px 20px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 13.5,
                textDecoration: 'none',
                background: isActive ? 'var(--orange)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
              })}
            >
              Client Kit Orders
            </NavLink>
            <NavLink
              to="/stock"
              style={({ isActive }) => ({
                border: 'none',
                cursor: 'pointer',
                padding: '9px 20px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 13.5,
                textDecoration: 'none',
                background: isActive ? 'var(--orange)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
              })}
            >
              Stock Take
            </NavLink>
          </div>
        )}
        {showTabs && (
          <NavLink
            to="/settings"
            style={({ isActive }) => ({
              color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
            })}
          >
            Settings
          </NavLink>
        )}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(255,255,255,0.06)',
            padding: '6px 14px 6px 6px',
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'var(--orange)',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {initial}
          </div>
          <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>
            {profile?.full_name || '…'} · {roleLabel}
          </div>
          <button
            onClick={() => void signOut()}
            style={{ border: 'none', background: 'none', color: 'rgba(255,255,255,0.6)', fontSize: 12, cursor: 'pointer' }}
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
