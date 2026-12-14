import type { Player } from '../types/player';
import LeaderboardRow from './LeaderboardRow';

interface LeaderboardProps {
  rows: Player[];
}

export default function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <ul style={listStyle}>
      {rows.map((player, i) => (
        <LeaderboardRow
          key={player.id}
          player={player}
          rank={i + 1}
        />
      ))}
    </ul>
  );
}

const listStyle: React.CSSProperties = {
  padding: 0,
  margin: 0,
  maxWidth: 560,
  marginLeft: 'auto',
  marginRight: 'auto',
};
