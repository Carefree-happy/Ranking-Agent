# Test Plan — React Ranking Demo

> Source documents: `AGENTS.md`, `docs/01-requirements.md`, `docs/02-architecture.md`, `docs/03-task-plan.md`.
> This plan does not modify source documents.

## 1. Test Strategy Overview

| Layer | Framework | Environment | Scope |
|-------|-----------|-------------|-------|
| **Unit** | Vitest | Node (default) | `sortByPoints()`, `randomizePoints()`, boundary math |
| **Animation** | Browser manual + prototype | Browser | AN-1 (T-1..T-7), AN-2, AN-3 |
| **UI / Responsive** | Browser manual | Browser (Chrome DevTools device mode) | Layout, visual styling, breakpoints 375/768/1024 |
| **Integration** | Manual + smoke | Browser + `npm run build && npm run preview` | Full user flow, production build validation |

**Constraints:**
- Vitest is the sole test framework.
- No Jest, Playwright, Cypress, jsdom, @testing-library/react, or any other testing library.
- Animation and responsive tests require browser observation — no automated visual regression.
- Do not change architecture, requirements, or production code to enable testing.
- Do not mark unimplemented features as "passed".

## 2. Unit Tests (Vitest, Node Environment)

### 2.1 `sortByPoints()` Tests

| Test ID | Objective | Preconditions | Input | Steps | Expected Result | Source |
|---------|-----------|---------------|-------|-------|-----------------|--------|
| **UT-SORT-01** | Descending points order | `sortByPoints` imported | `[{id:'a',points:100},{id:'b',points:300},{id:'c',points:200}]` | Call once | Output order: b(300), c(200), a(100) | Arch §7 |
| **UT-SORT-02** | Tiebreaker: Player.id ascending | Same | `[{id:'charlie',points:50},{id:'alice',points:50},{id:'bob',points:50}]` | Call 5 times | Every call returns: alice(50), bob(50), charlie(50) | Arch §7, §7.1 |
| **UT-SORT-03** | Pure function: input not mutated | Same | `[{id:'a',points:100},{id:'b',points:200}]` | Clone input before call, compare after | `inputArray` content identical pre/post; `result !== inputArray` (different reference) | Arch §7 pseudo-code step 1 |
| **UT-SORT-04** | Empty array | Same | `[]` | Call once | Returns `[]`, not mutated | Edge case |
| **UT-SORT-05** | Single element | Same | `[{id:'solo',points:42}]` | Call once | Returns `[{id:'solo',points:42}]` | Edge case |
| **UT-SORT-06** | All points equal — all determined by tiebreaker | Same | `[{id:'zeta',points:10},{id:'alpha',points:10},{id:'mike',points:10},{id:'bravo',points:10}]` | Call once | Order: alpha, bravo, mike, zeta (lexicographic by id) | Arch §7 |
| **UT-SORT-07** | Mixed scenario: tie + different points | Same | `[{id:'d',points:200},{id:'b',points:100},{id:'c',points:100},{id:'a',points:100}]` | Call once | Order: d(200), a(100), b(100), c(100) | Arch §7 |

### 2.2 `randomizePoints()` — Value Change + Non-Negativity

| Test ID | Objective | Preconditions | Input | Steps | Expected Result | Source |
|---------|-----------|---------------|-------|-------|-----------------|--------|
| **UT-RAND-01** | All players' points change | `randomizePoints` imported | 10-player array with distinct points | Call once; compare pre/post per-player | Every player's `result.points !== original.points` | FR-2.1, AC-3 |
| **UT-RAND-02** | All points >= 0 | Same | 10-player array (any values including 0) | Call once; check every result | Every `result.points >= 0` | FR-2.5, AC-14 |
| **UT-RAND-03** | All results are safe integers | Same | 10-player array | Call once; check every result | `Number.isSafeInteger(result.points)` is true for all | Arch §8.1 |
| **UT-RAND-04** | Effective delta (result - input) always within [-500, +500] and always integer | Same | 10-player array | Execute `randomizePoints(input)` **100 consecutive times**. For each of the 100 calls: (1) Build `Map<player.id, input.points>` lookup from the input array. (2) For each output player, compute `effectiveDelta = output.points - lookup.get(output.id)`. | Across all 100 calls × 10 players = 1000 deltas total: **every single one** must satisfy (a) `Number.isInteger(effectiveDelta)`, (b) `-500 <= effectiveDelta <= +500`. Zero violations tolerated. Compute deltas from input/output pairs via Player.id matching — **do NOT** access `randomizePoints`' internal variables. | Arch §8.1, §8.2 |
| **UT-RAND-05** | Pure function: input not mutated | Same | Clone input before call | Compare input pre/post | `inputArray` unchanged; `result !== inputArray` | Arch §8.1 |

### 2.3 `randomizePoints()` — Retry / Fallback Mechanism

All retry/fallback tests operate on **a single Player passed to randomizePoints** (or a 1-element array variant) to isolate one player's retry loop. Part A pressure tests in 2.2 use the full 10-player array — this isolation keeps `Math.random()` call-count assertions unambiguous.

| Test ID | Objective | Preconditions | Mock Setup | Single Player Input | Steps | Expected Result | Source |
|---------|-----------|---------------|------------|---------------------|-------|-----------------|--------|
| **UT-EDGE-00a** | Lower-bound delta = -500 produced deterministically | `Math.random` mock installed. Mock values must be chosen to produce delta = -500 — the exact mock value depends on the implementation's delta formula, which Arch §8 does not prescribe. | See Steps | Call `randomizePoints([{id:'p1', points: 500}])` (**single-element array, NOT a bare Player**). Compute `effectiveDelta = result[0].points - 500`. | `effectiveDelta` equals exactly **-500** (integer). Result = 0 (valid: >= 0 and !== original). `Math.random()` called exactly 1 time. This test confirms the lower bound of Arch §8.2 is reachable. | Arch §8.1, §8.2 |
| **UT-EDGE-00b** | Upper-bound delta = +500 produced deterministically | Same | See Steps | Call `randomizePoints([{id:'p1', points: 500}])` (**single-element array**). Compute `effectiveDelta = result[0].points - 500`. | `effectiveDelta` equals exactly **+500** (integer). Result = 1000 (valid). `Math.random()` called exactly 1 time. This test confirms the upper bound of Arch §8.2 is reachable. | Arch §8.1, §8.2 |
| **UT-EDGE-01** | points = 0: retry finds valid positive value | `Math.random` mock installed | Mock sequence: first calls produce invalid candidates (negative or delta=0); final call produces valid positive candidate. | `[{id:'p1', points: 0}]` (**single-element array**) | Call `randomizePoints([...])` once; check mock call count | `Math.random()` called exactly **5 times**; final `result[0].points = 100`; fallback NOT used | Arch §8.1 |
| **UT-EDGE-02** | points = Number.MAX_SAFE_INTEGER: retry finds valid lesser value | Same | Mock sequence: first calls produce delta > 0 (would overflow safe integer); final call produces valid negative delta. | `[{id:'p1', points: Number.MAX_SAFE_INTEGER}]` (**single-element array**) | Call once; check mock call count | `Math.random()` called exactly **5 times**; final `result[0].points < MAX_SAFE_INTEGER`; `Number.isSafeInteger(result[0].points)`; fallback NOT used | Arch §8.1 |
| **UT-EDGE-03** | 100 consecutive failures → fallback triggers | Same | Mock returns values that always produce invalid candidates (delta = 0). | `[{id:'any', points: 500}]` (**single-element array**) | Call once; check mock call count + result | `Math.random()` called exactly **100 times** (no 101st). Final `result[0].points === 501` (fallback: input + 1, since input is not MAX_SAFE_INTEGER). Result >= 0 and differs from input. | Arch §8.1, §8.2 |
| **UT-EDGE-04** | 99 failures → 100th succeeds → fallback NOT used | Same | First 99 calls produce invalid candidates (delta = 0). 100th call produces valid +50 delta. | `[{id:'p1', points: 1000}]` (**single-element array**) | Call once; check mock call count + result | `Math.random()` called exactly **100 times**. Final `result[0].points = 1050`. Fallback formula for this input = 1001. Since 1050 != 1001, fallback was NOT applied. | Arch §8.1 |
| **UT-EDGE-05** | Fallback when points = MAX_SAFE_INTEGER and all 100 fail | Same | 100x delta = 0 | `[{id:'maxed', points: Number.MAX_SAFE_INTEGER}]` (**single-element array**) | Call once | `result[0].points = Number.MAX_SAFE_INTEGER - 1` (NOT + 1, which would overflow). `Number.isSafeInteger(result[0].points)` is true | Arch §8.1 fallback branch |
| **UT-EDGE-06** | Fallback when points = 0 and all 100 fail | Same | 100x delta = 0 | `[{id:'p0', points: 0}]` (**single-element array**) | Call once | `result[0].points = 1` (fallback: 0 + 1). Never stays at 0, never goes negative. | Arch §8.1 fallback branch |
| **UT-EDGE-07** | Random pressure test — no flakiness over 1000 runs | Same (real Math.random) | No mock — real random | `[{id:'stress', points: 500}]` (**single-element array**) | Run `randomizePoints([...])` 1000 times; assert each result | Every `result[0].points !== 500`; every `>= 0`; every is a safe integer. No exceptions. | FR-2.1, AC-14 |

**Note:** Fallback is a conditional expression inside `randomizePoints()` — not a separately exported function. Do NOT require spying on a non-existent fallback function. Verify fallback behavior by (a) Math.random call count, and (b) comparing final result to the deterministic fallback formula.

## 3. Animation Tests

### 3.1 AN-1 — Point Value Conditional Animation (Prototype Gate)

All T-1..T-7 are **browser manual observation tests** run against the isolated `src/prototypes/AnimatedPointsPrototype.tsx` component. These must pass **before** `P6-AN-1` proceeds to final Hook implementation.

| Test ID | Scenario | Input | Expected Behavior | Source |
|---------|----------|-------|-------------------|--------|
| **AN1-T1** | Initial mount, non-zero points | `points = 1000` | Display shows `1000` directly. **NO spring from 0 → 1000**. No visual loading. | Arch §9.1 Rule 1 |
| **AN1-T2** | Points increase | `1000 → 1200` | Number animates upward smoothly with spring feel | Arch §9.1 Rule 2 |
| **AN1-T3** | Points decrease | `1200 → 900` | Display snaps instantly to `900`. **NO downward animation, NO spring, NO fade**. | Arch §9.1 Rule 3 |
| **AN1-T4** | Points unchanged | `900 → 900` | No animation. Display stays at 900. | Arch §9.1 Rule 4 |
| **AN1-T5** | Rapid successive increases | 3+ quick clicks, each +100 | Each increment responds. Final display shows the **latest** value, not a lagging intermediate. Spring may queue or interrupt — both acceptable. | Arch §9.1 |
| **AN1-T6** | Rapid increase → immediate decrease | Click +100 quickly, then -300 | Final display = decreased value, shown **instantly** with no residual spring from the increase | Arch §9.1 |
| **AN1-T7** | React Strict Mode | Run `npm run dev` (Strict Mode on), run T-1..T-6 | No extra initial animation. No duplicate animations. No console errors from double-invocation | Arch §9.1 R-2 mitigation |

**Recording requirement:** For each T-1..T-7, note which Hook combination produced the pass (e.g., "useSpring with jump() on mount" or "detached MotionValue + useEffect sync"). This is the technical artifact that unlocks P6-AN-1. **After P6-AN-1 implements the final Hook into `LeaderboardRow.tsx`, ALL 7 tests (T-1 through T-7) must be re-run against the real integrated component** (not just the prototype) — do not skip T-1 or T-4 assuming they don't regress.

**If T-1..T-7 fail for any combination:** Follow the Risk Mitigation table in Arch §9.1 (R-1, R-2, R-3). Do NOT proceed to P6-AN-1 until all 7 pass with a proven Hook pair.

### 3.2 AN-2 — Row Position Shift (Layout Animation)

These are **browser manual** tests run against the fully integrated Leaderboard (after P5-6 static Leaderboard renders rows + **P6-1 AN-2 row position animation is wired in**).

| Test ID | Scenario | Steps | Expected Behavior | Source |
|---------|----------|-------|-------------------|--------|
| **AN2-01** | Rank change on Randomize | Open app, note a specific player's row position, click Randomize repeatedly | That same player row **visually slides** from old position to new position. The player's avatar/name/points column stays coherent during the move — no "disappear-and-remount" flash | Arch §9.2, AC-6 |
| **AN2-02** | No disappear-and-remount flash on rank change | Randomize so ranks change dramatically (top 3 swap with bottom 3). Watch a specific player row closely. | That player row (avatar + name + points) **visually slides continuously** from old position to new position. There is NO moment where it disappears and re-appears at the new slot — no flash, no blank row, no "jump" that suggests unmount/remount. | Arch §9.2, AC-6 |
| **AN2-03** | Key correctness (source code review only) | Read `Leaderboard.tsx` `.map()` call and `LeaderboardRow.tsx` signature. No browser or DevTools verification needed — source inspection alone is sufficient. | (a) `Leaderboard.tsx`: `.map((player, i) => <LeaderboardRow key={player.id} player={player} rank={i + 1} />)` — `key={player.id}` placed at the `.map()` site. (b) `LeaderboardRow.tsx`: component function signature does NOT destructure or reference a `key` prop. | AC-16, Arch §5.2, §9.2, §13.2 |

### 3.3 AN-3 — Sequential Initial Entry

| Test ID | Scenario | Steps | Expected Behavior | Source |
|---------|----------|-------|-------------------|--------|
| **AN3-01** | First load entry | Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R) | 10 rows appear sequentially from top to bottom, each with a slight stagger (~80ms apart). Direction: fade + translate downward from above into position | Arch §9.3, AC-13 |
| **AN3-02** | No re-trigger on Randomize | After AN3-01 completes, click Randomize | NO sequential entry animation re-plays. Rows already visible just update their points and shift positions (AN-2 handles that). Only rank positions change, not the entry appearance. | Arch §9.3 Re-trigger guard |
| **AN3-03** | No re-trigger on Reset | After AN3-01 completes, click Reset | Same as AN3-02 — NO sequential entry animation | Arch §9.3 |

## 4. UI & Responsive Tests

All **browser manual** tests. Run in Chrome DevTools responsive mode at breakpoints 375px (mobile), 768px (desktop), 1024px (tablet/desktop-wide).

| Test ID | Objective | Breakpoint | Steps | Expected Result | Source |
|---------|-----------|------------|-------|-----------------|--------|
| **UI-01** | Exactly 10 rows render | Any | Open app, count rows | 10 rows visible. No 11th row, no missing row | FR-1.1, AC-1 |
| **UI-02** | Rank numbers 1–10 correct | Any | Read rank badge on each row | Row 1 shows "1", row 2 shows "2"... row 10 shows "10" | FR-1.3 |
| **UI-03** | Top 3 visually distinct | Any | Visually compare | Rows 1–3 have accent styling (badge, glow, or distinct background). Rows 4–10 are uniform. | FR-1.4, AC-2 |
| **UI-04** | Every row shows avatar | Any | Scan all 10 rows | No broken image icon, no missing avatar slot. All 10 rows display an avatar. | FR-1.5, AC-12 |
| **UI-05** | Every row shows name + points | Any | Scan all 10 rows | Each row has a readable player name + numeric points value | FR-1.1 |
| **UI-06** | Randomize button works | Any | Click Randomize 3x | All 10 point values visibly change; rows re-sort | FR-2.2, AC-3 |
| **UI-07** | Reset button works | Any | Record initial point values, click Randomize, click Reset | All values return exactly to recorded initial values | FR-2.3, AC-7 |
| **UI-08** | Mobile layout readable | 375px | View app at mobile width | All text legible, no horizontal scrollbar, no content clipped, buttons tapable | AC-9, Arch §11 |
| **UI-09** | Desktop layout readable | 768px | View app at desktop width | Larger avatar (48px), row height ~64px, comfortable spacing | AC-8, Arch §11.3 |
| **UI-10** | No overflow / horizontal scroll | 375, 767, 768, 1024 | Check horizontal scrollbar on all four widths | No horizontal scrollbar appears at any breakpoint | Layout hygiene |
| **UI-11** | Mobile control buttons reachable | 375px | Try tapping Randomize and Reset | Both buttons are tappable; no finger-sized touch target issues | FR-2.4 |
| **UI-12** | 768px breakpoint boundary: mobile vs desktop layout switches correctly | 767px (mobile side) + 768px (desktop side) | Toggle viewport between 767px and 768px. Observe avatar size (32px vs 48px), row height (~48px vs ~64px), spacing. | At 767px: mobile layout active (32px avatars, ~48px rows, tight padding). At 768px: desktop layout active (48px avatars, ~64px rows, generous padding). No layout glitches or stuck states when toggling back and forth. | AC-8, AC-9, Arch §11.1, §11.3 |


## 5. Integration & Full Acceptance Tests

Run against the **fully integrated production build**: `npm run build && npm run preview`.

| Test ID | Objective | Steps | Expected Result | Source |
|---------|-----------|-------|-----------------|--------|
| **INT-01** | First load | Run `npm run build && npm run preview`, open URL | App loads cleanly. AN-3 sequential entry plays. 10 players shown sorted by descending points. Top 3 distinct. | AC-1, AC-2, AC-13 |
| **INT-02** | Console: errors forbidden, warnings recorded | Open DevTools Console. Run INT-01, then INT-03..INT-07 in sequence. Record every message. | **Errors**: zero tolerated — any error (including React Strict Mode double-invocation warnings that register as errors) is a FAIL. **Warnings**: record all, evaluate individually. React Strict Mode double-invocation *warnings* (not errors) are expected in dev mode and do NOT fail this test. Other warnings (e.g., deprecated API, prop mismatch) should be investigated. | AC-11 |
| **INT-03** | Randomize multiple times | Click Randomize 5 times, watch each result | Every Randomize: all 10 values differ from pre-click. No values < 0. Rows auto-reorder. AN-1 animations fire per-player correctly. AN-2 row shifts play. | AC-3, AC-5, AC-6, AC-14 |
| **INT-04** | Reset flow | After several Randomize clicks, click Reset | Returns to exact initial values recorded at INT-01. No residual animation artifacts. | AC-7 |
| **INT-05** | Rank is computed, not stored | **Step 1 — Vitest test** (automated): Import `sortByPoints`. Create array `[{id:'a', points:100}, {id:'b', points:200}]`. Assert initial sort gives b→a. Swap points → `[{id:'a', points:200}, {id:'b', points:100}]`. Re-sort. Assert order flips to a→b. **Step 2 — Source review**: Read the `Player` type definition in `src/types/player.ts`. Confirm there is NO `rank` field. Confirm `Leaderboard.tsx` computes rank as `index + 1` from the sorted array's `.map()`. | After swap + re-sort: the player with higher points has rank 1. Player type has no rank field. Rank is purely a derived value from sort output position. | AC-4, FR-3.1 |
| **INT-06** | No persistence | Hard refresh (Cmd+Shift+R) after INT-03..INT-04 | Data resets to initial mock state. No carryover of previous session values. | FR-3.2, AC-10 |
| **INT-07** | Production build + preview | `npm run build` succeeds → `npm run preview` serves. Capture every message (error + warning) from the build output. | **Errors**: zero tolerated — any build error or TypeScript error is a FAIL. **Warnings**: record all, evaluate individually. Non-critical warnings (e.g., Vite asset size hints, source map suggestions) do NOT automatically fail this test. Treat warnings that indicate broken functionality (e.g., unresolved import, type mismatch warning from `tsc --noEmit`) as FAIL. Preview must load and behave identically to dev mode. | P1-1 acceptance |

## 6. Requirement Traceability Matrix

| Requirement / AC | Test ID | Test Type | Verification Method |
|------------------|---------|-----------|---------------------|
| **FR-1.1** (10 ranked players) | UI-01 | Manual UI | Browser count rows |
| **FR-1.2** (tie stability) | UT-SORT-02, UT-SORT-06 | Unit (Vitest) | 5x repeated sort on tied input |
| **FR-1.3** (rank numbers 1–10) | UI-02 | Manual UI | Browser read badges |
| **FR-1.4** (Top 3 distinct visual) | UI-03 | Manual UI | Visual comparison |
| **FR-1.5** (avatar renders) | UI-04 | Manual UI | Visual scan |
| **FR-2.1** (all values change, >= 0) | UT-RAND-01, UT-RAND-02, UT-RAND-04, UT-EDGE-07 | Unit (Vitest) | Automated assertions |
| **FR-2.2** (auto re-sort) | INT-03 | Integration | Browser observe |
| **FR-2.3** (Reset restores initial) | UI-07, INT-04 | Manual UI + Integration | Browser + value recording |
| **FR-2.4** (controls work mobile + desktop) | UI-06, UI-11 | Manual UI | Mobile + desktop viewport test |
| **FR-2.5** (points never < 0) | UT-RAND-02, UT-EDGE-01, UT-EDGE-05, UT-EDGE-06 | Unit (Vitest) | Edge-case boundary tests |
| **FR-3.1** (rank computed, not stored) | INT-05 | Integration | Swap points → observe rank swap |
| **FR-3.2** (no persistence) | INT-06 | Integration | Hard refresh + compare |
| **FR-3.3** (stable Player id key, no index key) | AN2-03 | Animation | Source code review (Leaderboard.tsx `.map()` + LeaderboardRow.tsx signature) |
| **AC-1** (TOP 10 descending) | UI-01, INT-01 | Manual + Integration | Browser order check |
| **AC-2** (Top 3 distinct) | UI-03 | Manual UI | Visual comparison |
| **AC-3** (Randomize changes all values + reorder) | UT-RAND-01, INT-03 | Unit + Integration | Automated + browser |
| **AC-4** (rank computed from points) | INT-05 | Integration | Swap test |
| **AC-5** (AN-1: increase animates, decrease does not) | AN1-T2, AN1-T3, AN1-T5, AN1-T6 | Animation (manual) | Browser observation |
| **AC-6** (AN-2: row position tracks same player identity) | AN2-01, AN2-02 | Animation (manual) | Browser observation (smooth sliding + no disappear/remount flash) |
| **AC-7** (Reset restores initial) | INT-04 | Integration | Browser |
| **AC-8** (desktop >= 768px functional) | UI-09, UI-10, UI-12 | Responsive | 768px viewport |
| **AC-9** (mobile < 768px functional) | UI-08, UI-10, UI-12 | Responsive | 375px + 767px viewports |
| **AC-10** (refresh restores initial) | INT-06 | Integration | Hard refresh |
| **AC-11** (no console errors; warnings evaluated) | INT-02 | Integration | Console inspection (errors FAIL; warnings recorded individually) |
| **AC-12** (all 10 avatars present) | UI-04 | Manual UI | Visual scan |
| **AC-13** (AN-3: sequential first-load entry) | AN3-01, AN3-02, AN3-03 | Animation (manual) | Hard refresh observation |
| **AC-14** (points never < 0) | UT-RAND-02, UT-EDGE-01..06, UT-EDGE-07 | Unit (Vitest) | All boundary tests |
| **AC-15** (tie stability via Player.id ascending) | UT-SORT-02, UT-SORT-06, UT-SORT-03 | Unit (Vitest) | 5x repeated sort + pure-function check |
| **AC-16** (React key = player.id, placed at map site) | AN2-03 | Source code review | Read Leaderboard.tsx `.map()` + LeaderboardRow.tsx signature |
| **AN-1** (7 scenarios) | AN1-T1..T7 | Animation (manual) | Gate during P4-1; full re-verify during P6-AN-1 final Hook integration |
| **AN-2** (layout animation via motion.li layout) | AN2-01..03 | Animation (manual) | Browser observation (AN2-01/02) + source code review (AN2-03) |
| **AN-3** (sequential stagger + re-trigger guard) | AN3-01..03 | Animation (manual) | Browser observation |

## 7. Test Result Recording Specification

### 7.1 Status Values

| Status | Meaning |
|--------|---------|
| **NOT RUN** | Test not yet executed |
| **PASS** | All expected results met |
| **FAIL** | One or more expected results not met — failure must be documented |
| **BLOCKED** | Cannot run yet (dependency not implemented or environment missing) |

### 7.2 Execution Record Template

When a test is run, record:

| Field | Content Example |
|-------|-----------------|
| **Date** | 2026-12-XX |
| **Environment** | macOS 15 / Chrome 131 / Node v20.x / Vitest latest |
| **Test ID** | UT-SORT-02 |
| **Actual Result** | Output order alice→bob→charlie across all 5 calls |
| **Status** | PASS |
| **Failure Reason** | (leave blank if PASS) |
| **Notes** | Input array unchanged after call — pure-function check also passed |

### 7.3 Where to Record

- Unit test results: captured automatically by `npm test` output + Vitest report.
- Animation / UI / integration results: recorded by the tester in a markdown file or issue tracker.
- **Do not** modify this test plan with pass/fail results — keep this as the authoritative test definition.

## 8. Open Questions & Known Limitations

| # | Item | Status |
|---|------|--------|
| 1 | No automated visual regression — AN-1..AN-3 animations require human observation. Accept trade-off: animation quality is inherently subjective, and adding Playwright/Cypress violates the "sole Vitest" constraint. | Accepted |
| 2 | `UI-05` (name + points visible) is subjective at mobile breakpoint (375px). Tester judgment allowed. | Accepted |
| 3 | `UT-EDGE-03` (100 consecutive failures) requires constructing a `Math.random` mock that returns exactly delta=0 on every call. This is test-environment setup, not a product-code change. Do NOT modify the production function's internal API to facilitate this. | Accepted |
| 4 | The random pressure test `UT-EDGE-07` runs 1000 real random calls — it is included as a confidence check, not a deterministic gate. If it ever fails, investigate; otherwise treat as informational. | Accepted |
| 5 | No performance/load tests — scope is 10-player demo, no user scale. | Out of scope (per AGENTS.md + 01-requirements.md §8) |

## 9. Phase Alignment with Task Plan

| Task Plan Phase | Relevant Test IDs | Timing |
|-----------------|-------------------|--------|
| P1-4 (Vitest config) | — (enables all unit tests) | Before any UT-* runs |
| P3-2 (sortByPoints) | UT-SORT-01..07 | Immediately after P3-2 completes |
| P3-4 (randomizePoints) | UT-RAND-01..05, UT-EDGE-01..07 | Immediately after P3-4 completes |
| P4-1 (AN-1 prototype gate) | AN1-T1..T7 | Prototype must pass ALL 7 before P6-AN-1 can start |
| P5-6 (static Leaderboard) | UI-01..05 | After P5-6 |
| P6-1 (AN-2 row position animation) | AN2-01..03 | After P6-1 |
| P6-2 (AN-3 sequential entry) | AN3-01..03 | After P6-2 (requires P6-1) |
| P6-AN-1 (AN-1 final Hook) | AN1-T1..T7 (**all 7 scenarios re-verified in the real integrated component**, not just the prototype) | After P6-AN-1 completes coding |
| P7-3 (responsive styles) | UI-08..12 | After P7-3 |
| P8-1 (full acceptance) | INT-01..07 + all prior tests re-verified | Final step |
