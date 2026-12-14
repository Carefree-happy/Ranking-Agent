interface LeaderboardHeaderProps {
  title?: string;
}

export default function LeaderboardHeader({ title = 'Player Rankings' }: LeaderboardHeaderProps) {
  return (
    <header style={{ textAlign: 'center', padding: '24px 0 12px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
        {title}
      </h1>
    </header>
  );
}
