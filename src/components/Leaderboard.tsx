import { motion } from 'framer-motion';
import type { Player } from '../types/player';
import LeaderboardRow from './LeaderboardRow';

interface LeaderboardProps {
  rows: Player[];
}

export default function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <motion.ul
      style={listStyle}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {rows.map((player, i) => (
        <LeaderboardRow
          key={player.id}
          player={player}
          rank={i + 1}
        />
      ))}
    </motion.ul>
  );
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const listStyle: React.CSSProperties = {
  padding: 0,
  margin: 0,
  maxWidth: 560,
  marginLeft: 'auto',
  marginRight: 'auto',
};
