# React Ranking Demo — Task Plan

> **Architecture reference:** `docs/02-architecture.md` (Section 14 Architecture Constraints — cannot change without updating that document first)
> **Requirements reference:** `docs/01-requirements.md`
> **Methodology:** Documentation-Driven Development (AGENTS.md)

---

## Phase 1: Project Initialization

### P1-1: Vite + React + TypeScript Setup

| Field | Content |
|-------|---------|
| **Task ID** | P1-1 |
| **Objective** | Initialize Vite project with React 18 + TypeScript template, install Framer Motion. **Must not overwrite existing project documentation** |
| **Files involved** | `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx` |
| **Work** | **Before initialization**: list current directory contents. Confirm `AGENTS.md` and `docs/` exist. If either is missing, **STOP — this task cannot proceed without project documentation**. Run `npm create vite@latest . -- --template react-ts`. Monitor Vite's interactive prompts: **(a) If Vite offers "Ignore files and continue" — only select this option after manually listing the files Vite would keep and confirming `AGENTS.md` and `docs/` are all preserved; (b) If Vite proposes to delete, overwrite, or clean any existing files — select "Cancel" / "Abort" immediately and stop; (c) Do NOT use `--force`. Do NOT overwrite or delete `AGENTS.md` or any file under `docs/`**. After successful scaffold: `npm install` → **`npm install react@18 react-dom@18 @types/react@18 @types/react-dom@18`** → verify `package.json` shows all four at version `18.x` or `^18.x` → `npm install framer-motion` → verify dev server starts on `http://localhost:5173` |
| **Prereqs** | None |
| **Acceptance** | `npm run dev` starts without error; browser shows default Vite landing page with no TS errors in console; `package.json` dependencies show `react`, `react-dom`, `@types/react`, `@types/react-dom` all at version `^18.x` (Vite may default React 18 template to `^18.3.1`, which is fine); `AGENTS.md` and all files under `docs/` remain untouched (verify with `git diff` or file timestamps — zero diff on doc files) |

### P1-2: Project Directory Structure

| Field | Content |
|-------|---------|
| **Task ID** | P1-2 |
| **Objective** | Create the full directory skeleton per `02-architecture.md` Section 3 |
| **Files involved** | `src/types/`, `src/data/`, `src/utils/`, `src/hooks/`, `src/components/`, `src/assets/avatars/`, `src/styles/` |
| **Work** | Create all directories; add `.gitkeep` placeholder files in empty dirs so git tracks them |
| **Prereqs** | P1-1 |
| **Acceptance** | `tree src/` shows all 7 subdirectories exactly matching the architecture tree; no extra directories created |

### P1-3: Framer Motion Import Verification (Temporary — Cleanup After)

| Field | Content |
|-------|---------|
| **Task ID** | P1-3 |
| **Objective** | Prove Framer Motion installs correctly and can be imported. **All temporary verification code must be deleted after this task passes** |
| **Files involved** | `src/main.tsx` (temporary edit, reverted after verification), or throwaway test file `src/_tmp_fm_check.tsx` (deleted after verification) |
| **Work** | Option A (edit main.tsx temporarily): add `import { motion } from 'framer-motion'` and a one-line `<motion.div />` in the render → run `npm run build` to confirm no compile error → then **completely revert main.tsx to its Vite-default state**. Option B (cleaner): create `src/_tmp_fm_check.tsx` with just the import and a motion component → run `npx tsc --noEmit` on it → delete the file immediately. **Do NOT leave any `framer-motion` import or `motion.*` component in `main.tsx` beyond this task** |
| **Prereqs** | P1-1 |
| **Acceptance** | `import { motion } from 'framer-motion'` compiles without TS errors; **after cleanup**: `main.tsx` contains zero `framer-motion` references; `src/_tmp_fm_check.tsx` does not exist; dev server still starts cleanly |


### P1-4: Vitest Test Environment Configuration

| Field | Content |
|-------|---------|
| **Task ID** | P1-4 |
| **Objective** | Install Vitest and configure the test runner. **Only Vitest — no DOM testing libraries needed for pure utility tests** |
| **Files involved** | `package.json` (add `vitest` as devDependency), `vite.config.ts` (add typed `test` block), `src/__tests__/smoke.test.ts` (minimal test file) |
| **Work** | `npm install -D vitest` (**only vitest — no jsdom, no @testing-library/react. Default node environment is sufficient for sort/randomize pure function tests**) → add `"test": "vitest run"` script to `package.json` → in `vite.config.ts`, replace any existing `export default` with:<br>`import { defineConfig } from 'vitest/config'`<br><br>`export default defineConfig({`<br>`  // ... keep all existing Vite options (plugins, server, build, etc.) ...`<br>`  test: {`<br>`    environment: 'node',`<br>`    globals: false`<br>`  }`<br>`})`<br>→ create a single minimal test file with **explicit imports** (no globals):<br>`// src/__tests__/smoke.test.ts`<br>`import { describe, it, expect } from 'vitest'`<br>`describe('smoke', () => { it('1 + 1 = 2', () => { expect(1 + 1).toBe(2) }) })` |
| **Prereqs** | P1-1 |
| **Acceptance** | `npm test` runs and exits with code 0; the smoke test passes; Vitest is the **only additional test-related dependency** added beyond Vite, TypeScript, and the project's existing dev dependencies. Specifically: no `jsdom`, no `@testing-library/react`, no `jest`, no `playwright`, no `cypress` appear anywhere in dependencies. `vite.config.ts` uses `defineConfig` from `vitest/config` and compiles cleanly with correct TypeScript types. All test files explicitly import `describe`, `it`, `expect` from `vitest` |

---

## Phase 2: Data Model & Mock Data

### P2-1: Player Type Definition

| Field | Content |
|-------|---------|
| **Task ID** | P2-1 |
| **Objective** | Define the `Player` interface matching `02-architecture.md` Section 4 exactly |
| **Files involved** | `src/types/player.ts` |
| **Work** | Export `Player` interface with fields: `id: string`, `displayName: string`, `points: number` (document as Non-negative safe integer per architecture), `avatar: string`. **No `rank` field** — rank is derived, not stored |
| **Prereqs** | P1-2 |
| **Acceptance** | File exports exactly one `Player` interface; no `rank` field; comment on `points` field matches architecture constraint |

### P2-2: 10 Avatar SVG Assets

| Field | Content |
|-------|---------|
| **Task ID** | P2-2 |
| **Objective** | Generate 10 unique SVG avatar files |
| **Files involved** | `src/assets/avatars/player-01.svg` through `player-10.svg` |
| **Work** | Create 10 distinct SVG files (any visual design — geometric shapes, initials, etc.). Must be valid SVG. Filenames exactly match architecture. Content visual design is TBD-5 — any 10 distinct designs are acceptable |
| **Prereqs** | P1-2 |
| **Acceptance** | `src/assets/avatars/` contains exactly 10 `.svg` files named `player-01.svg`…`player-10.svg`; each is valid SVG (opens in browser) |

### P2-3: Initial Mock Player Data

| Field | Content |
|-------|---------|
| **Task ID** | P2-3 |
| **Objective** | Create 10 hard-coded Player objects with stable IDs, diverse points, and avatar imports |
| **Files involved** | `src/data/initialPlayers.ts` |
| **Work** | - 10 `Player` objects exported as a constant array.<br>- `id`: stable strings (e.g., `"player-01"` … `"player-10"`) — NOT generated UUIDs.<br>- `displayName`: 10 distinct fictional names.<br>- `points`: integers spanning a reasonable range (e.g., 800–2000). All distinct initially. All ≥ 0. All within safe integer range.<br>- `avatar`: use Vite static import (`import avatar01 from '../assets/avatars/player-01.svg'`) — no public URL paths.<br>- Export as `initialPlayers: Player[]` |
| **Prereqs** | P2-1, P2-2 |
| **Acceptance** | Array length = 10; all Player fields present and typed; avatar values are Vite-compiled import URLs; no `.map()` or generator functions used to create the array (must be hard-coded literals) |

---

## Phase 3: Pure Functions & Logic

### P3-1: Sort Utility — Implementation

| Field | Content |
|-------|---------|
| **Task ID** | P3-1 |
| **Objective** | Implement `sortByPoints()` as a pure function per `02-architecture.md` Section 7 |
| **Files involved** | `src/utils/sorting.ts` |
| **Work** | - Accept `players: Player[]`, return **new** `Player[]` (do not mutate input).<br>- Primary: descending by `b.points - a.points`.<br>- Tiebreaker: explicit string lexicographic comparison on `Player.id` — `if a.id < b.id → -1`, `if a.id > b.id → 1`, `return 0`.<br>- No `localeCompare`. No array index fallback.<br>- No side effects, no `Math.random()`, no external calls |
| **Prereqs** | P2-1 |
| **Acceptance** | Function signature matches architecture; pure function confirmed: same input → same output always; input array unchanged after call |

### P3-2: Sort Utility — Tests

| Field | Content |
|-------|---------|
| **Task ID** | P3-2 |
| **Objective** | Write comprehensive tests for `sortByPoints()` |
| **Files involved** | `src/utils/__tests__/sorting.test.ts` (or `.test.tsx`) |
| **Work** | Test cases: (1) descending order correctness, (2) tiebreaker stability — create two players with same points, call sort 5 times, confirm order never flips, (3) empty array → empty array, (4) single element → same element, (5) input array is not mutated, (6) reverse-sorted input gets correctly sorted, (7) all same points → sorted by id ascending |
| **Prereqs** | P1-4 (Vitest must be configured first), P3-1 |
| **Acceptance** | All tests pass; tiebreaker test explicitly verifies stability over multiple calls (AC-15 requirement) |

### P3-3: Randomize Utility — Implementation

| Field | Content |
|-------|---------|
| **Task ID** | P3-3 |
| **Objective** | Implement `randomizePoints()` per `02-architecture.md` Section 8 — retry loop + safe-integer-aware fallback |
| **Files involved** | `src/utils/pointAdjustment.ts` |
| **Work** | - Delta range: `[-500, +500]` (inclusive).<br>- For **each** player individually:<br>  1. Loop up to `MAX_ATTEMPTS = 100`.<br>  2. Compute `candidate = player.points + delta`.<br>  3. Accept **only if** `Number.isSafeInteger(candidate)` AND `candidate !== player.points` AND `candidate >= 0`.<br>  4. On success: keep candidate, break loop.<br>- **Fallback** (only when all 100 attempts fail): `player.points === Number.MAX_SAFE_INTEGER ? player.points - 1 : player.points + 1`<br>- Return **new** `Player[]` (non-mutating — spread each player).<br>- **Do NOT** use `do-while`. Use `while attempts < MAX_ATTEMPTS AND NOT success` with a `success` boolean flag (bug fix from architecture Section 8.1).<br>- **Do NOT** use `MIN_FLOOR_FALLBACK` — fallback is now conditional on MAX_SAFE_INTEGER upper bound |
| **Prereqs** | P2-1 |
| **Acceptance** | Function returns new array; never mutates input; `Math.random()` is the only impure part; fallback never produces values outside `[0, Number.MAX_SAFE_INTEGER]`; fallback always produces a different value than input |

### P3-4: Randomize Utility — Tests

| Field | Content |
|-------|---------|
| **Task ID** | P3-4 |
| **Objective** | Write comprehensive tests for `randomizePoints()` including edge cases, deterministic retry/fallback verification, and stress invariants |
| **Files involved** | `src/utils/__tests__/pointAdjustment.test.ts` |
| **Work** | Test cases:

  **Part A — Stress invariants (non-deterministic, but stable over many runs)**:
  1. Run randomize 50 times. Each time verify: all 10 rows changed value, no points < 0, no points exceed `Number.MAX_SAFE_INTEGER`, all pass `Number.isSafeInteger`, output array is new reference.

  **Part B — Boundary tests with mocked Math.random (deterministic, no flakiness)**:
  2. **Boundary: points = 0** (Math.random mocked). Construct a scenario where the retry loop produces a valid positive delta on the first attempt. Verify new points ≥ 1, differs from 0, is safe integer. (Note: points = 0 can succeed via retry — fallback is not required here.)
  3. **Boundary: points = Number.MAX_SAFE_INTEGER** (Math.random mocked). With points at MAX, any non-negative delta would produce `candidate > MAX` (unsafe), and delta = 0 produces `candidate === player.points`. Only negative deltas produce valid candidates. Mock Math.random to drive the retry loop through negative deltas. Verify a valid result is found within MAX_ATTEMPTS (negative path succeeds), result differs from MAX, is safe integer. (Note: fallback for MAX → MAX-1 is a safety net, but negative retry paths can and should succeed first.)

  **Part C — Retry/fallback mechanism tests (fully deterministic via mocked Math.random, no spy needed)**:

  **Isolation note**: Part A stress tests use the full 10-player array. Part C retry/fallback tests operate on a **single Player** passed to `randomizePoints` (or a 1-element array variant) to isolate one player's retry loop — this keeps the call-count assertions unambiguous.

  Note: `fallback` is a conditional expression inside `randomizePoints()` — not a separately exported function. Do NOT require production code changes (e.g., extracting fallback into a testable function) just to test it. Verify behavior via mocked `Math.random()` call count and final output value.

  4. **Fallback executes after exactly MAX_ATTEMPTS failed candidates**: Mock `Math.random()` to always produce deltas that fail validation (`candidate === player.points` or `candidate < 0` or `!Number.isSafeInteger(candidate)`). Verify:
     - `Math.random()` is called **exactly 100 times** (MAX_ATTEMPTS), once per retry attempt.
     - The final returned value equals the expected fallback result for that input (e.g., for a normal player it's `points + 1`; for `points === MAX_SAFE_INTEGER` it's `MAX - 1`).
     - The final value is valid: differs from original, ≥ 0, safe integer.

  5. **Fallback is NOT applied when retry succeeds on the 100th attempt**: Mock `Math.random()` to fail validation on the first 99 retries, then produce a valid candidate on the 100th. Verify:
     - `Math.random()` is called **exactly 100 times**.
     - The final returned value equals the 100th-attempt valid candidate (not the fallback value).
     - This proves fallback was not used — the retry succeeded on the last allowed attempt.
 |
| **Prereqs** | P1-4 (Vitest must be configured first), P3-3 |
| **Acceptance** | All tests pass deterministically (no flaky random-dependent assertions); Part A stress invariants hold across 50 consecutive randomize calls; Part B boundary tests are fully mocked and stable; Part C uses mocked `Math.random()` call counts to prove retry runs exactly MAX_ATTEMPTS when all fail (no spy on internal fallback expression), and final output proves fallback vs retry-succeed paths; AC-3, AC-14 requirements covered |

---

## Phase 4: AN-1 Animation Prototype Validation (Gate)

### P4-1: AN-1 Isolated Prototype Component

| Field | Content |
|-------|---------|
| **Task ID** | P4-1 |
| **Objective** | Build and run an isolated prototype to determine the correct Framer Motion Hook combination for AN-1. **Gate**: all T-1 through T-7 must pass before proceeding to P6-AN-1 |
| **Files involved** | `src/prototypes/AnimatedPointsPrototype.tsx` (temporary — P4-1 creates the `src/prototypes/` directory; P4-2 deletes both the file and the empty directory after validation) |
| **Work** | First: create `src/prototypes/` directory if it does not exist (this is **temporary only** — prototypes are NOT part of the formal architecture directory structure in `02-architecture.md`). Then build a minimal component in `AnimatedPointsPrototype.tsx`: input field or buttons to change a `points` state variable; render the animated numeric display using a candidate Hook combination. Prototype must test `useSpring` behavior **before** it gets wired into `LeaderboardRow`. Suggested Hook combinations to try: (A) `useSpring(pointsProp)` directly, (B) `useMotionValue(pointsProp)` + `useSpring(mv)`, (C) `useSpring({ from: ..., to: ... })` pattern |
| **Prereqs** | P1-3 (Framer Motion import confirmed working) |
| **Acceptance** | Prototype component compiles and renders; developer runs manual test cases T-1 through T-7 below and records which Hook combination passes all 7 |

#### Prototype Test Cases (T-1 through T-7 — MUST ALL PASS)

| # | Scenario | Input | Expected Behavior |
|---|----------|-------|-------------------|
| T-1 | Initial mount with non-zero points | `points = 1000` (hard-coded initial) | Display shows `1000` directly. **No spring animation from 0 → 1000**. No visual "loading" effect |
| T-2 | Points increase | Change from `1000 → 1200` | Number animates upward from 1000 to 1200 with a smooth spring feel |
| T-3 | Points decrease | Change from `1200 → 900` | Display snaps instantly to `900`. **No downward animation, no spring, no fade** |
| T-4 | Points unchanged | Change from `900 → 900` | No animation. Display stays at 900 |
| T-5 | Rapid successive increases | 3+ quick clicks, each +100 | Final display shows the **latest** value, not a lagging intermediate. Spring animations may queue or interrupt — acceptable as long as final is correct |
| T-6 | Rapid increase then decrease | Click +100 quickly, then immediately click -300 | Final display must be the **decreased value**, shown **instantly** (no residual spring animation from the increase tries to complete) |
| T-7 | React Strict Mode | Enable Strict Mode in dev, run T-1 through T-6 | No extra initial animation. No duplicate animations. No console errors related to double-invocation |

**Critical:** Do NOT skip any test case. If any test fails, try a different Hook combination. Record which combination passed all 7 tests in the task notes. Only proceed to P6-AN-1 after all 7 pass.

### P4-2: Cleanup Prototype

| Field | Content |
|-------|---------|
| **Task ID** | P4-2 |
| **Objective** | Delete the prototype component after validation completes |
| **Files involved** | `src/prototypes/AnimatedPointsPrototype.tsx` (delete), `src/prototypes/` (empty — delete directory if empty) |
| **Work** | Remove prototype files. The validated Hook combination information is used in P6-AN-1 |
| **Prereqs** | P4-1 (all 7 tests passed) |
| **Acceptance** | `src/prototypes/` directory no longer exists (or is empty and gitignored); no prototype code remains in `src/` |

---

## Phase 5: Core UI Components

### P5-1: App.tsx State Shell

| Field | Content |
|-------|---------|
| **Task ID** | P5-1 |
| **Objective** | Build the App component with state management and data flow skeleton — no animations yet |
| **Files involved** | `src/App.tsx` |
| **Work** | - `useState<Player[]>(initialPlayers)` for raw state.<br>- Derive sorted order **each render**: `const sortedPlayers = sortByPoints(players)` (no need for useMemo — architecture says "computed each render").<br>- `handleRandomize`: `setPlayers(prev => randomizePoints(prev))`.<br>- `handleReset`: `setPlayers(initialPlayers)`.<br>- Import and render child components (LeaderboardHeader, Leaderboard, LeaderboardControls) but they may be stubs at this point.<br>- **Do NOT** store sortedPlayers in useState — sorting must be a derived value |
| **Prereqs** | P2-1, P2-3, P3-1, P3-3 |
| **Acceptance** | App compiles; calling handleRandomize correctly updates state (test with console.log or debugger); calling handleReset restores initialPlayers; sortedPlayers recomputes on every state change; no stored rank field anywhere in App |

### P5-2: LeaderboardHeader

| Field | Content |
|-------|---------|
| **Task ID** | P5-2 |
| **Objective** | Simple page title component |
| **Files involved** | `src/components/LeaderboardHeader.tsx` |
| **Work** | Render an `<h1>` or similar with the page title. No rank display, no player rows — strictly the header title per architecture Section 5.2 |
| **Prereqs** | P1-2 |
| **Acceptance** | Component renders a single title element; no props other than optional text override |

### P5-3: LeaderboardControls

| Field | Content |
|-------|---------|
| **Task ID** | P5-3 |
| **Objective** | Randomize and Reset button pair with wired click handlers |
| **Files involved** | `src/components/LeaderboardControls.tsx` |
| **Work** | Accept `onRandomize: () => void` and `onReset: () => void` as props. Render two `<button>` elements. Button labels are TBD-4 — use reasonable defaults ("Randomize" / "Reset"). No extra UI elements |
| **Prereqs** | P1-2 |
| **Acceptance** | Both buttons render; clicking triggers the correct callback prop; no state inside this component (stateless presentational) |

### P5-4: Leaderboard Row (Static, No Animations)

| Field | Content |
|-------|---------|
| **Task ID** | P5-4 |
| **Objective** | LeaderboardRow component rendering all row content without animations — plain HTML list item |
| **Files involved** | `src/components/LeaderboardRow.tsx` |
| **Work** | - Accept props: `player: Player`, `rank: number`.<br>- Render: rank number, avatar `<img src={player.avatar} alt={player.displayName}>`, displayName, points number.<br>- Apply CSS class based on rank: `className={rank <= 3 ? 'rank-top' : 'rank-normal'}`.<br>- **Do NOT** wrap in `motion.li` yet — use plain `<li>`.<br>- **Do NOT** import or use `useAnimatedPoints` yet.<br>- **Do NOT** set any React key — key belongs to parent (P5-5) |
| **Prereqs** | P2-1 |
| **Acceptance** | Row renders all 4 elements correctly; rank-based CSS class applied; no `motion.*` imports; no key prop on this component |

### P5-5: Leaderboard (Static, No Animations)

| Field | Content |
|-------|---------|
| **Task ID** | P5-5 |
| **Objective** | Leaderboard component that renders rows with correct key ownership |
| **Files involved** | `src/components/Leaderboard.tsx` |
| **Work** | - Accept `rows: Player[]` prop (sorted).<br>- Render `<ul>` → `.map((player, i) => <LeaderboardRow key={player.id} player={player} rank={i + 1} />)`.<br>- **Key is here**, at the map site — not inside LeaderboardRow.<br>- **Do NOT** use `motion.ul` or variants yet — plain `<ul>`.<br>- Pass `rank = i + 1` — rank is derived, never from Player |
| **Prereqs** | P5-4 |
| **Acceptance** | All 10 rows render; React DevTools shows keys are `player.id` strings; inspect source — `key={player.id}` appears on LeaderboardRow in Leaderboard's `.map()`, not inside LeaderboardRow itself |

### P5-6: Static App Integration (No Animations Yet)

| Field | Content |
|-------|---------|
| **Task ID** | P5-6 |
| **Objective** | Wire all static components together in App.tsx and verify static display works |
| **Files involved** | `src/App.tsx` (update imports, render tree) |
| **Work** | Import LeaderboardHeader, Leaderboard, LeaderboardControls. Compose: `<LeaderboardHeader />`, `<Leaderboard rows={sortedPlayers} />`, `<LeaderboardControls onRandomize={handleRandomize} onReset={handleReset} />` |
| **Prereqs** | P5-1, P5-2, P5-3, P5-5 |
| **Acceptance** | Browser shows: page title, 10 rows in correct descending order (high → low), all avatars visible, rank numbers 1–10, Randomize and Reset buttons visible. Clicking Randomize updates all values and reorders. Clicking Reset restores initial. No console errors. FR-1.1, FR-1.2, FR-1.3, FR-1.5, FR-2.1, FR-2.2, FR-2.3 all satisfied at static level |

---

## Phase 6: Animation Implementation

**Phase 4 Prototype must be fully complete (all 7 tests pass) before starting P6-AN-1.**

### P6-1: AN-2 — Row Position Layout Animation

| Field | Content |
|-------|---------|
| **Task ID** | P6-1 |
| **Objective** | Add Framer Motion `layout` prop to LeaderboardRow for position transition |
| **Files involved** | `src/components/LeaderboardRow.tsx`, `src/components/Leaderboard.tsx` |
| **Work** | - LeaderboardRow: replace `<li>` with `<motion.li layout>`.<br>- Leaderboard: wrap `<ul>` with `<motion.ul>` (no variants yet — just motion wrapper to enable layout children).<br>- Stable `key={player.id}` from P5-5 is the critical enabler — do NOT change the key |
| **Prereqs** | P5-6 |
| **Acceptance** | Click Randomize → rows **slide smoothly** to new positions rather than instantly jumping. Watch a specific player (e.g., "Alice") — as her rank changes, her row visibly moves to the new position while displaying her own data. AC-6 satisfied |

### P6-2: AN-3 — Sequential Initial Entry

| Field | Content |
|-------|---------|
| **Task ID** | P6-2 |
| **Objective** | Add stagger entry animation — Leaderboard motion.ul variants + row motion.li variants |
| **Files involved** | `src/components/Leaderboard.tsx`, `src/components/LeaderboardRow.tsx` |
| **Work** | - Leaderboard (motion.ul): `initial="hidden"`, `animate="visible"`, `variants={containerVariants}` where `containerVariants = { hidden: {}, visible: { staggerChildren: 0.08 } }`.<br>- LeaderboardRow (motion.li): `variants={rowVariants}` where `rowVariants = { hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0 } }`.<br>- **Do NOT** add any `key` above Leaderboard that Randomize/Reset would change — this would force remount and break AN-3. Leaderboard container must mount once and stay mounted |
| **Prereqs** | P6-1 |
| **Acceptance** | Hard refresh page → all 10 rows animate in **one after another** with ~80ms gap (staggerChildren: 0.08). Click Randomize → rows move to new positions (AN-2 layout) but do **NOT** re-play the entry animation. Open DevTools Console — no errors. AC-13 satisfied |

### P6-AN-1: AN-1 Conditional Points Animation (Prototype-Validated)

| Field | Content |
|-------|---------|
| **Task ID** | P6-AN-1 |
| **Objective** | Implement `useAnimatedPoints` Hook with the Hook combination validated in P4-1 |
| **Files involved** | `src/hooks/useAnimatedPoints.ts`, `src/components/LeaderboardRow.tsx` |
| **Work** | - Hook accepts `points: number`. Returns a value (MotionValue or plain number) that LeaderboardRow uses for the points display.<br>- Use the exact Hook combination that passed all T-1..T-7 tests in P4-1.<br>- **All Motion Value writes (`.set()`, `.jump()`, `.start()`) must happen inside `useEffect`, never during render**.<br>- LeaderboardRow imports and calls `useAnimatedPoints(player.points)`.<br>- The Hook internally handles: mount behavior (no 0→N animation), increase → spring, decrease → instant, unchanged → no-op. LeaderboardRow just renders the returned value |
| **Prereqs** | P4-1 (all 7 prototype tests passed — GATE), P4-2 (prototype cleanup complete), P6-1 |
| **Acceptance** | Every P4-1 test case T-1 through T-7 is satisfied in the production app. Specifically: (1) page load shows initial points directly, no 0→N animation, (2) Randomize where points increase → smooth upward spring animation, (3) Randomize where points decrease → instant snap, no downward animation, (4) Strict Mode enabled → no extra animations, no console errors. AC-5 satisfied |

---

## Phase 7: Responsive Styles

### P7-1: Global CSS Foundation

| Field | Content |
|-------|---------|
| **Task ID** | P7-1 |
| **Objective** | Create global CSS with dark tech-style theme, CSS variables, base reset |
| **Files involved** | `src/styles/global.css`, `src/main.tsx` (import global.css) |
| **Work** | - CSS reset / normalize base.<br>- Dark background, high-contrast text.<br>- CSS variables for: `--color-bg`, `--color-surface`, `--color-text`, `--color-accent-gold`, `--color-accent-silver`, `--color-accent-bronze` (exact hex values are TBD-1 — use reasonable dark-theme defaults).<br>- **Do NOT** create `--breakpoint-mobile` — cannot use CSS variables in `@media` queries |
| **Prereqs** | P5-6 (static app integration must exist before styling can be meaningfully applied) |
| **Acceptance** | `global.css` imported in main.tsx; page displays with dark background and readable text; no `--breakpoint-*` CSS variables |

### P7-2: Component Styles (Mobile-First Base)

| Field | Content |
|-------|---------|
| **Task ID** | P7-2 |
| **Objective** | Style all components with **mobile-first base CSS** — base rules target mobile (< 768px), Top 3 visual direction confirmed |
| **Files involved** | `src/styles/global.css` (append component-specific rules) |
| **Work** | - All base (unqualified) selectors target mobile viewport first.<br>- LeaderboardHeader: styled page title, compact font size for mobile.<br>- Leaderboard: list reset, no bullets, tight vertical spacing for mobile.<br>- LeaderboardRow: flex layout (rank | avatar | name | points), compact mobile padding, small avatar (32px), tight row height (~48px). Top 3 row (`.rank-top`): accent color (gold/silver/bronze), compact mobile badge — exact visual polish is TBD-3 but direction is confirmed (rank badge + accent color). Rows 4–10 (`.rank-normal`): standard mobile styling.<br>- LeaderboardControls: button pair, stacked or full-width for mobile, hover/active states. Randomize vs Reset button visual distinction.<br>- **No `@media` overrides in this task** — mobile base is enough. Desktop expansion comes in P7-3 |
| **Prereqs** | P7-1, P5-6 |
| **Acceptance** | Mobile viewport (< 768px, e.g., 375px): page looks polished, Top 3 visually distinct from rows 4–10, all text readable, no broken layout, no horizontal scroll. Desktop viewport may look slightly cramped — that's expected until P7-3 adds desktop overrides |

### P7-3: Desktop Expansion Styles (Mobile-First Strategy)

| Field | Content |
|-------|---------|
| **Task ID** | P7-3 |
| **Objective** | Add desktop-only CSS overrides via `@media (min-width: 768px)` — complements mobile base from P7-2 |
| **Files involved** | `src/styles/global.css` (append desktop media query block) |
| **Work** | - Breakpoint: `768px` desktop expansion via `@media (min-width: 768px)` (**not** `max-width` — mobile-first strategy means base = mobile, overrides = desktop).<br>- Desktop expansions: larger avatar (48px vs 32px), more generous row height (~64px vs ~48px), increased padding, larger fonts, more spacious Top 3 visual, side-by-side control buttons instead of stacked |
| **Prereqs** | P7-2 |
| **Acceptance** | Browser DevTools at desktop width (≥ 768px, e.g., 1024px): expanded spacing looks polished. At mobile width (< 768px): P7-2 mobile base still renders correctly (no regression). Both AC-8 and AC-9 satisfied |

---

## Phase 8: Integration & Verification

### P8-1: Full Feature Acceptance Test

| Field | Content |
|-------|---------|
| **Task ID** | P8-1 |
| **Objective** | Execute the complete acceptance criteria checklist from `docs/01-requirements.md` Section 7 |
| **Files involved** | None — manual testing. Record results in task notes |
| **Work** | Verify **all acceptance criteria across both source documents**. AC-1 through AC-14 come from `docs/01-requirements.md` Section 7 (Criterion + How to Verify). AC-15 and AC-16 come from `docs/02-architecture.md` Section 7 (sort algorithm) + Section 13.2 (coverage) + Section 9.2 (AN-2 key placement). Do not mix source attribution.<br><br>**AC-1 through AC-14** (per Requirements Section 7, runtime verification):<br>AC-1 (correct sort order), AC-2 (Top 3 distinct), AC-3 (Randomize changes all values), AC-4 (rank derived from points), AC-5 (AN-1 conditional animation), AC-6 (AN-2 position tracking with `key={player.id}` + `motion.li layout`), AC-7 (Reset restores initial values), AC-8/9 (responsive breakpoint 768px), AC-10 (no persistence), AC-11 (no console errors), AC-12 (all 10 Players have avatar field), AC-13 (AN-3 sequential entry stagger), AC-14 (randomize never produces value < 0 — retry + fallback).<br><br>**AC-15 — Tie stability (per Architecture Section 7 sortByPoints pseudo-code + Section 13.2 coverage)**:<br>Architecture Section 7 defines: descending by `points`, stable tiebreaker by `Player.id` string lexicographic comparison (`if a.id < b.id → -1`). Section 14 Architecture Constraints (Cannot Change) confirms the same rule in its constraint table (Sort algorithm row), which in turn references Section 7 as source. Section 13.2 AC-15 coverage: "sortByPoints is a pure function → testable independently".<br>How to verify: Construct a test array with 3+ Players all having the same points value but IDs deliberately in non-lexicographic order (e.g., `['charlie', 'alice', 'bob']` all with `points = 50`). Call `sortByPoints` on this array **at least 5 times**. Verify every call returns tied players sorted by `player.id` ascending (e.g., `['alice', 'bob', 'charlie']`). Also verify the **input array was not mutated** — `sortByPoints` must be pure.<br><br>**AC-16 — Stable React keys (per Architecture Section 5.2 Leaderboard ownership + Section 9.2 AN-2 + Section 13.2 coverage)**:<br>Architecture Section 5.2: "Leaderboard owns the React key: `rows.map((player, i) => <LeaderboardRow key={player.id} ... />)`. Key is placed at the map site, not inside LeaderboardRow". Section 9.2: "Why Player.id as key? React must recognize the same DOM element between renders". Section 13.2 AC-16: "`key={player.id}` placed on LeaderboardRow by Leaderboard's `.map()`".<br>How to verify: Source code inspection — confirm `Leaderboard.tsx`'s `.map()` uses `key={player.id}` and `LeaderboardRow.tsx` never receives or renders a `key` prop. React DevTools — inspect rendered list's key values, confirm they match `player.id` strings, not array indices |
| **Prereqs** | P6-AN-1, P6-2, P7-3 |
| **Acceptance** | All AC-1 through AC-14 from Requirements Section 7 pass. AC-15 from Architecture Section 7 + 13.2 passes: tied-input sort returns Player.id ascending order across 5+ calls; input array is not mutated. AC-16 from Architecture Section 5.2 + 9.2 + 13.2 passes: `key={player.id}` placed at Leaderboard `.map()` site; React DevTools confirms keys match `player.id`. No console errors. No regressions |

### P8-2: Production Build Verification

| Field | Content |
|-------|---------|
| **Task ID** | P8-2 |
| **Objective** | Run production build and verify it succeeds with no warnings |
| **Files involved** | None — runs `npm run build` |
| **Work** | Execute `npm run build`. Check output for TS errors, Vite warnings, Framer Motion warnings |
| **Prereqs** | P8-1 |
| **Acceptance** | `npm run build` exits with code 0; Vite outputs no warnings; no TS errors; `dist/` directory generated with expected assets; `npm run preview` serves the build correctly |

### P8-3: No Persistence Verification

| Field | Content |
|-------|---------|
| **Task ID** | P8-3 |
| **Objective** | Confirm no data persists across page refresh |
| **Files involved** | None — manual test |
| **Work** | Click Randomize several times to change values significantly. Hard refresh the page. Compare post-refresh state to the initial values from `initialPlayers.ts` |
| **Prereqs** | P8-1 |
| **Acceptance** | After refresh: all values exactly match `initialPlayers.ts`; no localStorage/sessionStorage data stored (DevTools → Application tab → Storage shows nothing) |

---

## Task Dependency Graph

```
P1-1 ──▶ P1-2 ──▶ P2-1 ──┬──▶ P3-1 ──▶ P3-2 (requires P1-4)
 │        │                │
 │        └──▶ P2-2 ──▶ P2-3 ──┴──▶ P3-3 ──▶ P3-4 (requires P1-4)
 │
 ├──▶ P1-3
 │
 └──▶ P1-4 (Vitest config — P3-2 and P3-4 depend on this)

P3-1, P3-3, P2-3 ──▶ P5-1
                      │
P2-1 ──▶ P5-4 ──▶ P5-5 ──▶ P5-6
P1-2 ──▶ P5-2
P1-2 ──▶ P5-3

P1-3 ──▶ P4-1 (Prototype Gate: ALL 7 tests must pass)
          │
          └──▶ P4-2 (Cleanup — P6-AN-1 waits for this too)

P5-6 ──▶ P6-1 (AN-2) ──▶ P6-2 (AN-3)
P4-1 + P4-2 ──▶ P6-AN-1 (AN-1, after prototype validation AND cleanup)
              ▲
              └ P6-1 (also required)

P5-6 ──▶ P7-1 ──▶ P7-2 ──▶ P7-3  (P7-1 prereqs updated: P5-6, not P1-2)

P6-AN-1 + P6-2 + P7-3 ──▶ P8-1 ──▶ P8-2
                               │
P8-1 ──▶ P8-3 ────────────────┘
```

---

## Implementation Notes

1. **Phase 4 Gate is mandatory.** Do not attempt AN-1 implementation before all T-1 through T-7 pass in the isolated prototype. If you find that no single Hook combination works for all 7 cases, stop and report — the architecture may need adjustment before proceeding.

2. **Safe integer invariant.** Every implementation of `randomizePoints` (P3-3) and every test of it (P3-4) must respect the `Number.MAX_SAFE_INTEGER` upper bound and the `Number.isSafeInteger(candidate)` check. This is not an optional defensive measure — it is a confirmed architecture constraint.

3. **No stored rank field.** At every point in development, verify that `rank` never appears in the `Player` interface or in any `useState`. Rank is always `index + 1` of the sorted array.

4. **Key ownership.** `key={player.id}` belongs **only** in `Leaderboard.tsx`'s `.map()` call. It never appears inside `LeaderboardRow.tsx`. This is a hard architecture rule.

5. **Do not over-engineer.** No external state libraries. No animation libraries beyond Framer Motion. No CSS-in-JS. **Vitest is the project's sole test framework** — no Jest, no Playwright, no Cypress, no additional testing libraries. Keep it simple.

6. **TBD items are not blockers.** TBD-1 (exact colors), TBD-2 (AN-1 spring tuning), TBD-3 (Top 3 badge CSS), TBD-4 (button labels), TBD-5 (avatar designs) — all can use reasonable defaults initially and be refined later without touching architecture. These exactly match the TBD table in `02-architecture.md` Section 14.
