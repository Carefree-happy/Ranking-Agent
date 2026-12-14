interface LeaderboardControlsProps {
  onRandomize: () => void;
  onReset: () => void;
}

export default function LeaderboardControls({
  onRandomize,
  onReset,
}: LeaderboardControlsProps) {
  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', padding: '12px 0 24px' }}>
      <button
        onClick={onRandomize}
        style={btnPrimary}
      >
        Randomize
      </button>
      <button
        onClick={onReset}
        style={btnSecondary}
      >
        Reset
      </button>
    </div>
  );
}

const btnBase: React.CSSProperties = {
  padding: '10px 20px',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform 0.1s ease, opacity 0.15s ease',
};

const btnPrimary: React.CSSProperties = {
  ...btnBase,
  background: '#2563eb',
  color: '#fff',
};

const btnSecondary: React.CSSProperties = {
  ...btnBase,
  background: '#e5e7eb',
  color: '#374151',
};
