import { useState, useMemo } from 'react';
import type { Player } from './types/player';
import { initialPlayers } from './data/initialPlayers';
import { randomizePoints } from './utils/pointAdjustment';
import { sortByPoints } from './utils/sorting';
import LeaderboardHeader from './components/LeaderboardHeader';
import LeaderboardControls from './components/LeaderboardControls';
import Leaderboard from './components/Leaderboard';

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
    <div style={appContainer}>
      <LeaderboardHeader />
      <LeaderboardControls
        onRandomize={handleRandomize}
        onReset={handleReset}
      />
      <Leaderboard rows={sortedPlayers} />
    </div>
  );
}

const appContainer: React.CSSProperties = {
  fontFamily: 'system-ui, -apple-system, sans-serif',
  maxWidth: 640,
  margin: '0 auto',
  padding: '32px 20px',
  minHeight: '100vh',
};

export default App;
