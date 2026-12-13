import { describe, it, expect } from 'vitest';
import type { Player } from '../types/player';
import { sortByPoints } from '../utils/sorting';

function mkPlayer(id: string, points: number): Player {
  return { id, displayName: `Player-${id}`, points, avatar: '' };
}

describe('sortByPoints()', () => {

  it('UT-SORT-01: Descending points order', () => {
    const input = [mkPlayer('a', 100), mkPlayer('b', 300), mkPlayer('c', 200)];
    const result = sortByPoints(input);
    expect(result.map(p => p.id)).toEqual(['b', 'c', 'a']);
    expect(result.map(p => p.points)).toEqual([300, 200, 100]);
  });

  it('UT-SORT-02: Tiebreaker — Player.id ascending, stable across 5 calls', () => {
    const input = [mkPlayer('charlie', 50), mkPlayer('alice', 50), mkPlayer('bob', 50)];
    const expected = ['alice', 'bob', 'charlie'];
    for (let i = 0; i < 5; i++) {
      const result = sortByPoints(input);
      expect(result.map(p => p.id)).toEqual(expected);
    }
  });

  it('UT-SORT-03: Pure function — input not mutated, different reference', () => {
    const input = [mkPlayer('a', 100), mkPlayer('b', 200)];
    const clone = JSON.parse(JSON.stringify(input));
    const result = sortByPoints(input);
    expect(input).toEqual(clone);
    expect(result).not.toBe(input);
  });

  it('UT-SORT-04: Empty array returns empty array, not mutated', () => {
    const input: Player[] = [];
    const result = sortByPoints(input);
    expect(result).toEqual([]);
    expect(result).not.toBe(input);
  });

  it('UT-SORT-05: Single element returns single element', () => {
    const input = [mkPlayer('solo', 42)];
    const result = sortByPoints(input);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('solo');
    expect(result[0].points).toBe(42);
  });

  it('UT-SORT-06: All points equal — all determined by tiebreaker (id asc)', () => {
    const input = [
      mkPlayer('zeta', 10), mkPlayer('alpha', 10),
      mkPlayer('mike', 10), mkPlayer('bravo', 10),
    ];
    const result = sortByPoints(input);
    expect(result.map(p => p.id)).toEqual(['alpha', 'bravo', 'mike', 'zeta']);
  });

  it('UT-SORT-07: Mixed scenario — tie + different points', () => {
    const input = [
      mkPlayer('d', 200), mkPlayer('b', 100),
      mkPlayer('c', 100), mkPlayer('a', 100),
    ];
    const result = sortByPoints(input);
    expect(result.map(p => p.id)).toEqual(['d', 'a', 'b', 'c']);
  });
});
