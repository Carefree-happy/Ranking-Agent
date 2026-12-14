import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Player } from '../types/player';
import { randomizePoints } from '../utils/pointAdjustment';

function mkPlayer(id: string, points: number): Player {
  return { id, displayName: `Player-${id}`, points, avatar: '' };
}

describe('randomizePoints()', () => {

  let originalMathRandom: () => number;

  beforeEach(() => {
    originalMathRandom = Math.random;
  });

  afterEach(() => {
    Math.random = originalMathRandom;
    vi.restoreAllMocks();
  });

  // ==============================================================
  // UT-RAND-01..05 — Real random (no mock needed for basics)
  // ==============================================================

  it('UT-RAND-01: All players points change', () => {
    const input = Array.from({ length: 10 }, (_, i) => mkPlayer(`p${i}`, (i + 1) * 100));
    const result = randomizePoints(input);
    expect(result.every((p, i) => p.points !== input[i].points)).toBe(true);
    expect(result.map(p => p.id)).toEqual(input.map(p => p.id));
  });

  it('UT-RAND-02: All points >= 0', () => {
    const input = Array.from({ length: 10 }, (_, i) => mkPlayer(`p${i}`, i * 200));
    const result = randomizePoints(input);
    expect(result.every(p => p.points >= 0)).toBe(true);
  });

  it('UT-RAND-03: All results are safe integers', () => {
    const input = Array.from({ length: 10 }, (_, i) => mkPlayer(`p${i}`, (i + 1) * 500));
    const result = randomizePoints(input);
    expect(result.every(p => Number.isSafeInteger(p.points))).toBe(true);
    expect(result.every(p => Number.isInteger(p.points))).toBe(true);
  });

  it('UT-RAND-04: Effective delta always in [-500,+500] and always integer (100 consecutive runs)', () => {
    const baseInput = Array.from({ length: 10 }, (_, i) => mkPlayer(`p${i}`, (i + 1) * 100));
    let violations = 0;

    for (let run = 0; run < 100; run++) {
      const result = randomizePoints(baseInput);
      const lookup = new Map(baseInput.map(p => [p.id, p.points]));
      for (const player of result) {
        const delta = player.points - lookup.get(player.id)!;
        if (!Number.isInteger(delta) || delta < -500 || delta > 500) {
          violations++;
        }
      }
    }

    expect(violations).toBe(0);
  });

  it('UT-RAND-05: Pure function — input not mutated, different reference', () => {
    const input = Array.from({ length: 5 }, (_, i) => mkPlayer(`p${i}`, (i + 1) * 100));
    const clone = JSON.parse(JSON.stringify(input));
    const result = randomizePoints(input);
    expect(JSON.stringify(input)).toEqual(JSON.stringify(clone));
    expect(result).not.toBe(input);
    expect(result.every((p, i) => p !== input[i])).toBe(true);
  });

  // ==============================================================
  // UT-EDGE-00a..00b — Delta boundaries (mock Math.random)
  // ==============================================================

  it('UT-EDGE-00a: Lower-bound delta = -500 produced deterministically', () => {
    const mock = vi.fn().mockReturnValue(0);
    Math.random = mock;

    const result = randomizePoints([mkPlayer('p1', 500)]);
    const effectiveDelta = result[0].points - 500;

    expect(effectiveDelta).toBe(-500);
    expect(result[0].points).toBe(0);
    expect(mock).toHaveBeenCalledTimes(1);
  });

  it('UT-EDGE-00b: Upper-bound delta = +500 produced deterministically', () => {
    const mock = vi.fn().mockReturnValue(0.9999999999999999);
    Math.random = mock;

    const result = randomizePoints([mkPlayer('p1', 500)]);
    const effectiveDelta = result[0].points - 500;

    expect(effectiveDelta).toBe(500);
    expect(result[0].points).toBe(1000);
    expect(mock).toHaveBeenCalledTimes(1);
  });

  // ==============================================================
  // UT-EDGE-01..02 — Retry finds valid value
  // ==============================================================

  it('UT-EDGE-01: points = 0 — retry finds valid positive value in 5 attempts', () => {
    const mock = vi.fn()
      .mockReturnValueOnce(0.5)       // delta=0 (invalid: no change)
      .mockReturnValueOnce(0.4)       // delta=-100 (invalid: negative)
      .mockReturnValueOnce(0)         // delta=-500 (invalid: negative)
      .mockReturnValueOnce(0.3)       // delta=-200 (invalid: negative)
      .mockReturnValue(0.6);          // delta=+100 (valid)

    Math.random = mock;

    const result = randomizePoints([mkPlayer('p1', 0)]);

    expect(mock).toHaveBeenCalledTimes(5);
    expect(result[0].points).toBe(100);
    expect(result[0].points).not.toBe(0);
  });

  it('UT-EDGE-02: points = MAX_SAFE_INTEGER — retry finds valid lesser value', () => {
    const mock = vi.fn()
      .mockReturnValueOnce(0.6)       // delta=+100 → overflow, !safe
      .mockReturnValueOnce(0.5)       // delta=0 → no change, invalid
      .mockReturnValueOnce(0.999999)  // delta≈+499 → overflow, !safe
      .mockReturnValueOnce(0.5)       // delta=0 → no change, invalid
      .mockReturnValue(0.4);          // delta=-100 → valid

    Math.random = mock;

    const result = randomizePoints([mkPlayer('p1', Number.MAX_SAFE_INTEGER)]);

    expect(mock).toHaveBeenCalledTimes(5);
    expect(result[0].points).toBe(Number.MAX_SAFE_INTEGER - 100);
    expect(result[0].points).toBeLessThan(Number.MAX_SAFE_INTEGER);
    expect(Number.isSafeInteger(result[0].points)).toBe(true);
  });

  // ==============================================================
  // UT-EDGE-03 — 100 consecutive failures → fallback
  // ==============================================================

  it('UT-EDGE-03: 100 consecutive failures triggers fallback (not called 101)', () => {
    const mock = vi.fn().mockReturnValue(0.5);  // delta=0 every time → always invalid
    Math.random = mock;

    const result = randomizePoints([mkPlayer('any', 500)]);

    expect(mock).toHaveBeenCalledTimes(100);
    expect(result[0].points).toBe(501);  // fallback: 500 + 1 (not MAX_SAFE_INTEGER)
    expect(result[0].points).not.toBe(500);
    expect(result[0].points).toBeGreaterThanOrEqual(0);
  });

  // ==============================================================
  // UT-EDGE-04 — 99 failures, 100th succeeds → fallback NOT used
  // ==============================================================

  it('UT-EDGE-04: 99 failures → 100th succeeds → fallback NOT used', () => {
    const seq: number[] = [];
    for (let i = 0; i < 99; i++) seq.push(0.5);  // delta=0 (invalid) × 99
    seq.push(0.55);  // delta=+50 (valid) on 100th call

    const mock = vi.fn();
    let idx = 0;
    mock.mockImplementation(() => seq[idx++] ?? seq[seq.length - 1]);
    Math.random = mock;

    const result = randomizePoints([mkPlayer('p1', 1000)]);

    expect(mock).toHaveBeenCalledTimes(100);
    expect(result[0].points).toBe(1050);              // 1000 + 50
    const fallbackValue = 1000 + 1;                     // fallback would give 1001
    expect(result[0].points).not.toBe(fallbackValue);  // 1050 != 1001 → fallback NOT applied
  });

  // ==============================================================
  // UT-EDGE-05..06 — Fallback edge cases
  // ==============================================================

  it('UT-EDGE-05: Fallback when points = MAX_SAFE_INTEGER and all 100 fail', () => {
    const mock = vi.fn().mockReturnValue(0.5);  // delta=0 ×100 → all invalid
    Math.random = mock;

    const result = randomizePoints([mkPlayer('maxed', Number.MAX_SAFE_INTEGER)]);

    expect(mock).toHaveBeenCalledTimes(100);
    expect(result[0].points).toBe(Number.MAX_SAFE_INTEGER - 1);
    expect(Number.isSafeInteger(result[0].points)).toBe(true);
    expect(result[0].points).not.toBe(Number.MAX_SAFE_INTEGER + 1);
  });

  it('UT-EDGE-06: Fallback when points = 0 and all 100 fail', () => {
    const mock = vi.fn().mockReturnValue(0.5);  // delta=0 ×100 → all invalid
    Math.random = mock;

    const result = randomizePoints([mkPlayer('p0', 0)]);

    expect(mock).toHaveBeenCalledTimes(100);
    expect(result[0].points).toBe(1);
    expect(result[0].points).not.toBe(0);
    expect(result[0].points).toBeGreaterThanOrEqual(0);
  });

  // ==============================================================
  // UT-EDGE-07 — Pressure test (real Math.random, 1000 runs)
  // ==============================================================

  it('UT-EDGE-07: Pressure test — 1000 runs, no flakiness', () => {
    for (let i = 0; i < 1000; i++) {
      const result = randomizePoints([mkPlayer('stress', 500)]);
      expect(result[0].points).not.toBe(500);
      expect(result[0].points).toBeGreaterThanOrEqual(0);
      expect(Number.isSafeInteger(result[0].points)).toBe(true);
    }
  });
});
