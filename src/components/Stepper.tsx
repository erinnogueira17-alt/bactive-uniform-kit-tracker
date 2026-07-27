export function Stepper({
  value,
  onChange,
  min = 0,
  max = 20,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          border: '1px solid var(--border)',
          background: '#fff',
          fontWeight: 700,
          fontSize: 15,
          cursor: value <= min ? 'not-allowed' : 'pointer',
          color: value <= min ? '#C2C6D6' : 'var(--body)',
        }}
      >
        −
      </button>
      <div style={{ minWidth: 20, textAlign: 'center', fontWeight: 700, fontSize: 14 }}>{value}</div>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          border: '1px solid var(--border)',
          background: '#fff',
          fontWeight: 700,
          fontSize: 15,
          cursor: value >= max ? 'not-allowed' : 'pointer',
          color: value >= max ? '#C2C6D6' : 'var(--body)',
        }}
      >
        +
      </button>
    </div>
  );
}
