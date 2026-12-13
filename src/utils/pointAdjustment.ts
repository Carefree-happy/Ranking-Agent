import type { Player } from '../types/player';

const MAX_ATTEMPTS = 100;
const DELTA_MIN = -500;
const DELTA_MAX = 500;

function randomDelta(): number {
  return Math.floor(Math.random() * (DELTA_MAX - DELTA_MIN + 1)) + DELTA_MIN;
}

function randomizeOne(player: Player): Player {
  let attempts = 0;
  let newPoints: number | null = null;
  let success = false;

  while (attempts < MAX_ATTEMPTS && !success) {
    const delta = randomDelta();
    const candidate = player.points + delta;
    if (
      Number.isSafeInteger(candidate) &&
      candidate !== player.points &&
      candidate >= 0
    ) {
      newPoints = candidate;
      success = true;
    }
    attempts++;
  }

  if (!success) {
    newPoints = player.points === Number.MAX_SAFE_INTEGER
      ? player.points - 1
      : player.points + 1;
  }

  return { ...player, points: newPoints! };
}

export function randomizePoints(players: Player[]): Player[] {
  return players.map(randomizeOne);
}
