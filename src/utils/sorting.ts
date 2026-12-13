import type { Player } from '../types/player';

export function sortByPoints(players: Player[]): Player[] {
  return players.slice().sort((a, b) => {
    if (a.points !== b.points) {
      return b.points - a.points;
    }
    if (a.id < b.id) return -1;
    if (a.id > b.id) return 1;
    return 0;
  });
}
