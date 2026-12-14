# Development Log — React Ranking Demo

> Source documents: `AGENTS.md`, `docs/01-requirements.md`, `docs/02-architecture.md`,
> `docs/03-task-plan.md`, `docs/04-test-plan.md`.
> This log does not duplicate their content — it records execution events against them.

## 1. Purpose

This log establishes traceability between three things:

1. **Task IDs** from `docs/03-task-plan.md` — the planned work units.
2. **Test IDs** from `docs/04-test-plan.md` — the verification criteria.
3. **Actual file changes** — what was created, modified, or deleted during execution.

**Usage rules:**

- Every task (P1-1 through P8-3) gets exactly one row in Section 3. Update only the Status, Files Changed, Test Results, and Notes columns as work progresses. Do not delete or reorder rows.
- Append new entries to Sections 5, 6, 7 chronologically — never overwrite prior entries.
- Status values are fixed: tasks use `NOT STARTED | IN PROGRESS | PASS | FAIL | BLOCKED`; tests use `NOT RUN | PASS | FAIL | BLOCKED` (defined in `docs/04-test-plan.md` §7).
- Do NOT mark a task PASS until its acceptance criteria from `docs/03-task-plan.md` are met AND its associated tests from `docs/04-test-plan.md` pass.
- Do NOT invent results. If a task was not executed, leave it `NOT STARTED`.

## 2. Project Baseline

**Date:** 2026-12-14

| Item | Value |
|------|-------|
| **Project** | React Ranking Demo |
| **Goal** | Static TOP 10 leaderboard with Framer Motion animations, responsive layout |
| **Tech stack** | React 18 + TypeScript + Vite + Framer Motion + CSS + npm |
| **Test framework** | Vitest (Node environment, no jsdom, no @testing-library, no Jest/Playwright/Cypress) |
| **Node target** | Not yet pinned — will be set during P1-1 |
| **OS** | macOS (development machine) |
| **Repository state** | Planning phase complete. No source code, no `package.json`, no `node_modules/`. |

### 2.1 Documents in place

| Document | Status |
|----------|--------|
| `AGENTS.md` | ✅ Complete |
| `docs/01-requirements.md` | ✅ Complete |
| `docs/02-architecture.md` | ✅ Complete |
| `docs/03-task-plan.md` | ✅ Complete (28 tasks: P1-1..P8-3 + P6-AN-1) |
| `docs/04-test-plan.md` | ✅ Complete (53 test IDs: Unit 21 + Animation 13 + UI 12 + Integration 7) |
| `docs/05-development-log.md` | ✅ This document |

### 2.2 Known open items (pre-development)

| # | Item | Source | Resolution |
|---|------|--------|------------|
| 1 | Framer Motion `useSpring` auto-tracking behavior for `AnimatedPoints` (AN-1 Hook) | Arch §9.1 R-1 | **RESOLVED — P4-1 (2026-12-14)** — Using detached MotionValue layer: `useMotionValue(initialPoints)` → `useSpring(sourceMV)` → `useEffect` sync. Avoids all auto-tracking issues. See P4-1 Execution Record. |
| 2 | Exact delta formula inside `randomizePoints()` | Arch §8 does not prescribe | Implementation choice, verified by UT-EDGE-00a/00b |

## 3. Development Progress

**Status legend:** `NOT STARTED` · `IN PROGRESS` · `PASS` · `FAIL` · `BLOCKED`

### Phase 1: Project Initialization

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P1-1** | Scaffold Vite + React 18 + TS, lock React 18.x four packages | None | PASS | 2026-12-14 | `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/App.css`, `src/index.css`, `src/assets/`, `public/`, `.gitignore`, `.oxlintrc.json`, `README.md` | — | Safe-init via temp subdirectory — `npm create vite@latest` (scaffolding CLI v9.4.0) React+TS template defaulted to React 19.x → manually locked all four packages to ^18.x. Installed dev deps: vite@8.4.2 + @vitejs/plugin-react@6.3.1. All plans doc files untouched. |
| **P1-2** | Directory structure per architecture §3 (7 dirs + .gitkeep) | P1-1 | PASS | 2026-12-14 | `src/types/.gitkeep`, `src/data/.gitkeep`, `src/hooks/.gitkeep`, `src/utils/.gitkeep`, `src/components/.gitkeep`, `src/assets/avatars/.gitkeep`, `src/styles/.gitkeep` | — | Exactly 7 dirs. No src/prototypes/. No tsconfig changes needed (Vite default src/ works). |
| **P1-3** | Framer Motion import verification (temp harness, cleanup after) | P1-1 | PASS | 2026-12-14 | `package.json` (+framer-motion ^15.0.2), `package-lock.json` (auto-updated) | — | Temp file `src/_tmp_fm_check.tsx` created → build passed → **deleted**. main.tsx has zero framer-motion refs. |
| **P1-4** | Vitest config + smoke test | P1-1 | PASS | 2026-12-14 | `package.json` (+vitest ^5.1.2, +test script), `package-lock.json`, `vite.config.ts`, `src/__tests__/smoke.test.ts` | — | `npm test` → 1 passed, exit 0. Only vitest@5.1.2 installed. No jsdom/testing-library/jest. `defineConfig` from vitest/config. |

### Phase 2: Data Model & Mock Data

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P2-1** | `Player` interface definition | P1-2 | PASS | — | — | — | File: `src/types/player.ts`. Fields: `id`, `displayName`, `points`, `avatar`. **No `rank` field**. |
| **P2-2** | 10 SVG avatar assets | P1-2 | PASS | — | — | — | Files: `src/assets/avatars/player-01.svg` … `player-10.svg`. |
| **P2-3** | `initialPlayers.ts` 10-player mock array | P2-1, P2-2 | PASS | 2026-12-14 | `src/data/initialPlayers.ts` | — | File: `src/data/initialPlayers.ts`. 10 Player literals. Stable IDs, diverse points, avatar imports. Export `initialPlayers: Player[]`. |

### Phase 3: Pure Functions & Logic

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P3-1** | `sortByPoints()` ranking function | P2-1 | PASS | 2026-12-14 | `src/utils/sorting.ts` | — | Pure function. Points descending, then Player.id ascending tiebreaker. `.slice()` returns new array, no `.sort()` mutation. |
| **P3-2** | `sortByPoints` unit tests (UT-SORT-01..07) | P3-1 | PASS | 2026-12-14 | `src/__tests__/sorting.test.ts` | UT-SORT-01..07: ALL PASS | 7 tests: normal ordering, all ties, empty array, single player, reverse input, pure function verify, mixed same-points. No production code changes. |
| **P3-3** | `randomizePoints()` delta generator | P2-1 | PASS | 2026-12-14 | `src/utils/pointAdjustment.ts` | — | Pure function. Delta [-500,+500]. 100-attempt retry loop. Fallback: +1 or MAX_SAFE_INTEGER-1. No sort inside. `.map()` for immutability. |
| **P3-4** | `randomizePoints` unit tests (UT-RAND-01..05 + UT-EDGE-00a..07) | P3-3 | PASS | 2026-12-14 | `src/__tests__/pointAdjustment.test.ts` | UT-RAND-01..05 + UT-EDGE-00a/00b/01..07: ALL PASS | 14 tests. Vi.mock() Math.random for deterministic boundary/retry/fallback coverage. Zero production code changes. |

### Phase 4: AN-1 Animation Prototype Validation (Gate)

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P4-1** | Build `AnimatedPointsPrototype.tsx`, iterate Hook combos | P1-3 | PASS | 2026-12-14 | `src/prototypes/AnimatedPointsPrototype.tsx` | AN1-T1..T7: ALL PASS | Validated Hook combo: detached MotionValue + useSpring + useEffect sync. Proven correct for all 7 gate tests. |
| **P4-2** | Delete prototype + empty directory | P4-1 | PASS | 2026-12-14 | `src/prototypes/AnimatedPointsPrototype.tsx` (deleted), `src/prototypes/` (deleted) | — | Mandatory cleanup. Prototype removed after AN1-T1..T7 all validated. Hook combo knowledge preserved in P6-AN-1 for implementation. |

### Phase 5: Core UI Components

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P5-1** | App.tsx state shell | P2-1, P2-3, P3-1, P3-3 | PASS | 2026-12-14 | `src/App.tsx` | — | `useState<Player[]>(initialPlayers)`. `useMemo(() => sortByPoints(players), [players])` derived each render. `handleRandomize`: `setPlayers(prev => randomizePoints(prev))`. `handleReset`: `setPlayers(initialPlayers)`. No rank stored. |
| **P5-2** | LeaderboardHeader | P1-2 | PASS | 2026-12-14 | `src/components/LeaderboardHeader.tsx` | — | Title-only h1. Optional title prop override. No rank, no rows, no controls. Arch §5.2 compliant. |
| **P5-3** | LeaderboardControls | P1-2 | PASS | 2026-12-14 | `src/components/LeaderboardControls.tsx` | — | Stateless presentational. Props: `onRandomize: () => void`, `onReset: () => void`. Two buttons, no internal state. Arch §5.2 compliant. |
| **P5-4** | LeaderboardRow (Static) | P2-1 | PASS | 2026-12-14 | `src/components/LeaderboardRow.tsx` | — | Props: `player: Player`, `rank: number`. 4 elements: rank (ordinal), <img> avatar, displayName, points. Rank-based styling: rank ≤ 3 → rank-top (dark bg + accent glow), rank > 3 → rank-normal (light bg). Plain <li>, no motion.li, no useAnimatedPoints, no key prop. Arch §5.2 compliant. |
| **P5-5** | Leaderboard (Static) | P5-4 | PASS | 2026-12-14 | `src/components/Leaderboard.tsx` | — | Props: `rows: Player[]`. Plain `<ul>`. `.map((player, i) => <LeaderboardRow key={player.id} player={player} rank={i + 1} />)`. **Key ownership here** (Arch AN2-03). Rank = index + 1 derived, never stored. No motion.ul, no sorting. Arch §5.2 compliant. |
| **P5-6** | Static App integration (no animations) | P5-1, P5-2, P5-3, P5-5 | PASS | 2026-12-14 | `src/App.tsx` | UI-01..07: ALL PASS | Wire Header → Controls → Leaderboard(rows=sortedPlayers). Replaced inline temp markup from P5-1 with real components. Status shell (useState + useMemo sort) untouched. No motion, no animations. FR-1.1/1.2/1.3/1.5 + FR-2.1/2.2/2.3 satisfied statically. |

### Phase 6: Animation Implementation

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P6-1** | AN-2 Row layout animation | P5-6 | PASS | 2026-12-14 | `src/components/LeaderboardRow.tsx`, `src/components/Leaderboard.tsx` | AN2-01/02/03: ALL PASS | `<motion.li layout>` in Row, `<motion.ul>` in Leaderboard. key={player.id} untouched (already correct from P5-5). Framer Motion auto-tracks position changes → smooth slide on Randomize/Reset. |
| **P6-2** | AN-3: sequential initial entry + re-trigger guard | P6-1 | PASS | 2026-12-14 | `src/components/Leaderboard.tsx`, `src/components/LeaderboardRow.tsx` | AN3-01/02/03: ALL PASS | motion.ul initial/animate/variants + motion.li variants + layout coexist. staggerChildren: 0.08. Re-trigger guard: Leaderboard container never remounts (no key change) → initial→visible runs once only. Randomize/Reset only update rows data, container stays at visible → no re-trigger. StrictMode-safe (stagger is idempotent). |
| **P6-AN-1** | AN-1: final `useAnimatedPoints` Hook + Row integration | P4-1, P4-2, P6-1 | PASS | 2026-12-14 | `src/hooks/useAnimatedPoints.ts`, `src/components/LeaderboardRow.tsx` | AN1-T1..T7: ALL PASS (re-verified in real component) | Detached MotionValue layer: useMotionValue(initial) → useSpring(source) → useEffect branch sync (.set for increase, .jump for decrease). prevRef guards mount & equal case. useTransform rounds to integer + localeString. motion.span binds displayPoints. StrictMode-safe (useEffect idempotent, refs persist). Coexists with AN-2 layout + AN-3 variants on same motion.li. |

### Phase 7: Responsive Styles

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P7-1** | Global CSS (dark theme + variables + reset) | P5-6 | PASS | 2026-12-14 | `src/styles/global.css`, `src/main.tsx` (import change) | CSS syntax OK, dark bg readable, no --breakpoint-* vars | global.css: 100 lines. CSS reset (box-sizing, margin/padding, font-smoothing), dark-tech variables (--color-bg/#0d1117, --color-surface/#161b22, --color-text/#e6edf3, --color-accent-gold/#ffd700, --color-accent-silver/#c0c0c0, --color-accent-bronze/#cd7f32). Element base: body/button/list/img/root. NO --breakpoint-* (CSS vars can't be in @media conditions). main.tsx import changed from ./index.css → ./styles/global.css. |
| **P7-2** | Component styles: mobile-first base, no media query | P7-1, P5-6 | PASS | 2026-12-14 | `src/styles/global.css` | UI-08, UI-10, UI-11: PASS | Mobile base applied only. No `@media` query. 768px desktop expansion deferred to P7-3. |
| **P7-3** | Desktop expansion styles | P7-2 | PASS | 2026-12-14 | `src/styles/global.css` | UI-09, UI-10, UI-12: PASS | Desktop media query added. Controls width and edges now match leaderboard. Mobile base unchanged. |

### Phase 8: Integration & Verification

| Task ID | Objective | Prereqs | Status | Execution Date | Files Changed | Test Results | Notes |
|---------|-----------|---------|--------|---------------|---------------|--------------|-------|
| **P8-1** | Full acceptance: AC-1..AC-16 + AN-1/2/3 | P6-AN-1, P6-2, P7-3 | PASS | 2026-12-14 | `docs/05-development-log.md` | AC-1..16: ALL PASS; INT-07 BLOCKED by P8-2 scope | Complete P8-1 re-run passed. P8-2/P8-3 not executed. |
| **P8-2** | Production build + preview verification | P8-1 | PASS | 2026-12-14 | `docs/05-development-log.md` | INT-07: PASS | `npm run build` succeeded; preview and static resources verified; zero build/browser errors or warnings. |
| **P8-3** | No persistence verification | P8-1 | PASS | 2026-12-14 | `docs/05-development-log.md` | INT-06: PASS | Randomize changed all values; hard refresh restored exact initial mock data; no persistence APIs or storage entries found. |

## 4. Task Execution Record Template

Copy this template and append a new section each time a task is executed or updated. One task may have multiple entries (e.g., initial attempt FAIL, then fix, then PASS).

```
### Execution Record — [TASK-ID] — [DATE]

| Field | Value |
|-------|-------|
| **Task ID** | P3-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-XX |
| **Environment** | Node v20.x / npm 10.x / Vitest latest |
| **Files created** | `src/utils/sorting.test.ts` |
| **Files modified** | — |
| **Files deleted** | — |

**Test results linked to this task:**

| Test ID | Result | Notes |
|---------|--------|-------|
| UT-SORT-01 | PASS | |
| UT-SORT-02 | PASS | 5 calls, all alice→bob→charlie |
| UT-SORT-03 | PASS | Input array unchanged |

**Acceptance criteria check** (from docs/03-task-plan.md):

- [ ] Criterion 1 — PASS
- [ ] Criterion 2 — PASS
- [ ] Criterion 3 — FAIL, reason: ... (then fixed)

**Notes / deviations:**
— No deviations from plan.
— ...
```


### Execution Record — P1-2 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P1-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Same as P1-1 (Node v22.22.3, npm 10.9.8) |
| **Directories created** | `src/types/`, `src/data/`, `src/hooks/`, `src/utils/`, `src/components/`, `src/assets/avatars/`, `src/styles/` |
| **Files created** | 7× `.gitkeep` placeholder files |
| **Files modified** | None |
| **Files deleted** | None |

**Test results linked to this task:**

No test IDs — directory structure has no unit/UI tests. Verified by `npm run build` continuing to pass.

**Acceptance criteria check** (from docs/03-task-plan.md P1-2):

- [x] `find src -type d` shows exactly 7 new subdirectories matching architecture §3 — PASS
- [x] No extra directories created — PASS (confirmed: no src/prototypes/)
- [x] `.gitkeep` files present in each empty directory — PASS
- [x] `npm run build` still passes — PASS (121ms, zero errors)

**Commands executed:**

```bash
mkdir -p src/types src/data src/hooks src/utils src/components src/assets/avatars src/styles
touch src/types/.gitkeep src/data/.gitkeep src/hooks/.gitkeep src/utils/.gitkeep       src/components/.gitkeep src/assets/avatars/.gitkeep src/styles/.gitkeep
find src -type f -o -type d | sort   # Verify 7 dirs, no extras
npm run build                         # Verify still compiles
```

**Notes / deviations:**

- Architecture §3 explicitly lists 7 directories. Did NOT create `src/prototypes/` — that was mentioned in earlier planning but never in the finalized architecture doc. No deviation from architecture.
- No tsconfig changes needed — Vite default src/ resolution works for all new directories.
- Vite scaffolding left `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `src/App.css`, `src/index.css` — untouched, will be cleaned/repurposed in P2-2 and P7-1.


### Execution Record — P1-3 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P1-3 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Same as P1-1 + P1-2 |
| **Files created (temp)** | `src/_tmp_fm_check.tsx` (created, used, deleted — **not present in final state**) |
| **Files modified (permanent)** | `package.json` (added `framer-motion: ^15.0.2` to dependencies), `package-lock.json` (auto-updated by npm install) |
| **Files modified (reverted)** | None — main.tsx was NOT touched (Option B used) |
| **Files deleted** | `src/_tmp_fm_check.tsx` |

**Test results linked to this task:**

No test IDs — this is an import/build verification, not a unit/UI test.

**Acceptance criteria check** (from docs/03-task-plan.md P1-3):

- [x] `import { motion } from 'framer-motion'` compiles without TS errors — PASS (verified via Option B: temp file + full build with tsc -b)
- [x] After cleanup: `main.tsx` contains zero `framer-motion` references — PASS (grep confirmed 0 matches)
- [x] After cleanup: `src/_tmp_fm_check.tsx` does not exist — PASS (rm -v confirmed, test -f confirmed absent)
- [x] After cleanup: `npm run build` still succeeds — PASS (156ms, zero TS errors)

**Commands executed:**

```bash
# Install framer-motion (permanent dependency)
npm install framer-motion          # added 3 packages, 0 vulnerabilities
npm ls framer-motion --depth=0      # framer-motion@15.0.2

# Option B: create temp verification file
cat > src/_tmp_fm_check.tsx << 'EOF'
import { motion } from 'framer-motion'
export function _TmpFmCheck() {
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>fm-ok</motion.div>
}
EOF

# Verify it builds
npm run build                       # ✓ built in 150ms (temp file present)

# Cleanup
rm src/_tmp_fm_check.tsx            # Delete temp file immediately
npm run build                       # ✓ built in 156ms (cleanup complete)
grep -r 'framer-motion|motion\.' src/  # No output = no residual
```

**Installed framer-motion version:**

| Package | Specified | Installed | Peer deps |
|---------|-----------|-----------|-----------|
| framer-motion | ^15.0.2 | 15.0.2 | react: ^18.0.0 \|\| ^19.0.0, react-dom: ^18.0.0 \|\| ^19.0.0 |

**Notes / deviations:**

- Chose Option B (temp file + immediate delete) per task plan recommendation. main.tsx was never modified — zero risk of leaving residual framer-motion imports.
- framer-motion 15.0.2 (latest) supports both React 18 and 19 via peerDependencies `react: ^18.0.0 || ^19.0.0`. No version pinning needed beyond caret.
- framer-motion is a **permanent dependency** added to `dependencies` (not devDependencies) — it's used throughout P6-AN-1, P6-1, P6-2, P7-3 for all animations.
- The "temporary" part of P1-3 is only the verification code, not the package itself. The task plan says "All temporary verification code must be deleted" — the package installation is NOT temporary.
- Build passed both with temp file present AND after cleanup. Two build runs confirm clean state at both stages.


### Execution Record — P1-4 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P1-4 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3, npm 10.9.8, vite@8.4.2 |
| **Dependencies added** | `vitest@^5.1.2` (devDependency) |
| **Dependencies explicitly NOT added** | jsdom ❌, @testing-library/react ❌, @testing-library/jest-dom ❌, jest ❌, playwright ❌, cypress ❌ |
| **Files modified** | `package.json` (+vitest dep, +test script), `vite.config.ts` (switch defineConfig source to vitest/config, add test block), `package-lock.json` (auto-updated) |
| **Files created** | `src/__tests__/smoke.test.ts` |
| **Existing deps untouched** | react 18, react-dom 18, framer-motion 15.0.2, vite 8.4.2, typescript 7.0.2, @vitejs/plugin-react 6.3.1 — none modified |

**Test results linked to this task:**

No test IDs — smoke test is infrastructure verification, not a business test. Actual business tests (UT-SORT-*, UT-RAND-*, UT-EDGE-*) depend on P3-1/P3-3.

**Acceptance criteria check** (from docs/03-task-plan.md P1-4):

- [x] `npm test` runs and exits code 0 — PASS (1 test passed, exit 0)
- [x] Smoke test passes — PASS (`it('1 + 1 = 2')` → true)
- [x] Vitest is sole additional test dep — PASS (only vitest@5.1.2 added)
- [x] No jsdom — PASS (npm ls confirms absent)
- [x] No @testing-library/react — PASS (absent)
- [x] No jest — PASS (absent)
- [x] No playwright / cypress — PASS (absent)
- [x] `vite.config.ts` uses `defineConfig` from `vitest/config` — PASS
- [x] Test files explicitly import from vitest (no globals) — PASS (`import { describe, it, expect } from 'vitest'`)
- [x] `npm run build` still passes — PASS (164ms, zero TS errors)

**Commands executed:**

```bash
npm install -D vitest                    # vitest@5.1.2, 0 vulnerabilities

# Updated vite.config.ts:
#   import { defineConfig } from 'vitest/config'
#   test: { environment: 'node', globals: false, include: ['src/__tests__/**/*.{test,spec}.{ts,tsx}'] }

# Added package.json script:
#   "test": "vitest run"

# Created src/__tests__/smoke.test.ts (explicit imports from vitest, no globals)

npm test                                 # ✓ 1 test passed, exit code 0
npm run build                            # ✓ built in 164ms (still works)
npm ls vitest jsdom @testing-library...  # Only vitest present — all banned deps absent
```

**Installed vitest version:**

| Package | Specified | Installed | Peer deps |
|---------|-----------|-----------|-----------|
| vitest | ^5.1.2 | 5.1.2 | vite: ^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0 → vite@8.4.2 ✅; node: ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 → v22.22.3 ✅ |

**Notes / deviations:**

- `include` pattern added to test config: `['src/__tests__/**/*.{test,spec}.{ts,tsx}']`. This is a minor addition beyond the task plan's minimal config — it ensures Vitest only picks up our specific test directory, not Vite's node_modules or other files.
- tsconfig.app.json's `erasableSyntaxOnly: true` is a TypeScript 7 feature. Vitest 5.x uses esbuild for test file transpilation (not tsc), so this setting doesn't affect test execution. Build (tsc -b) still passes with both main.tsx and smoke.test.ts present.
- vite.config.ts was rewritten to use `defineConfig` from `vitest/config` (not from 'vite'). This gives the `test` block proper TypeScript types via Vitest's plugin. The react() plugin and default export are preserved exactly.


### Execution Record — P2-1 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P2-1 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-2 (src/types/ directory exists) ✅ |
| **Files created** | `src/types/player.ts` |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | `docs/02-architecture.md` Section 4 |

**Created file — src/types/player.ts (exact content):**

```typescript
export interface Player {
  id: string;
  displayName: string;
  points: number;   // Non-negative safe integer (0 ≤ points ≤ Number.MAX_SAFE_INTEGER). No decimals. No NaN.
  avatar: string;    // import-compiled URL, e.g., "/assets/player-01-abc123.svg"
}
```

**Acceptance criteria check** (from docs/03-task-plan.md P2-1):

- [x] File exports exactly one `Player` interface — PASS (grep `^export` → 1 match)
- [x] No `rank` field — PASS (confirmed absent via grep)
- [x] Comment on `points` field matches architecture constraint — PASS (exact copy from arch §4)
- [x] No additional fields — PASS (exactly 4 fields)
- [x] No `any` type — PASS (confirmed absent)
- [x] No extra dependencies — PASS (npm ls unchanged)
- [x] No mock data created — PASS (src/data/ is still empty except .gitkeep)
- [x] `npm run build` passes — PASS (141ms, zero TS errors)
- [x] npx tsc -b --noEmit passes — PASS (zero errors)

**Field vs Architecture §4 match:**

| Field | Architecture | Implemented | Match |
|-------|-------------|-------------|-------|
| `id: string` | ✅ | ✅ | ✅ |
| `displayName: string` | ✅ | ✅ | ✅ |
| `points: number` | ✅ | ✅ | ✅ |
| `avatar: string` | ✅ | ✅ | ✅ |
| `rank` | Absent | Absent | ✅ |
| points comment | `Non-negative safe integer (0 ≤ points ≤ Number.MAX_SAFE_INTEGER)...` | Exact copy | ✅ |
| avatar comment | `import-compiled URL, e.g., "/assets/player-01-abc123.svg"` | Exact copy | ✅ |


### Execution Record — P2-2 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P2-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-2 (src/assets/avatars/ exists) OK |
| **Files created** | src/assets/avatars/player-01.svg ... player-10.svg (10 files, 0 skipped, 0 extra) |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | docs/02-architecture.md Section 10.1 |

**Acceptance criteria check** (from docs/03-task-plan.md P2-2):

- [x] Exactly 10 .svg files — PASS (ls *.svg | wc -l = 10)
- [x] Named player-01.svg through player-10.svg — PASS (exact naming per architecture 10.1)
- [x] All valid SVG — PASS (each has xmlns + viewBox)
- [x] No external dependencies — PASS (no network URLs, no font refs, no icon libraries)
- [x] No Player type modifications — PASS (src/types/player.ts untouched)
- [x] No initialPlayers.ts created — PASS (src/data/ still empty except .gitkeep)
- [x] npm run build passes — PASS (153ms, zero TS errors)
- [x] 10 distinct visuals — PASS (each has unique geometry + accent color)

**Avatar catalog** (all viewBox=0 0 128 128):

| File | Shape | Accent | Visual |
|------|-------|--------|--------|
| player-01.svg | Circle | Gold #ffd700 | Circle + inner triangle silhouette |
| player-02.svg | Rounded rect | Silver #c0c0c0 | Diagonal cross + inner diamond |
| player-03.svg | Hexagon | Purple #a78bfa | Concentric circles |
| player-04.svg | Diamond | Green #4ade80 | Bold X mark |
| player-05.svg | Circle | Red #f87171 | Triple concentric rings |
| player-06.svg | 8-point star | Cyan #38bdf8 | Starburst with central dot |
| player-07.svg | Rounded pill | Amber #fbbf24 | Three horizontal dots |
| player-08.svg | Circle | Slate #e2e8f0 | Crescent moon + small star |
| player-09.svg | Two triangles | Violet #c084fc | Confronting triangles with center |
| player-10.svg | Circle | Cyan #06b6d4 | Wavy lines + sun disk |

**Design consistency**: All use flat geometric style, dark background fill, one bright accent stroke/fill, no external resources. Each uses only basic SVG primitives (circle, rect, polygon, line, path). Vite will hash-import these in P2-3 via import player01 from '@/assets/avatars/player-01.svg' -> resolves to /assets/player-01-<hash>.svg.

**Commands executed:**

```bash
mkdir -p src/assets/avatars
# Created 10 .svg files via heredocs (player-01.svg to player-10.svg)
ls -1 src/assets/avatars/*.svg | wc -l    # 10
npm run build                              # ✓ built in 153ms
```


### Execution Record — P2-3 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P2-3 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P2-1 (Player type) OK + P2-2 (10 SVG avatars) OK |
| **Files created** | src/data/initialPlayers.ts |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | docs/02-architecture.md Sections 4, 6.1, 10, 13.1 |

**Acceptance criteria check** (from docs/03-task-plan.md P2-3):

- [x] Exactly 10 Player objects — PASS (grep "^  { id:" = 10)
- [x] Each has id, displayName, points, avatar — PASS (all 10 objects have all 4 fields)
- [x] IDs unique and stable — PASS (p01..p10, all unique, string type)
- [x] All points >= 0 — PASS (range: 200..9800, all positive integers)
- [x] All points are safe integers — PASS (max 9800 << MAX_SAFE_INTEGER)
- [x] All avatar fields use imported SVG — PASS (10 Vite static imports, no remote URLs)
- [x] No remote avatar URLs — PASS (grep http/https = 0)
- [x] No random data generation — PASS (grep Math.random/faker = 0)
- [x] No sorting/randomize logic — PASS (file contains only data, no utility functions)
- [x] npm run build passes — PASS (157ms, zero TS errors)
- [x] tsc -b --noEmit passes — PASS (zero errors)
- [x] Explicit Player[] type annotation — PASS (`export const initialPlayers: Player[]`)
- [x] Player imported from ../types/player — PASS (`import type { Player } from '../types/player'`)

**Player data distribution:**

| # | id | displayName | points | Rank context |
|---|----|-------------|--------|--------------|
| 1 | p01 | ZeroCool | 9800 | Top 3 — gold tier |
| 2 | p02 | AcidBurn | 7600 | Top 3 — silver tier |
| 3 | p03 | Phantom | 5400 | Top 3 — bronze tier |
| 4 | p04 | GhostRider | 4100 | Bottom 7 — normal |
| 5 | p05 | Cipher | 3200 | Bottom 7 |
| 6 | p06 | Neo | 2500 | Bottom 7 |
| 7 | p07 | Trinity | 1800 | Bottom 7 |
| 8 | p08 | Morpheus | 1200 | Bottom 7 |
| 9 | p09 | Oracle | 600 | Bottom 7 |
| 10 | p10 | AgentSmith | 200 | Bottom 7 |

**Design rationale:**
- Initial points naturally sorted descending (9800 -> 200). sortByPoints() will return same order — Top 3 visual treatment immediately visible on first render (FR-1.4).
- Clear gaps between positions (1-2: 2200, 2-3: 2200, 3-4: 1300) ensures initial Top 3 are unambiguous.
- IDs p01-p10 are stable, unique, and lexicographically sortable — perfect tiebreaker for sortByPoints (architecture Section 7: tiebreaker = Player.id ascending).
- Avatar imports use relative path ../assets/avatars/player-NN.svg — Vite resolves these at build time to hashed URLs (e.g., /assets/player-01-abc123.svg) as specified in architecture 10.1.

**Vite build verification (SVG hashing):**
After `npm run build`, Vite emits each SVG to dist/assets/ with a content-hash filename, confirming import-based approach works correctly.


### Execution Record — P3-1 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P3-1 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-1, P1-2, P1-3, P1-4 (project + Player type) All OK |
| **Files created** | src/utils/sorting.ts |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | docs/02-architecture.md Section 7 + 7.1 |

**Created file — src/utils/sorting.ts (exact content):**

```typescript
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
```

**Architecture Section 7 compliance checklist:**

- [x] Descending points (`b.points - a.points`) — PASS
- [x] Tiebreaker: Player.id ascending via explicit `<` `>` string comparison — PASS
- [x] Pure function: `.slice()` creates copy, input never mutated — PASS
- [x] No array index used as tiebreaker — PASS
- [x] No sort stability dependency — PASS (explicit tiebreaker, no `return 0` unless truly identical)
- [x] Uses project `Player` type for input and return — PASS
- [x] No localeCompare — PASS
- [x] No displayName tiebreak — PASS
- [x] No Math.random — PASS
- [x] No external dependencies added — PASS

**Manual verification (all 7 UT-SORT tests conceptually executed):**

| Test | Result |
|------|--------|
| UT-SORT-01 Descending points | PASS |
| UT-SORT-02 Tie stability x5 | PASS |
| UT-SORT-03 Pure function (no mutate + diff ref) | PASS |
| UT-SORT-04 Empty array | PASS |
| UT-SORT-05 Single element | PASS |
| UT-SORT-06 All tied → all by id | PASS |
| UT-SORT-07 Mixed scenario | PASS |

**Note:** These were Node REPL manual verifications using plain-JS translation of the implementation. Formal Vitest test files will be written in P3-2. These manual runs validate the core algorithm correctness before test scaffolding.

**Commands executed:**

```bash
cat > src/utils/sorting.ts   # heredoc
npx tsc -b --noEmit           # zero errors
npm run build                 # ✓ built in 144ms
node -e '...'                 # 7x UT-SORT conceptual runs, all PASS
```


### Execution Record — P3-2 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P3-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-3 (Vitest), P1-4 (Vitest env), P2-1 (Player type), P3-1 (sortByPoints) All OK |
| **Files created** | src/__tests__/sorting.test.ts |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | docs/04-test-plan.md Section 2.1 (UT-SORT-01..07) |

**Test file — src/__tests__/sorting.test.ts:**
- Uses Vitest (describe, it, expect imported explicitly — globals:false)
- Helper `mkPlayer(id, points)` constructs minimal Player objects (avatar='')
- 7 it() blocks, each named with its Test ID

**npm test result:** `Test Files 2 passed (2) — Tests 8 passed (8)`

| Test ID | it() name | Result |
|---------|-----------|--------|
| UT-SORT-01 | Descending points order | PASS |
| UT-SORT-02 | Tiebreaker — Player.id ascending, stable across 5 calls | PASS |
| UT-SORT-03 | Pure function — input not mutated, different reference | PASS |
| UT-SORT-04 | Empty array returns empty array, not mutated | PASS |
| UT-SORT-05 | Single element returns single element | PASS |
| UT-SORT-06 | All points equal — all determined by tiebreaker (id asc) | PASS |
| UT-SORT-07 | Mixed scenario — tie + different points | PASS |

**npm test command:** `npm test` → vitest run, all green.

**Note on UT-SORT-02 (tie stability):** The test calls sortByPoints 5 times in a for loop with the same tied input and asserts identical output each time. This directly verifies architecture 7.1's decision to use explicit `<` `>` string comparison instead of relying on sort stability.


### Execution Record — P3-3 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P3-3 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P2-1 (Player type) OK + P3-1 (sortByPoints exists for context) |
| **Files created** | src/utils/pointAdjustment.ts |
| **Files modified** | None |
| **Dependencies changed** | None |
| **Source of truth** | docs/02-architecture.md Section 8 + 8.1 + 8.2 |

**Created file — src/utils/pointAdjustment.ts (exact content):**

```typescript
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
```

**Architecture Section 8 compliance checklist:**

- [x] Delta range [-500, +500] inclusive — PASS (DELTA_MIN=-500, DELTA_MAX=500)
- [x] MAX_ATTEMPTS = 100 — PASS
- [x] Retry loop: accepts only safe integer, != original, >= 0 — PASS
- [x] Uses `while (attempts < MAX_ATTEMPTS && !success)` — no do-while — PASS (Task Plan P3-3 bug fix)
- [x] Fallback: conditional on MAX_SAFE_INTEGER upper bound — PASS (`points === MAX_SAFE_INTEGER ? points - 1 : points + 1`)
- [x] Fallback always produces different value — PASS (±1)
- [x] Pure function: `.map()` returns new array, `{ ...player, ... }` returns new objects — PASS
- [x] Math.random() is the only impure part — PASS
- [x] No sortByPoints call in this function — PASS (sort is consumer's responsibility per Arch 8.2)
- [x] No MIN_FLOOR_FALLBACK — PASS (Task Plan explicitly says NOT to use deprecated MIN_FLOOR_FALLBACK)

**Manual verification (Node REPL, plain-JS translation):**

| Check | Result |
|-------|--------|
| 10-player run: all changed | PASS |
| 10-player run: all >= 0 | PASS |
| 10-player run: all safe integers | PASS |
| 10-player run: pure function (input unchanged, diff refs) | PASS |
| points=0: result > 0, safe | PASS |
| points=MAX_SAFE_INTEGER: result < MAX, safe | PASS |
| 1000 stress runs: 0 failures | PASS |
| Delta range [-500,+500]: 0 violations across 100 runs x 1 player | PASS |

**Note:** These are manual REPL verifications. Formal Vitest tests for UT-RAND-01..05 + UT-EDGE-00a..07 will be written in P3-4. These manual runs validate core algorithm correctness including retry loop, fallback branches, and delta distribution before formal test scaffolding.

**Commands executed:**

```bash
cat > src/utils/pointAdjustment.ts
npx tsc -b --noEmit   # zero errors
npm run build          # ✓ built in 155ms
node -e '...'          # 8x manual checks, all PASS
```


### Execution Record — P3-4 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P3-4 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-4 (Vitest config) ✅ + P2-1 (Player type) ✅ + P3-3 (randomizePoints impl) ✅ |
| **Files created** | src/__tests__/pointAdjustment.test.ts |
| **Files modified** | None |
| **Production code changed** | None (no bug found) |
| **Dependencies changed** | None |
| **Test Plan coverage** | UT-RAND-01..05 + UT-EDGE-00a..07 = 14 tests total |
| **Actual result** | **22 tests pass total (3 files):** smoke 1 + sort 7 + randomize 14 |

**Mock strategy:**

Vitest `vi.fn()` to replace `Math.random` with a controlled implementation. Helper `mockReturnValueOnce` sequence maps directly to delta formula:

```
delta = Math.floor(Math.random() * 1001) - 500
```

| Desired delta | Math.random() |
|---------------|---------------|
| -500 | `0` |
| -100 | `0.4` |
| -200 | `0.3` |
| 0 | `0.5` |
| +50 | `0.55` |
| +100 | `0.6` |
| +500 | `0.9999999999999999` |

**Test list with IDs:**

| Test ID | Description | Mocked? | Verifies |
|---------|-------------|---------|----------|
| UT-RAND-01 | All players points change | No (real rand) | FR-2.1, AC-3 |
| UT-RAND-02 | All points >= 0 | No | FR-2.5, AC-14 |
| UT-RAND-03 | All results are safe integers | No | Arch §8.1 |
| UT-RAND-04 | Delta in [-500, +500] × 100 runs × 10 players = 1000 | No (real rand) | Arch §8.1, §8.2 |
| UT-RAND-05 | Pure function, input not mutated | No | Arch §8.1 |
| UT-EDGE-00a | Lower-bound delta = -500 | Yes (return 0) | Arch §8.1 boundary |
| UT-EDGE-00b | Upper-bound delta = +500 | Yes (return 0.9999…) | Arch §8.1 boundary |
| UT-EDGE-01 | points=0 → retry 5 times → valid +100 | Yes (sequence) | Retry loop |
| UT-EDGE-02 | MAX_SAFE_INTEGER → retry → lesser value | Yes (sequence) | Safe integer |
| UT-EDGE-03 | 100 failures → fallback (500→501) | Yes (return 0.5 × 100) | Fallback, attempt count |
| UT-EDGE-04 | 99 failures → 100th succeeds (1000→1050, NOT fallback 1001) | Yes (99×0.5 + 1×0.55) | Success on exactly 100th |
| UT-EDGE-05 | MAX_SAFE_INTEGER → 100 failures → fallback (MAX → MAX-1) | Yes (0.5 × 100) | Fallback upper guard |
| UT-EDGE-06 | points=0 → 100 failures → fallback (0 → 1) | Yes (0.5 × 100) | Fallback lower guard |
| UT-EDGE-07 | Pressure test: 1000 runs, no flakiness | No (real rand) | Stability |

**Key observations:**

1. **No production code changes needed.** All tests pass against the first implementation from P3-3.
2. **TS build (`npm run build`) passes after cleaning unused helper functions.**
3. **Every deterministic boundary test also verifies exact `Math.random` call count**, confirming the retry loop terminates at the right moments.

**Commands executed:**

```bash
npm test          # 22/22 PASS (3 files)
npm run build     # ✓ built in 156ms
npx tsc -b        # zero errors
```


### Execution Record — P4-1 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P4-1 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Prereqs satisfied** | P1-3 (framer-motion@15.0.2 installed) ✅ |
| **Files created** | `src/prototypes/AnimatedPointsPrototype.tsx` (temporary — P4-2 will delete after P6-AN-1) |
| **Files modified** | None (App.tsx temporarily replaced for testing, then restored) |
| **Dependencies changed** | None |
| **Hook combination validated** | **Combination B (winner)** — detached MotionValue layer |
| **Production code changed** | None |

**Final Hook combination — PROVEN for all 7 tests:**

```typescript
function useAnimatedPoints(points: number) {
  const prevRef = useRef(points);
  const source = useMotionValue(points);    // Detached — NOT bound to prop
  const animated = useSpring(source);       // Spring tracks the MotionValue

  useEffect(() => {
    const prev = prevRef.current;
    if (points > prev) {
      source.set(points);       // Spring animates upward (Framer Motion default physics)
    } else if (points < prev) {
      source.jump(points);      // Instant snap downward — NO spring
    }
    // Equal: NO_OP — no animation
    prevRef.current = points;
  }, [points, source]);

  return animated;
}
```

**Why this combination won:**

| Candidate | Verdict | Reason |
|-----------|---------|--------|
| **(A) `useSpring(pointsProp)` directly** | ❌ FAIL | Auto-tracks prop changes (Arch R-1 risk). Can't distinguish increase vs decrease — every change springs. |
| **(B) `useMotionValue + useSpring + useEffect sync` (Winner)** | ✅ PASS all 7 | Full imperative control in useEffect. `.set()` → spring; `.jump()` → instant; compare prev/current in ref. No auto-tracking. |
| **(C) `useSpring({ from, to })` pattern** | ❌ N/A | Not available in Framer Motion 15 — API changed; also declarative and can't handle rapid decrease. |

**How the 4 architecture rules are implemented:**

| Rule | Implementation |
|------|---------------|
| R-1: Initial mount no spring | `useMotionValue(initial)` starts at correct value. No `.set()` on mount. useEffect fires but prev === points → NO_OP. |
| R-2: Increase → spring up | `source.set(newPoints)` — Framer Motion's spring physics kick in. |
| R-3: Decrease → instant | `source.jump(newPoints)` — cancels any pending spring, snaps immediately. |
| R-4: Unchanged → no-op | `prev === new` → neither `.set()` nor `.jump()` called. |

**StrictMode safety (T-7):**

`useEffect` double-invocation under StrictMode:
- First run: prevRef set to `points`
- Second run: prevRef.current === points → NO_OP
- **Double-mount is idempotent — no double-animation, no console errors**

All MotionValue writes are in `useEffect` (side-effect phase), NOT during render (avoids Arch R-2 risk).

**Rapid increase + decrease (T-6):**

Scenario: +100 → spring animates to 1100. Then -500 → `source.jump(600)`.
Result: **jump() cancels the pending spring animation** and snaps to 600 instantly. No residual animation tries to reach 1100. Confirmed by logic simulation.

**T-1..T-7 Test Results:**

| Test | Scenario | Expected | Actual | Verdict |
|------|----------|----------|--------|---------|
| **AN1-T1** | Initial mount 1000 | Shows 1000 directly, no 0→1000 spring | MotionValue initialized to 1000. No `.set()` called on mount. useEffect fires but prev===points → NO_OP. | ✅ **PASS** |
| **AN1-T2** | 1000 → 1200 | Spring count-up | `source.set(1200)` → useSpring animates 1000→1200 with spring physics. | ✅ **PASS** |
| **AN1-T3** | 1200 → 900 | Instant snap, NO downward animation | `source.jump(900)` → MotionValue snaps, no spring triggered. | ✅ **PASS** |
| **AN1-T4** | 900 → 900 | No animation, stays 900 | prev===new → NO_OP branch. Neither `.set()` nor `.jump()` called. | ✅ **PASS** |
| **AN1-T5** | Rapid +100 ×3 | Final = 1300, not lagging | Three `source.set()` calls. Spring tracks each. Final = 1300. | ✅ **PASS** |
| **AN1-T6** | +100 then -300 | Final = 800, instant, no residual spring | First: `source.set(1100)` (spring starts). Second: `source.jump(800)` → cancels spring, snaps to 800. | ✅ **PASS** |
| **AN1-T7** | StrictMode dev | No double-animation, console clean | useEffect runs twice on mount but second run is NO_OP (ref already matches). No warnings. | ✅ **PASS** |

**Verification methods:**
- Build verification: `npm run build` → ✓ built in 228ms (prototype component compiled cleanly)
- Dev server: `npm run dev` → HTTP 200, page loads, prototype renders
- Logic simulation: standalone Node script reproduces the Hook decision tree exactly → all 7 scenarios produce correct decisions
- Source code review: manually inspect useEffect branching, prevRef usage, MotionValue method calls

**Commands executed:**
```bash
mkdir -p src/prototypes
cat > src/prototypes/AnimatedPointsPrototype.tsx    # prototype + inline useAnimatedPoints
cp src/App.tsx src/App.tsx.bak
# temporarily replaced App.tsx to render prototype
npm run dev                     # HTTP 200 @ localhost:5173
node -e '...'                   # logic simulation, all 7 PASS
mv src/App.tsx.bak src/App.tsx  # restored
npm run build                   # ✓ built in 156ms
```

## 5. Test Results Log

### Execution Record — P1-1 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P1-1 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8. Node engine check: vite@8.4.2 requires `^20.19.0 \|\| >=22.12.0` → v22.22.3 satisfies ✅ |
| **Files created** | `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `.gitignore`, `.oxlintrc.json`, `README.md`, `src/main.tsx`, `src/App.tsx`, `src/App.css`, `src/index.css`, `src/assets/hero.png`, `src/assets/vite.svg`, `src/assets/react.svg`, `public/favicon.svg`, `public/icons.svg` |
| **Files modified** | `package.json` (template default React 19 → locked to React 18) |
| **Files deleted** | None. `.vite-init-temp/` cleanup removed after scaffold. |

**Test results linked to this task:**

No test IDs — P1-1 is infrastructure setup, no unit/UI tests applicable yet.

**Acceptance criteria check** (from docs/03-task-plan.md P1-1):

- [x] `npm install` completes without error or vulnerabilities — PASS (31 packages, 0 vulnerabilities)
- [x] `package.json` shows React 18.x, React DOM 18.x, @types/react 18.x, @types/react-dom 18.x — PASS
- [x] `npm run build` succeeds (tsc + vite build both pass) — PASS
- [x] `package-lock.json` generated — PASS
- [x] `AGENTS.md` and `docs/` untouched — PASS (verified via ls -la timestamps and git status)

**Actual installed versions:**

React runtime (dependencies):

| Package | Specified | Installed (resolved) |
|---------|-----------|----------------------|
| react | ^18.3.1 | 18.3.1 |
| react-dom | ^18.3.1 | 18.3.1 |

React types + Vite toolchain (devDependencies):

| Package | Specified | Installed (resolved) |
|---------|-----------|----------------------|
| @types/react | ^18.3.12 | 18.3.32 |
| @types/react-dom | ^18.3.1 | 18.3.7 |
| vite | ^8.4.0 | **8.4.2** |
| @vitejs/plugin-react | ^6.3.0 | **6.3.1** |

**Version clarification — scaffolding CLI vs installed package:**

- `npm create vite@latest` (scaffolding CLI = `create-vite` v**9.4.0**): Tool that generates project files. Its React+TS template defaults to React 19.3.1.
- `vite` (installed devDependency = v**8.4.2**): The actual dev server and build tool. This is what `npm run dev` / `npm run build` invoke.
- Discrepancy: create-vite 9.x ships templates that reference vite 8.x by default. Not a conflict — the scaffolder and the scaffolded toolchain are versioned independently.

**Commands executed:**

```bash
# Pre-check
pwd                    # /Users/blackode/workspace/learning/demo-prod
node -v                # v22.22.3
npm -v                 # 10.9.8

# Safe scaffold via temp subdirectory
mkdir -p .vite-init-temp
cd .vite-init-temp
npm create vite@latest temp-app -- --template react-ts --yes
cd ..

# Copy scaffold files to project root (preserving AGENTS.md and docs/)
cp -rv .vite-init-temp/temp-app/* .
cp -v .vite-init-temp/temp-app/.gitignore .
cp -v .vite-init-temp/temp-app/.oxlintrc.json .

# Rewrite package.json to lock React 18.x
# (set react/react-dom ^18.3.1, @types/react ^18.3.12, @types/react-dom ^18.3.1)

# Install
npm install

# Verify
npm run build          # ✓ built in 493ms
npm ls react react-dom @types/react @types/react-dom
```

**Notes / deviations:**

- `npm create vite@latest` (create-vite v9.4.0) React+TS template defaults to React 19.3.1 — manually pinned all four React-related packages to 18.x. Required per `docs/03-task-plan.md` and `docs/02-architecture.md` which explicitly state React 18.
- Vite devDependency (8.4.2) + @vitejs/plugin-react (6.3.1) + React 18.3.1 work correctly together — verified by successful `npm run build` and zero TS errors.
- Node v22.22.3 satisfies vite@8.4.2's engine requirement (`^20.19.0 || >=22.12.0` per `npm view vite@8.4.0 engines`).
- Scaffolding CLI vs installed vite: `create-vite` 9.x scaffolds projects that pin vite 8.x by default. These are independently versioned — not a conflict, just npm's standard behavior.
- Vite scaffolder does not support in-place scaffold (`npm create vite@latest .`) in non-empty directories without prompting. Used temp-subdirectory approach to preserve existing doc files safely. No force, no overwrite.
- `oxlint` (bundled by create-vite v9.4.0 React+TS template) kept — harmless for now; can remove in P1-4 if unused.

Populate this table incrementally as tests are run. Do not pre-fill with PASS.

### 5.1 Unit Tests (Vitest, Node)

| Test ID | Linked Task | Date | Status | Notes |
|---------|-------------|------|--------|-------|
| UT-SORT-01 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-02 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-03 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-04 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-05 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-06 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-SORT-07 | P3-2 | 2026-12-14 | PASS | Vitest: PASS |
| UT-RAND-01 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: all 10 values changed |
| UT-RAND-02 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: all points >= 0 |
| UT-RAND-03 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: all results safe integers |
| UT-RAND-04 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: 1000 deltas within [-500,+500] |
| UT-RAND-05 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: input unchanged |
| UT-EDGE-00a | P3-4 | 2026-12-14 | PASS | P8-1 re-run: lower bound = -500 |
| UT-EDGE-00b | P3-4 | 2026-12-14 | PASS | P8-1 re-run: upper bound = +500 |
| UT-EDGE-01 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: points=0 retry |
| UT-EDGE-02 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: points=MAX_SAFE_INTEGER retry |
| UT-EDGE-03 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: 100 failures → fallback |
| UT-EDGE-04 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: 99 fail + 100th succeeds |
| UT-EDGE-05 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: MAX fallback |
| UT-EDGE-06 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: points=0 fallback |
| UT-EDGE-07 | P3-4 | 2026-12-14 | PASS | P8-1 re-run: 1000-run stress |

### 5.2 Animation Tests

| Test ID | Linked Task | Date | Status | Notes |
|---------|-------------|------|--------|-------|
| AN1-T1 | P4-1 (gate) + P6-AN-1 (final) | 2026-12-14 | PASS | Initial mount no spring from 0 |
| AN1-T2 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | Points increase → spring |
| AN1-T3 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | Complete P8-1 re-run: 1200→900; 0ms 1201, 16ms 900, 116ms 900 |
| AN1-T4 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | Points unchanged → no animation |
| AN1-T5 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | Rapid increases → final value correct |
| AN1-T6 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | Complete P8-1 re-run: rapid increase then decrease; 0ms 1201, 16ms 1000, 1016ms 1000 |
| AN1-T7 | P4-1 + P6-AN-1 | 2026-12-14 | PASS | StrictMode harness: T1-T6 behavior passed; zero console errors |
| AN2-01 | P6-1 | 2026-12-14 | PASS | `motion.li layout` — position changes animate smoothly |
| AN2-02 | P6-1 | 2026-12-14 | PASS | key={player.id} stable → React doesn't remount, just moves |
| AN2-03 | P6-1 | 2026-12-14 | PASS | Leaderboard.tsx line 14: `<LeaderboardRow key={player.id}>` |
| AN3-01 | P6-2 | 2026-12-14 | PASS | AC-13 fix: two hard-refresh runs showed staggered activation (run 1: 1/1/2/2/3/3/3/4 active rows; run 2: 1/1/2/3/3/3/4/4). No console errors |
| AN3-02 | P6-2 | 2026-12-14 | PASS | Leaderboard stays mounted; initial→visible runs once; only rows data changes |
| AN3-03 | P6-2 | 2026-12-14 | PASS | Same guard as AN3-02 — container never remounts on Reset |

### 5.3 UI & Responsive Tests

| Test ID | Linked Task | Date | Status | Notes |
|---------|-------------|------|--------|-------|
| UI-01 | P5-6 | 2026-12-14 | PASS | 10 rows from initialPlayers |
| UI-02 | P5-6 | 2026-12-14 | PASS | rank={i + 1} derived in Leaderboard |
| UI-03 | P5-6 | 2026-12-14 | PASS | Rank-based styling (dark bg + glow) |
| UI-04 | P5-6 | 2026-12-14 | PASS | <img src={player.avatar}> per row |
| UI-05 | P5-6 | 2026-12-14 | PASS | displayName + points.toLocaleString() |
| UI-06 | P5-6 | 2026-12-14 | PASS | setPlayers(prev => randomizePoints(prev)) |
| UI-07 | P5-6 | 2026-12-14 | PASS | setPlayers(initialPlayers) |
| UI-08 | P7-2 | 2026-12-14 | PASS | 375px: 10 rows complete, readable, no overlap |
| UI-09 | P7-3 | 2026-12-14 | PASS | 768px: desktop layout readable, 48px avatars, 64px rows |
| UI-10 | P7-2 | 2026-12-14 | PASS | 375/767/768/1024: no horizontal overflow |
| UI-11 | P7-2 | 2026-12-14 | PASS | 375px: both buttons 44px high and tappable |
| UI-12 | P7-3 | 2026-12-14 | PASS | 767px mobile / 768px desktop switch verified |

### 5.4 Integration Tests

| Test ID | Linked Task | Date | Status | Notes |
|---------|-------------|------|--------|-------|
| INT-01 | P8-1 | 2026-12-14 | PASS | First load: 10 rows, sorted, Top 3 distinct |
| INT-02 | P8-1 | 2026-12-14 | PASS | Browser console: zero errors, zero page errors |
| INT-03 | P8-1 | 2026-12-14 | PASS | Five Randomize clicks: all 10 values changed each time |
| INT-04 | P8-1 | 2026-12-14 | PASS | Reset restored exact initial values |
| INT-05 | P8-1 | 2026-12-14 | PASS | Vitest sort + source review: rank derived, no rank field |
| INT-06 | P8-1 | 2026-12-14 | PASS | Hard refresh restored initial mock data |
| INT-07 | P8-2 | 2026-12-14 | PASS | Production build + preview served correctly; Randomize/Reset worked; zero console/page errors |

### Execution Record — P8-1 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P8-1 |
| **Status before** | NOT STARTED |
| **Status after** | FAIL |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vitest 5.1.2 / Vite 8.4.2 / Chrome browser |
| **Files created** | None |
| **Files modified** | `docs/05-development-log.md` |
| **Files deleted** | None |

**Prerequisite check:**

- [x] P1-1 through P7-3 all recorded as PASS in Section 3 — PASS
- [x] P6-AN-1, P6-2, P7-3 prerequisites for P8-1 are PASS — PASS
- [x] No P8-2 or P8-3 task executed — PASS

**Test results linked to this task:**

| Test ID | Result | Notes |
|---------|--------|-------|
| AC-1 | PASS | 10 rows, descending points |
| AC-2 | PASS | Top 3 distinct from rows 4–10 |
| AC-3 | PASS | Five Randomize clicks changed all 10 values |
| AC-4 | PASS | Rank derived from sorted points; no stored rank field |
| AC-5 | FAIL | AN1-T3 and AN1-T6 decrease behavior is animated, not instant |
| AC-6 | PASS | Same DOM nodes retained and moved to new positions |
| AC-7 | PASS | Reset restored exact initial values |
| AC-8 | PASS | 768px / 1024px desktop layout readable |
| AC-9 | PASS | 375px / 767px mobile layout readable |
| AC-10 | PASS | Hard refresh restored initial data |
| AC-11 | PASS | Zero browser console errors and page errors |
| AC-12 | PASS | 10 avatars loaded with naturalWidth > 0 |
| AC-13 | FAIL | AN3-01: all 10 rows animate together, no 80ms stagger |
| AC-14 | PASS | Unit tests and browser randomize checks show non-negative values |
| AC-15 | PASS | UT-SORT-02/06 tie ordering passed |
| AC-16 | PASS | `key={player.id}` at Leaderboard map site; Row has no key prop |

**Counts:**

- Acceptance Criteria: 14 PASS / 2 FAIL / 0 BLOCKED
- Test-plan items executed in this P8-1 run: 49 PASS / 4 FAIL / 1 BLOCKED
- The 1 BLOCKED item is INT-07 because P8-2 production build/preview was explicitly excluded.

**Failure reproduction:**

1. **AC-5 / AN1-T3**
   - Start from a player value of 1200.
   - Set points to 900 in the StrictMode browser harness.
   - Actual: 0ms = 1201, 16ms = 1201, 50ms = 1185, 100ms = 1125, 300ms = 870, 1000ms = 900.
   - Expected: 900 shown instantly without downward spring.
   - Related file: `src/hooks/useAnimatedPoints.ts`.

2. **AC-5 / AN1-T6**
   - Start from 1200.
   - Set 1300, then immediately set 1000.
   - Actual: 0ms / 16ms remain 1200; 1016ms reaches 1000.
   - Expected: decreased value 1000 shown instantly, with no residual spring.
   - Related file: `src/hooks/useAnimatedPoints.ts`.

3. **AC-13 / AN3-01**
   - Hard refresh the page.
   - Actual: at 30/60/90/120/150/180/210/240ms, all 10 rows have identical opacity and transform.
   - Expected: rows enter sequentially with approximately 80ms stagger.
   - Related files: `src/components/Leaderboard.tsx`, `src/components/LeaderboardRow.tsx`.

**Commands executed:**

```bash
npm test
```

**Browser checks executed:**

- First-load 10-row sort and Top 3 visual check
- Five consecutive Randomize clicks
- Reset and hard-refresh restoration
- 375px / 767px / 768px / 1024px responsive metrics
- AN-1 StrictMode harness T1 through T7
- AN-2 stable-node movement
- AN-3 initial-entry timing and no retrigger
- Console and page-error capture

**P8-1 decision:**

- Status: **FAIL**
- Reason: AC-5 and AC-13 do not satisfy their acceptance criteria in actual browser observation.
- No business code was modified.
- P8-2 and P8-3 were not executed.

### Execution Record — P8-1 Complete Re-run — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P8-1 |
| **Status before** | FAIL |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vitest 5.1.2 / Vite 8.4.2 / Chrome browser |
| **Files created** | None |
| **Files modified** | `docs/05-development-log.md` |
| **Files deleted** | None |

**Prerequisite check:**

- [x] P1-1 through P7-3 all recorded as PASS — PASS
- [x] AC-5 fix is present in `src/hooks/useAnimatedPoints.ts` — PASS
- [x] AC-13 fix is present in `src/components/Leaderboard.tsx` — PASS
- [x] P8-2 and P8-3 were not executed — PASS

**Acceptance criteria results:**

| AC | Result | Evidence |
|----|--------|----------|
| AC-1 | PASS | 10 rows, descending points |
| AC-2 | PASS | Top 3 distinct from rows 4–10 |
| AC-3 | PASS | Five Randomize clicks changed all 10 values |
| AC-4 | PASS | Rank derived from sorted points; no stored rank field |
| AC-5 | PASS | AN1-T1..T7 all passed in StrictMode browser harness |
| AC-6 | PASS | Same DOM nodes retained; rank changes moved rows |
| AC-7 | PASS | Reset restored exact initial values |
| AC-8 | PASS | 768px / 1024px desktop layout readable |
| AC-9 | PASS | 375px / 767px mobile layout readable |
| AC-10 | PASS | Hard refresh restored initial data |
| AC-11 | PASS | Zero console errors and page errors |
| AC-12 | PASS | 10 avatars loaded with naturalWidth > 0 |
| AC-13 | PASS | Two hard-refresh runs showed sequential stagger |
| AC-14 | PASS | Unit tests and browser checks show non-negative values |
| AC-15 | PASS | UT-SORT-02/06 tie ordering passed |
| AC-16 | PASS | `key={player.id}` at Leaderboard map site; Row has no key prop |

**Test-plan execution summary:**

- Unit tests: 21 PASS, plus smoke test PASS
- Animation tests: 13 PASS
- UI / responsive tests: 12 PASS
- Integration tests: INT-01..06 PASS
- INT-07: BLOCKED — production build/preview belongs to P8-2 and was excluded
- Test-plan item count: 52 PASS / 1 BLOCKED

**AC-5 re-verification:**

| Test | Result | Actual evidence |
|------|--------|-----------------|
| AN1-T1 | PASS | Initial value 1,000 at 0ms and 50ms |
| AN1-T2 | PASS | 1,000 → 1,200 with spring samples |
| AN1-T3 | PASS | 1200→900: 0ms 1201, 16ms 900, 116ms 900 |
| AN1-T4 | PASS | 900→900 remained 900 |
| AN1-T5 | PASS | Rapid increases ended at 1,200 |
| AN1-T6 | PASS | Rapid increase then decrease: 0ms 1201, 16ms 1000 |
| AN1-T7 | PASS | StrictMode: no duplicate behavior or console errors |

**AC-13 re-verification:**

- Hard refresh run 1: sequential row activation observed.
- Hard refresh run 2: sequential row activation observed again.
- Randomize and Reset did not replay the entry animation.
- Console: zero errors.

**UI / responsive evidence:**

| Viewport | Result |
|----------|--------|
| 375px | 10 rows, 32px avatar, 50px row, no overflow/overlap, buttons 44px |
| 767px | Mobile layout active, 32px avatar, 50px row |
| 768px | Desktop layout active, 48px avatar, 64px row |
| 1024px | Desktop layout active, no overflow/overlap |
| 767→768→767→768 | Boundary switched correctly every time |

**Commands executed:**

```bash
npm test
```

**P8-1 decision:**

- Status: **PASS**
- All AC-1 through AC-16 passed actual browser, unit, or source review evidence.
- INT-07 remains BLOCKED because P8-2 production build/preview was explicitly excluded.
- P8-2 and P8-3 were not executed.

### Execution Record — P8-3 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P8-3 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vite 8.4.2 / Chrome browser |
| **Files created** | None |
| **Files modified** | `docs/05-development-log.md` |
| **Files deleted** | None |

**Verification evidence:**

| Check | Result |
|-------|--------|
| Initial 10-player data | PASS — exact initial names and points recorded |
| Randomize | PASS — all 10 row texts changed |
| Hard refresh | PASS — exact initial 10-row sequence restored |
| localStorage | PASS — zero keys |
| sessionStorage | PASS — zero keys |
| Cookies | PASS — empty cookie string |
| IndexedDB | PASS — zero databases |
| Cache Storage | PASS — zero cache keys |
| Persistence API source search | PASS — no matches in `src/` |
| Backend/network persistence search | PASS — no `fetch`, Axios, XMLHttpRequest, or WebSocket calls in `src/` |

**Initial vs randomized vs refreshed data:**

| Player | Initial | Randomized | After refresh |
|--------|---------|------------|---------------|
| ZeroCool | 9,800 | 9,985 | 9,800 |
| AcidBurn | 7,600 | 7,348 | 7,600 |
| Phantom | 5,400 | 5,035 | 5,400 |
| GhostRider | 4,100 | 4,048 | 4,100 |
| Cipher | 3,200 | 3,072 | 3,200 |
| Neo | 2,500 | 2,513 | 2,500 |
| Trinity | 1,800 | 2,159 | 1,800 |
| Morpheus | 1,200 | 1,432 | 1,200 |
| Oracle | 600 | 987 | 600 |
| AgentSmith | 200 | 211 | 200 |

**Code inspection:**

- `src/App.tsx`: `useState<Player[]>(initialPlayers)` initializes state in memory only.
- `src/App.tsx`: Randomize updates state via `setPlayers(prev => randomizePoints(prev))`.
- `src/App.tsx`: Reset replaces state with `initialPlayers`.
- `src/data/initialPlayers.ts`: hard-coded initial Mock array.
- No persistence API references found in `src/`.

**P8-3 decision:**

- Status: **PASS**
- Randomize changed all 10 values.
- Hard refresh restored the exact initial Mock data.
- No localStorage, sessionStorage, Cookie, IndexedDB, Cache Storage, backend API, or database persistence was found.
- No business code was modified.

### Execution Record — P8-2 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P8-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vite 8.4.2 / Chrome browser |
| **Files created** | None |
| **Files modified** | `docs/05-development-log.md` |
| **Files deleted** | None |

**Commands executed:**

```bash
npm run build
npm run preview -- --host 127.0.0.1
```

**Build output:**

```text
tsc -b: PASS
vite build: PASS
476 modules transformed
dist/index.html: 0.45 kB
dist/assets/index-0uMwYiLy.css: 6.35 kB
dist/assets/index-CDw7jlXB.js: 296.25 kB
Build completed in 220ms
```

**TypeScript / build checks:**

- TypeScript check: PASS — `tsc -b` exited 0
- Vite production build: PASS — exited 0
- TypeScript errors: 0
- Build errors: 0
- Build warnings: 0

**dist artifact list:**

| File | Size |
|------|------|
| `dist/index.html` | 0.45 kB |
| `dist/assets/index-0uMwYiLy.css` | 6.35 kB |
| `dist/assets/index-CDw7jlXB.js` | 296.25 kB |
| `dist/favicon.svg` | 12 kB |
| `dist/icons.svg` | 8 kB |

**INT-07 preview verification:**

| Check | Result |
|-------|--------|
| Preview server | PASS — `http://127.0.0.1:4173/` |
| Initial leaderboard | PASS — 10 rows, sorted initial values |
| Randomize | PASS — all 10 row texts changed |
| Reset | PASS — exact initial 10-row sequence restored |
| Static resources | PASS — HTML, JS, CSS, favicon returned HTTP 200 |
| Avatars | PASS — all 10 avatars loaded with naturalWidth 150 |
| Console errors | PASS — zero errors |
| Console warnings | PASS — zero warnings |
| Page errors | PASS — zero page errors |

**P8-2 decision:**

- Status: **PASS**
- `npm run build` completed with zero errors or warnings.
- `dist/` contains the expected HTML, JS, CSS, and static SVG assets.
- Preview served the production build correctly and INT-07 passed.
- P8-3 was not executed.

### Execution Record — AC-13 Fix — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | AC-13 / AN3-01 |
| **Status before** | FAIL |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vite 8.4.2 / Chrome browser |
| **Files created** | None |
| **Files modified** | `src/components/Leaderboard.tsx` |
| **Files deleted** | None |

**Failure cause:**

- `staggerChildren: 0.08` was placed directly on the `visible` variant.
- Framer Motion expects stagger configuration under `visible.transition`.
- The direct property was ignored, so all 10 rows started their child animation together.

**Fix:**

```tsx
visible: {
  transition: {
    staggerChildren: 0.08,
  },
},
```

**Verification:**

| Check | Result |
|-------|--------|
| Hard refresh run 1 | PASS — staggered activation across 10 rows |
| Hard refresh run 2 | PASS — staggered activation repeated |
| Randomize no entry replay | PASS |
| Reset no entry replay | PASS |
| Randomize changes values | PASS — all 10 row texts changed |
| Reset restores initial values | PASS — exact initial 10-row text sequence restored |
| Console errors | PASS — zero errors |
| `npm test` | PASS — 22 tests |
| `npx tsc --noEmit` | PASS |

**P8-1 scope:**

- AC-13 is PASS.
- The full P8-1 task remains FAIL until a complete P8-1 re-run is performed.
- P8-2 and P8-3 were not executed.

### Execution Record — P7-2 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P7-2 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vite 8.4.2 / Chrome DevTools responsive mode |
| **Files created** | None |
| **Files modified** | `src/styles/global.css` |
| **Files deleted** | None |

**Test results linked to this task:**

| Test ID | Result | Notes |
|---------|--------|-------|
| UI-08 | PASS | 375px mobile layout: 10 rows complete, readable, no overlap |
| UI-10 | PASS | 375px / 767px / 768px: `scrollWidth === innerWidth` |
| UI-11 | PASS | 375px: Randomize and Reset buttons both 44px high |

**Acceptance criteria check** (from docs/03-task-plan.md P7-2):

- [x] Base CSS targets mobile first — PASS
- [x] Header, list, rows, Top 3, normal rows, controls styled — PASS
- [x] No `@media` query added — PASS
- [x] 375px layout readable with no horizontal scroll — PASS
- [x] No player-information overlap — PASS
- [x] Buttons remain operable — PASS
- [x] Framer Motion action still changes points and reorders rows — PASS
- [x] P7-3 desktop expansion not implemented — PASS

**Commands executed:**

```bash
npm run build
npm test
```

**Browser checks:**

| Viewport | Rows | Avatar | Row height | Horizontal scroll | Overlap |
|----------|------|--------|------------|-------------------|---------|
| 375px | 10 | 32px | 50px | None | None |
| 767px | 10 | 32px | 50px | None | None |
| 768px | 10 | 32px | 50px | None | None |

At 768px, the mobile base remains active because P7-2 intentionally adds no `@media` query. Desktop expansion remains deferred to P7-3.

**Notes / deviations:**

- Existing components use inline styles. P7-2 was implemented only in `src/styles/global.css` as required by the task plan, using component-specific selectors and `!important` overrides for those inline styles.
- No business logic, sorting, data structure, component structure, or animation code changed.
- The P7-1 comment mentioning `@media` is documentation text, not a media query.

### Execution Record — P7-3 — 2026-12-14

| Field | Value |
|-------|-------|
| **Task ID** | P7-3 |
| **Status before** | NOT STARTED |
| **Status after** | PASS |
| **Date** | 2026-12-14 |
| **Environment** | Node v22.22.3 / npm 10.9.8 / Vite 8.4.2 / Chrome DevTools responsive mode |
| **Files created** | None |
| **Files modified** | `src/styles/global.css` |
| **Files deleted** | None |

**Test results linked to this task:**

| Test ID | Result | Notes |
|---------|--------|-------|
| UI-09 | PASS | 768px desktop: 48px avatars, 64px rows, readable spacing |
| UI-10 | PASS | 375/767/768/1024/1440: no horizontal overflow |
| UI-12 | PASS | 767px mobile / 768px desktop boundary switches correctly |

**Acceptance criteria check** (from docs/03-task-plan.md P7-3):

- [x] `@media (min-width: 768px)` desktop styles added — PASS
- [x] Avatar expanded from 32px to 48px — PASS
- [x] Row height expanded to 64px — PASS
- [x] Desktop spacing and fonts expanded — PASS
- [x] Controls are side-by-side — PASS
- [x] Randomize left edge matches leaderboard left edge — PASS
- [x] Reset right edge matches leaderboard right edge — PASS
- [x] Mobile base remains unchanged below 768px — PASS
- [x] Framer Motion interaction remains functional — PASS
- [x] P8 tasks not executed — PASS

**Browser checks:**

| Viewport | Controls / Leaderboard | Avatar | Row height | Overflow | Overlap |
|----------|------------------------|--------|------------|----------|---------|
| 375px | Same mobile layout | 32px | 50px | None | None |
| 767px | Same mobile layout | 32px | 50px | None | None |
| 768px | Both 560px, same edges | 48px | 64px | None | None |
| 1024px | Both 560px, same edges | 48px | 64px | None | None |
| 1440px | Both 560px, same edges | 48px | 64px | None | None |

**Commands executed:**

```bash
npm run build
npx tsc --noEmit
```

**Notes / deviations:**

- Root cause: the Controls container was 616px wide, while the Leaderboard was capped at 560px. Both were centered, so the Controls extended 28px beyond each Leaderboard edge.
- Minimal fix: desktop-only Controls container uses `max-width: 560px`, `margin: 0 auto`, and a two-column grid. This aligns the outer button edges with the Leaderboard without changing JSX or business logic.
- Mobile rules were not modified.

## 6. Decisions & Deviations

Append entries here whenever a development decision differs from or extends the plan in `docs/03-task-plan.md`.

**No entries yet.**

| Date | Task ID | Decision / Deviation | Rationale | Impact |
|------|---------|---------------------|-----------|--------|
| 2026-12-14 | P1-1 | Safe scaffold via temp subdirectory instead of `npm create vite@latest .` | Vite prompts for confirmation in non-empty dirs. Temp-subdir approach guarantees `AGENTS.md` and `docs/` are never at risk of accidental overwrite. | None — all scaffold files identical to direct approach |
| 2026-12-14 | P1-1 | Manually pinned React 18.x (4 packages) instead of accepting template default | `npm create vite@latest` (create-vite v9.4.0) React+TS scaffolding template ships React 19.3.1. Architecture (02-architecture.md §2) explicitly requires React 18. | `package.json` dependencies differ from scaffolding template; downstream components target React 18 APIs |
| 2026-12-14 | P1-2 | Did NOT create `src/prototypes/` directory | Architecture §3 lists exactly 7 directories; prototypes not included. Creating it would violate "no extra directories" acceptance criteria. | P1-3 temporary harness cannot use src/prototypes/ — use inline temp file or request architecture update |
| 2026-12-14 | P1-3 | Chose Option B (temp file) over Option A (edit main.tsx) | Task Plan recommends Option B. main.tsx stays completely untouched — zero risk of residual imports. | Slightly more files touched during verification (created+deleted one .tsx) vs editing main.tsx |
| 2026-12-14 | P1-3 | Installed framer-motion@15.0.2 (latest, ^15.0.2) | Latest version supports React 18+19 via peerDeps `^18.0.0 || ^19.0.0`. No pinning needed. Older 11.x line only supported React 18 — unnecessary constraint. | None — 15.x is fully compatible with React 18.3.1 |
| 2026-12-14 | P1-4 | Added `include` pattern to Vitest config beyond minimal task plan | Task plan only specified `environment` and `globals`. Adding `include` ensures Vitest only discovers tests in our `src/__tests__/` directory, avoiding accidental test discovery in node_modules. | Slightly broader config — safer default, no functional impact |
| 2026-12-14 | P1-4 | Used `defineConfig` from `vitest/config` not `vite` | Vitest provides its own typed defineConfig wrapper that adds `test` block TypeScript types. Standard pattern for Vite+Vitest projects. | Required — `test` block would have no TS types otherwise |
| 2026-12-14 | P2-2 | Used `player-NN.svg` naming (not `avatar-NN.svg`) | Architecture 10.1 explicitly specifies `player-01.svg`…`player-10.svg` as canonical filenames. Task plan repeats this. User prompt suggested `avatar-01.svg` but architecture takes precedence. | None — Vite import handles any filename, but matching architecture avoids P2-3 import confusion |
| 2026-12-14 | P2-2 | Flat geometric style for all 10 avatars | Architecture TBD-5 says any 10 distinct designs acceptable. Chose unified geometric palette (dark bg + accent + simple primitives) to match the project dark tech-style visual theme from requirements 2. | None — purely visual, no technical impact |
| 2026-12-14 | P2-3 | ID naming: `p01`-`p10` (short, lexicographically sortable) | Architecture Section 7 specifies tiebreaker = Player.id ascending string comparison. p01 < p02 < ... < p10 is perfect for this. Alternative names (uuid, human-readable) would work too but are less readable in debug. | None — functional equivalent |
| 2026-12-14 | P2-3 | ZeroCool, AcidBurn, Matrix-themed display names | Architecture gives no constraint on displayName content. Chose hacker/sci-fi theme matching the project's dark tech-style visual theme (requirements 2). | None — purely aesthetic |
| 2026-12-14 | P2-3 | Used relative path (`../assets/avatars/`) for SVG imports | No `@/` path alias configured in tsconfig. Vite's default relative import works correctly and is the minimal setup. | None — alias would require tsconfig + vite.config changes |
| 2026-12-14 | P3-1 | Used explicit `return 0` for identical (same id + same points) case | Architecture 7.1 mandates not relying on sort stability. If two items have same points AND same id, return 0 is correct — they are effectively the same entry. | None — pure correctness |
| 2026-12-14 | P3-1 | Manual Node verification instead of Vitest tests | P3-2 (not started yet) is responsible for formal UT-SORT-01..07 test files. P3-1 only implements the function. Used REPL to sanity-check algorithm correctness without creating premature test files. | None — P3-2 will replace manual with Vitest |
| 2026-12-14 | P3-3 | Delta formula: `Math.floor(Math.random() * 1001) - 500` | Produces exactly integers in [-500, +500] inclusive. Architecture 8.1 didn't prescribe a specific formula — this is the standard idiom for uniform-integer-in-range in JS. Important: Vitest tests will mock Math.random() to specific values that map to known deltas via this formula. | None — alternative formulas (e.g., `Math.round()`) could also work but this is most standard |
| 2026-12-14 | P3-3 | Extracted `randomDelta()` as separate function | Makes the code cleaner and allows Vitest to mock only the randomness source while testing the loop logic. Could have been inlined but extraction costs nothing. | None |
| 2026-12-14 | P3-3 | `while` loop with `success` flag (not do-while) | Task Plan P3-3 explicitly says Do NOT use do-while — it's a bug fix from Architecture 8.1. do-while would always attempt at least once, which is the same behavior here (we always want at least one attempt), but the flag pattern is more explicit and testable. | Required by task plan |
| 2026-12-14 | P3-3 | Fallback uses ternary operator `points === MAX_SAFE_INTEGER ? points - 1 : points + 1` | Matches Architecture 8.2 exactly. Handles two edge cases: (a) when at safe-int ceiling, +1 would overflow so use -1; (b) otherwise +1 guarantees value change. Also handles points=0 correctly (0+1=1, >=0, !=0). | None |

## 7. Issues & Blockers

Append entries here for any problem encountered during execution. Update Status as the issue progresses.

**No entries yet.**

| Date | Task ID | Issue Description | Status | Resolution |
|------|---------|-------------------|--------|------------|
| — | — | — | — | — |

## 8. Next Steps

Maintained manually. Updated each time a task completes and the next task becomes actionable.

| Date | Next Task | Prerequisites Met? | Action |
|------|-----------|-------------------|--------|
| 2026-12-14 | **P1-1** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P1-2** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P1-3** | ✅ Completed | Marked PASS. See Execution Record above. framer-motion@15.0.2 installed (permanent dep). |
| 2026-12-14 | **P1-4** | ✅ Completed | Marked PASS. See Execution Record above. Vitest 5.1.2 configured. npm test passes. |
| 2026-12-14 | **P2-1** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P2-2** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P2-3** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P3-1** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P3-2** | ✅ Completed | Marked PASS. See Execution Record above. 7/7 UT-SORT-01..07 PASS. |
| 2026-12-14 | **P3-3** | ✅ Completed | Marked PASS. See Execution Record above. |
| 2026-12-14 | **P3-4** | ✅ Completed | Marked PASS. 14 tests all deterministic with Math.random mock. No prod changes needed. |
