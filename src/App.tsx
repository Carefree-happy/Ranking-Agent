import { useState, useMemo } from 'react';
import type { Player } from './types/player';
import { initialPlayers } from './data/initialPlayers';
import { randomizePoints } from './utils/pointAdjustment';
import { sortByPoints } from './utils/sorting';

function App() {
  const [players, setPlayers] = useState<Player[]>(initialPlayers);

  const sortedPlayers = useMemo(() => sortByPoints(players), [players]);

  const handleRandomize = () => {
    setPlayers(prev => randomizePoints(prev));
  };

  const handleReset = () => {
    setPlayers(initialPlayers);
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 600, margin: '40px auto', padding: 24 }}>
      <h1 style={{ fontSize: 20, marginBottom: 16 }}>React Ranking Demo — State Shell</h1>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <button onClick={handleRandomize} style={btn}>Randomize</button>
        <button onClick={handleReset} style={btn}>Reset</button>
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {sortedPlayers.map(p => (
          <li key={p.id} style={{ padding: '6px 0', borderBottom: '1px solid #eee' }}>
            <code>{p.id}</code> — {p.displayName} — <b>{p.points}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

const btn: React.CSSProperties = {
  padding: '8px 16px',
  border: 'none',
  borderRadius: 6,
  background: '#2563eb',
  color: '#fff',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

export default App;
