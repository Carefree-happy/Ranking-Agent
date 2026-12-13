export interface Player {
  id: string;
  displayName: string;
  points: number;   // Non-negative safe integer (0 ≤ points ≤ Number.MAX_SAFE_INTEGER). No decimals. No NaN.
  avatar: string;    // import-compiled URL, e.g., "/assets/player-01-abc123.svg"
}
