import { motion, useTransform } from 'framer-motion';
import type { Player } from '../types/player';
import { useAnimatedPoints } from '../hooks/useAnimatedPoints';

interface LeaderboardRowProps {
  player: Player;
  rank: number;
}

export default function LeaderboardRow({ player, rank }: LeaderboardRowProps) {
  const animatedPoints = useAnimatedPoints(player.points);
  const displayPoints = useTransform(animatedPoints, (v: number) => Math.round(v).toLocaleString());

  const isTopThree = rank <= 3;
  const rankLabel = rankOrdinal(rank);

  const rowStyle: React.CSSProperties = isTopThree ? rowTop : rowNormal;
  const rankStyle: React.CSSProperties = isTopThree ? rankTop : rankNormal;
  const avatarStyle: React.CSSProperties = isTopThree ? avatarTop : avatarNormal;
  const nameStyle: React.CSSProperties = isTopThree ? nameTop : nameNormal;
  const pointsStyle: React.CSSProperties = isTopThree ? pointsTop : pointsNormal;

  return (
    <motion.li
      layout
      variants={rowVariants}
      style={rowStyle}
    >
      <span style={rankStyle}>{rankLabel}</span>
      <img
        src={player.avatar}
        alt={player.displayName}
        style={avatarStyle}
      />
      <span style={nameStyle}>{player.displayName}</span>
      <motion.span style={pointsStyle}>{displayPoints}</motion.span>
    </motion.li>
  );
}

const rowVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
};

function rankOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

const rowBase: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '12px 16px',
  borderRadius: 12,
  listStyle: 'none',
  marginBottom: 8,
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

const rowTop: React.CSSProperties = {
  ...rowBase,
  background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)',
  border: '1px solid #3b82f6',
  boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)',
};

const rowNormal: React.CSSProperties = {
  ...rowBase,
  background: '#f9fafb',
  border: '1px solid #e5e7eb',
};

const rankTop: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  color: '#60a5fa',
  minWidth: 48,
  textAlign: 'center',
};

const rankNormal: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 600,
  color: '#6b7280',
  minWidth: 36,
  textAlign: 'center',
};

const avatarTop: React.CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: '50%',
  border: '3px solid #60a5fa',
  boxShadow: '0 0 12px rgba(96, 165, 250, 0.5)',
};

const avatarNormal: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: '50%',
  border: '2px solid #e5e7eb',
};

const nameTop: React.CSSProperties = {
  flex: 1,
  fontSize: 16,
  fontWeight: 700,
  color: '#f1f5f9',
};

const nameNormal: React.CSSProperties = {
  flex: 1,
  fontSize: 14,
  fontWeight: 500,
  color: '#374151',
};

const pointsTop: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  color: '#fbbf24',
  fontVariantNumeric: 'tabular-nums',
};

const pointsNormal: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 700,
  color: '#111827',
  fontVariantNumeric: 'tabular-nums',
};
