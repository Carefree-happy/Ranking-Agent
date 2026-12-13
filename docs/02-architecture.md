# Architecture: React Ranking Demo

## 1. Architecture Goals and Constraints

### 1.1 Goals

- Implement a static TOP 10 leaderboard with Framer Motion animations and responsive layout.
- Keep code simple and maintainable. No over-engineering for a 10-row demo.
- Separate concerns: data, logic, UI components, styles, and animation.

### 1.2 Constraints (Confirmed)

| ID | Constraint | Source |
|----|-----------|--------|
| C-1 | Tech stack: React + TypeScript + Vite + CSS + Framer Motion + npm | AGENTS.md L23-28 |
| C-2 | React function components + Hooks | AGENTS.md L199-200 |
| C-3 | Explicit TypeScript interfaces/types | AGENTS.md L201 |
| C-4 | Data / components / animation logic separated | AGENTS.md L202 |
| C-5 | Stable React keys (Player.id, never array index) | AGENTS.md L203, FR-3.3 |
| C-6 | No unnecessary third-party dependencies | AGENTS.md L32 |
| C-7 | No backend, no persistence, page refresh resets state | Out of Scope, FR-3.2 |
| C-8 | Exactly 10 hard-coded mock players | 4.2 |
| C-9 | Rank computed dynamically from points. No stored rank field | FR-3.1 |
| C-10 | Responsive breakpoint: ≥768px desktop / <768px mobile | UI-3 |

## 2. Tech Stack and Data Flow

### 2.1 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Build | Vite | Dev server, production build, module bundling |
| UI Library | React 18 | Function components + Hooks |
| Language | TypeScript | Static typing |
| Styling | Plain CSS | Mobile-first responsive layout, dark theme |
| Animation | Framer Motion | Digital spring, row layout animation, stagger entry |
| Package | npm | Dependency management |

### 2.2 Data Flow

```
initialPlayers.ts (hard-coded)
        │
        ▼
App.tsx ── useState<Player[]> ──────────────────────────┐
        │                                                │
        │  randomizePoints() → new Player[]             │
        │  resetToInitial()  → initialPlayers           │
        │                                                │
        ▼                                                │
  sortByPoints(players) → sorted Player[] (computed each render)
        │                                                │
        ├──▶ LeaderboardControls (receives callbacks)   │
        ├──▶ LeaderboardHeader (page title only)        │
        └──▶ Leaderboard                                │
                 └──▶ LeaderboardRow × 10 (receives sorted rows)
                          └──▶ motion.li layout + useAnimatedPoints() Hook (AN-1)
                                                        │
                                                        ▼
                                                 React re-render
                                                 (layout animation plays)
```

Key property: rank number for each row is `index + 1` of the sorted array — never stored on Player.

## 3. Directory Structure

```
demo-prod/
├── AGENTS.md
├── docs/
│   ├── 01-requirements.md
│   └── 02-architecture.md              ← THIS FILE
├── src/                                ← Created during implementation
│   ├── main.tsx                        ← Vite entry, ReactDOM.createRoot
│   ├── App.tsx                         ← Root: useState, sort, control callbacks
│   ├── types/
│   │   └── player.ts                   ← Player interface
│   ├── data/
│   │   └── initialPlayers.ts           ← 10 hard-coded Player objects
│   ├── hooks/
│   │   └── useAnimatedPoints.ts        ← AN-1 Hook: conditional spring animation on points change
│   └── utils/
│       ├── sorting.ts                  ← sortByPoints() — pure function
│       └── pointAdjustment.ts          ← randomizePoints() — non-mutating utility (uses Math.random(), not a pure function)
│   ├── components/
│   │   ├── LeaderboardHeader.tsx       ← Page title only
│   │   ├── Leaderboard.tsx             ← Row list (all 10) + AN-3 stagger entry
│   │   ├── LeaderboardRow.tsx          ← motion.li + useAnimatedPoints() + rank-based styling
│   │   └── LeaderboardControls.tsx     ← Randomize + Reset buttons
│   ├── assets/
│   │   └── avatars/                    ← 10 SVG avatar files
│   │       ├── player-01.svg
│   │       └── ... player-10.svg
│   └── styles/
│       └── global.css                  ← CSS variables, responsive, dark theme
└── package.json                        ← Created during vite init
```

## 4. Type Definitions

```typescript
// src/types/player.ts

export interface Player {
  id: string;
  displayName: string;
  points: number;   // Non-negative safe integer (0 ≤ points ≤ Number.MAX_SAFE_INTEGER). No decimals. No NaN.
  avatar: string;    // import-compiled URL, e.g., "/assets/player-01-abc123.svg"
}
```

No additional fields required. `rank` is intentionally excluded — it is computed at render time as `index + 1` of the sorted array (per FR-3.1).

## 5. Components

### 5.1 Component Tree

```
App.tsx
├── LeaderboardHeader
│   └── (Page title only — no row rendering)
├── LeaderboardControls
│   ├── <button>Randomize</button>
│   └── <button>Reset</button>
└── Leaderboard
    └── motion.ul
        └── LeaderboardRow × 10
            ├── Rank number (1–10)
            ├── Avatar (<img>)
            ├── Display name
            ├── Points (with AN-1 conditional animation)
            └── Rank-based styling (rank ≤ 3 → distinct visual; rank > 3 → normal)
```

### 5.2 Component Responsibilities

| Component | Props (Input) | Output | Responsibilities | Maps To |
|-----------|--------------|--------|------------------|---------|
| **App** | — | State provider | Hold unsorted `Player[]` in useState. Compute `sortByPoints(players)` each render. Pass sorted array and callbacks down. Call `randomizePoints()` and `resetToInitial()`. Never store a sorted copy — sorting is a derived value. | FR-3, FR-2 |
| **LeaderboardHeader** | *(none)* | JSX | Render page title only. Does not render any player rows. Top 3 visual treatment is handled by LeaderboardRow's rank-based styling. | UI-4 (title) |
| **Leaderboard** | `rows: Player[]` | JSX | Render `<motion.ul>` containing all 10 rows via `.map()`. **Owns the React key**: `rows.map((player, i) => <LeaderboardRow key={player.id} player={player} rank={i + 1} />)`. Apply AN-3 stagger entry animation via variants. The `key={player.id}` is placed here (at the map site), not inside LeaderboardRow — React keys belong on the element that `.map()` creates, not inside a child component. | AN-3, FR-1.1, FR-3.3 |
| **LeaderboardRow** | `player: Player`, `rank: number` | JSX | Single row: rank number, avatar img, display name, points number. Wrap in `<motion.li layout>` for AN-2. Call `useAnimatedPoints(player.points)` Hook (Section 9.1) to get the animated points display — AN-1 behavior (increase → spring count-up; decrease / equal → instant update) is fully encapsulated inside that Hook. Apply rank-based CSS class: rank ≤ 3 → distinct visual (accent color, badge, etc.); rank > 3 → normal. Does **not** accept or set its own React key — key is provided by the parent map. | FR-1.2/1.3/1.4/1.5, AN-1, AN-2 |
| **LeaderboardControls** | `onRandomize`, `onReset` | JSX | Two buttons: Randomize and Reset. Wire click handlers. | FR-2.1/2.3 |

## 6. State Management

### 6.1 Choice: Single useState in App.tsx

```typescript
// App.tsx (pseudo-code)
const [players, setPlayers] = useState<Player[]>(initialPlayers);
```

**Reasoning:**
- 10 entities. No nested state. No cross-component state sharing beyond parent → children props.
- useReducer would add complexity with zero benefit at this scale.
- Zustand/Jotai/Redux are explicitly prohibited by "no unnecessary dependencies" (C-6).

### 6.2 Computed Values (No Additional State)

| Value | How Derived | Why Not Stored |
|-------|------------|----------------|
| Sorted order | `sortByPoints(players)` each render | FR-3.1 — rank is derived, never stored |
| Rank number | `index + 1` of sorted array | Same as above |

### 6.3 State Update Callbacks

```typescript
// Randomize
const handleRandomize = () => {
  setPlayers(prev => randomizePoints(prev));
};

// Reset
const handleReset = () => {
  setPlayers(initialPlayers);
};
```

Both are **immutable state updates** — React useState callbacks expect a new reference, which both provide:
- `setPlayers(prev => randomizePoints(prev))` — `randomizePoints` returns a new Player[] (non-mutating utility, confirmed not a pure function due to Math.random(), but it does not mutate its input).
- `setPlayers(initialPlayers)` — replaces state with the original array reference (immutable because initialPlayers itself is never mutated).

## 7. Sort Algorithm

**File:** `src/utils/sorting.ts`
**Function:** `sortByPoints(players: Player[]): Player[]`

```
Input: Player[]
Process:
  1. Copy array (immutable — no mutation of input)
  2. Primary sort: points descending (b.points - a.points)
  3. Tiebreaker: Player.id ascending — explicit string lexicographic
     comparison (guaranteed deterministic because ids are unique and immutable)
Output: NEW sorted Player[]
```

**Pseudo-code:**
```
function sortByPoints(players):
  copy = [...players]
  copy.sort((a, b) => {
    if b.points !== a.points → return b.points - a.points
    if a.id < b.id → return -1                 // string lexicographic
    if a.id > b.id → return 1
    return 0                                    // unreachable: ids are unique
  })
  return copy
```

### 7.1 Tiebreaker Rationale

| Option | Stability | Chosen? |
|--------|-----------|---------|
| id ascending (explicit `<` `>` string compare) | ✅ Always same result for same input | ✅ |
| id ascending (localeCompare) | ✅ Also stable | ❌ `<` `>` is more explicit, no locale edge cases |
| displayName alphabetical | ✅ | ❌ id is simpler, more obviously stable |
| first-in original array | ❌ Original order is lost after first randomize | ❌ |
| Math.random() | ❌ Never stable | ❌ |

**Decision:** Player.id ascending via explicit `<` / `>` string comparison.

### 7.2 Requirement Trace

| Requirement | How Satisfied |
|-------------|---------------|
| FR-1.2 (tie stability) | Tiebreaker is deterministic explicit string `<`/`>` comparison |
| FR-3.1 (no stored rank) | sortByPoints produces sorted array each render |
| AC-4 (rank is computed) | Same as above |
| AC-15 (tie stability testable) | sortByPoints is a pure function — call it 5+ times manually with tied inputs, verify same output |

## 8. Random Point Adjustment Algorithm

**File:** `src/utils/pointAdjustment.ts`
**Function:** `randomizePoints(players: Player[]): Player[]`

### 8.1 Algorithm Steps (Bug Fixed)

Bug fixed: the original `do-while` exits when `attempt = 100`, potentially with a valid candidate found on the 100th try. But `if attempt >= MAX_ATTEMPTS` then incorrectly applied fallback anyway — overwriting a valid result. The fix uses a `success` flag so fallback runs **only** when all tries genuinely failed.

```
For each player in players:
  MAX_ATTEMPTS ← 100                    // defensive cap
  attempts ← 0
  success ← false
  candidate ← 0

  while attempts < MAX_ATTEMPTS AND NOT success:
    delta ← random integer in [-500, +500]
    candidate ← player.points + delta
    attempts ← attempts + 1
    if Number.isSafeInteger(candidate) AND candidate !== player.points AND candidate >= 0:
      success ← true                    // valid result found — exit cleanly

  if NOT success:                        // all MAX_ATTEMPTS tries failed
    if player.points === Number.MAX_SAFE_INTEGER:
      candidate ← player.points - 1    // force change: MAX → MAX-1
    else:
      candidate ← player.points + 1    // force change: N → N+1

  result[player] ← new Player { ...player, points: candidate }
```

Guarantee: on `success`, the retry loop returns the valid `candidate` as-is. Fallback runs **exclusively** when `success` remained false through all MAX_ATTEMPTS tries.

**Numeric safety:** Player.points is constrained to `0 ≤ points ≤ Number.MAX_SAFE_INTEGER`. The retry loop checks `Number.isSafeInteger(candidate)` in addition to value-change and non-negativity. The fallback handles the upper bound explicitly: when `player.points === Number.MAX_SAFE_INTEGER`, it subtracts 1 instead of adding 1, keeping within safe range. Delta range [-500, +500] never produces fractional values since both operands are integers.

### 8.2 Parameters

| Parameter | Value | Reason |
|-----------|-------|--------|
| Delta range | [-500, +500] | Confirmed design decision |
| MAX_ATTEMPTS | 100 | Failure conditions (any causes a retry): (a) `candidate === player.points` (no change, e.g., delta = 0), (b) `candidate < 0` (negative result), (c) `!Number.isSafeInteger(candidate)` (outside safe integer range). The loop retries up to 100 times. With delta ∈ [-500, +500] and typical scores, the retry almost always finds a valid candidate on the first few attempts |
| Fallback when stuck | `points === MAX_SAFE_INTEGER ? points - 1 : points + 1` | Guarantees (a) value changes (b) stays ≥ 0 (c) result remains within safe integer range, including the upper-bound edge case |

### 8.3 Why Retry + Fallback Instead of Clamp

| Approach | Value changes? | Value ≥ 0? | Satisfies FR-2.1? |
|----------|---------------|------------|-------------------|
| Clamp (old approach) | ❌ If delta = 0 or clamps same as before | ✅ | ❌ Fails "value must differ" |
| Retry loop + fallback | ✅ Always | ✅ Always | ✅ |

### 8.4 Requirement Trace

| Requirement | How Satisfied |
|-------------|---------------|
| FR-2.1 | Retry loop enforces both "changes" and "≥ 0"; fallback guarantees termination |
| FR-2.2 | App stores unsorted players in useState. After Randomize updates state, React re-renders and `sortByPoints(players)` automatically derives the new sorted order — no explicit sort call needed |
| AC-3 | Every player's points differ after randomize |
| AC-14 | No negative values possible |

## 9. Animation Implementations

All animations use **Framer Motion**.

### 9.1 AN-1: Point Value Conditional Increment

| Aspect | Decision |
|--------|----------|
| Animation target | The numeric display of `points` |
| Product behavior (confirmed) | See below — 4 rules, no ambiguity |
| Technical implementation | **Implementation stage TBD** — exact Hook combination must be validated via minimal prototype before coding |
| Duration / easing | Spring default (can tune during implementation) |

#### Confirmed Product Behavior

These 4 rules are the **only confirmed part** of AN-1. The architecture does not prescribe a specific Hook combination — it only prescribes the behavior that must result.

| # | Rule | Detail |
|---|------|--------|
| 1 | **Initial mount: no count-up animation** | First render shows the actual points value directly. No spring animation from 0 to the initial points. No visual "loading" or "counting up" on page load. |
| 2 | **Points increase → spring count-up** | When a player's points become strictly greater than before, the number animates smoothly upward with a spring feel. |
| 3 | **Points decrease → instant, no animation** | When a player's points become less than before, the number updates silently and immediately. No downward count animation, no spring, no fade. |
| 4 | **Points unchanged → instant, no animation** | Defensive rule (should not occur per FR-2.1). If it does happen, no animation plays. |

**Why useEffect, not render-phase logic?**

React renders are pure. Updating a Motion Value during render (even if the change is imperceptible) violates React's rendering contract and can cause subtle issues under Strict Mode (which double-invokes renders in dev). useEffect is the correct place for side effects that respond to prop changes.

#### Implementation Precondition: Must Validate First

Framer Motion's `useSpring` can be initialized with a prop value (e.g. `useSpring(player.points)`). This is convenient but introduces an **unverified question**: does `useSpring` auto-track prop changes internally, or does it only bind to the initial value? The answer determines whether a given Hook combination will work correctly.

A minimal isolated prototype component must be written and run **before** any real `useAnimatedPoints` Hook or LeaderboardRow implementation. The prototype should use a simple `<input type="number">` or button to change points values and render the animated display. **All 7 test cases below must pass** before the Hook's final implementation can be determined.

#### 7 Required Prototype Test Cases

These are concrete scenario-based tests. Each specifies exact input and expected behavior:

| # | Scenario | Input | Expected Behavior |
|---|----------|-------|-------------------|
| T-1 | Initial mount with non-zero points | `points = 1000` | Display shows `1000` directly. **No spring animation from 0 → 1000**. No visual "loading" effect. |
| T-2 | Points increase | `1000 → 1200` | Number animates upward from 1000 to 1200 with a smooth spring feel. |
| T-3 | Points decrease | `1200 → 900` | Display snaps instantly to `900`. **No downward animation, no spring, no fade**. |
| T-4 | Points unchanged | `900 → 900` | No animation. Display stays at 900. |
| T-5 | Rapid successive increases | 3+ quick clicks, each +100 | Each increment responds. Final display shows the **latest** value, not a lagging intermediate. Spring animations may queue or interrupt — either is acceptable as long as the final value is correct. |
| T-6 | Rapid increase then decrease | Click +100 quickly, then immediately click -300 | Final display must be the **decreased value**, shown **instantly** (no residual spring animation from the increase tries to complete). |
| T-7 | React Strict Mode | Run dev server (Strict Mode enabled), trigger T-1 through T-6 | No extra initial animation. No duplicate animations. No console errors related to double-invocation. |

#### Technical Risks to Validate (if tests T-1..T-7 fail)

| # | Risk | If it occurs | Mitigation |
|---|------|-------------|------------|
| R-1 | `useSpring` auto-tracks prop changes internally | Two competing drivers cause unpredictable behavior | Restructure to use a detached source MotionValue layer |
| R-2 | `.jump()` initialization during render phase | React warns or behavior is non-deterministic under Strict Mode | Move all Motion Value writes to `useEffect(() => {}, [])` mount phase only |
| R-3 | Final value lags behind actual points | Animation queue doesn't clear correctly | May need to `.jump()` before each new `.set()`, or cancel the previous animation |

**Gate condition:** The architecture prescribes product behavior (T-1 through T-7 must all pass), but does not prescribe *how* to wire the Hooks. Only after the prototype proves a specific Hook combination works for all 7 test cases can `useAnimatedPoints`'s implementation be finalized.

**Requirement trace:** AN-1, AC-5.

### 9.2 AN-2: Row Position Shift (Layout Animation)

| Aspect | Decision |
|--------|----------|
| Animation target | Row position within the list |
| API | `<motion.li layout>` inside LeaderboardRow, with `key={player.id}` on the Leaderboard parent's `.map()` |
| How it works | Framer Motion's `layout` prop auto-detects DOM position changes and animates the transform from old to new position |
| No manual work needed | Layout animation is declarative — no imperative code to trigger it |

**Why Player.id as key?** React must recognize the same DOM element between renders. If we used array index, the element at index 0 after sort would be a *different player* than the element previously at index 0 — React would unmount/mount, destroying the animation. Player.id is stable, so the same `<motion.li>` element persists and Framer Motion tracks its move.

**Requirement trace:** AN-2, FR-3.3, AC-6, AC-16.

### 9.3 AN-3: Sequential Initial Entry

| Aspect | Decision |
|--------|----------|
| Trigger | Page first load only |
| API | Framer Motion **Variants** + `staggerChildren` |
| Direction | Fade + translate downward (from above into position) |
| Stagger interval | 80ms per row |
| Easing | easeOut or spring |
| Re-trigger guard | Architecture constraint: Leaderboard container must stay mounted. Randomize / Reset change only child `points` props and render order — they must NOT cause the Leaderboard container to unmount / remount. `initial="hidden"` and `animate="visible"` props on `<motion.ul>` stay constant. Stable Player.id keys help Framer Motion recognize persistent rows |

**Pseudo-structure:**
```
// Leaderboard.tsx — renders motion.ul + map + key ownership
const containerVariants = {
  hidden: {},
  visible: { staggerChildren: 0.08 }
}

// In JSX (Leaderboard component):
// <motion.ul
//   initial="hidden"
//   animate="visible"
//   variants={containerVariants}
// >
//   {sortedRows.map((player, i) => (
//     <LeaderboardRow
//       key={player.id}
//       player={player}
//       rank={i + 1}
//     />
//   ))}
// </motion.ul>

// LeaderboardRow.tsx — internal motion.li with row variants
const rowVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 }
}

// In JSX (LeaderboardRow component):
// <motion.li layout variants={rowVariants}>
//   rank badge + avatar + name + points
// </motion.li>
```
**Why Randomize doesn't re-trigger AN-3:**

Randomize and Reset only change the `points` prop values on existing Player objects and the render order of `<motion.li>` children. **Architecture responsibility**: do not place state that Randomize/Reset would mutate above the Leaderboard container (e.g., a conditional render key that changes on action would force remount and break AN-3). The parent `<motion.ul>` keeps the same `initial` and `animate` props throughout its lifetime.

**Requirement trace:** AN-3, AC-13.

### 9.4 Animation Summary

| Animation | File | Framer Motion API | Key Mechanism |
|-----------|------|-------------------|---------------|
| AN-1 points increment | LeaderboardRow → `useAnimatedPoints` Hook | Implementation TBD (see Section 9.1) | Confirmed: increase → spring animate; decrease / equal → instant update. Behavior fully encapsulated inside the Hook. |
| AN-2 row move | LeaderboardRow | motion.li + layout prop | Auto-tracked via Player.id key |
| AN-3 entry | Leaderboard | variants + staggerChildren | Sequential delay, one-time on mount only |

## 10. Avatar Assets

### 10.1 Format

- **Local SVG static files** (10 files)
- Location: `src/assets/avatars/player-01.svg` through `player-10.svg`
- **Import convention**: `initialPlayers.ts` imports each SVG via Vite's static asset import. At build time Vite resolves each import to a hashed URL (e.g., `/assets/player-01-abc123.svg`). The `avatar` field on Player stores this compiled URL string.
- No public-folder paths used anywhere — single consistent import-based approach

### 10.2 Why Local SVG Instead of Remote URL

| Factor | Local SVG | Remote URL |
|--------|-----------|------------|
| Network dependency | ❌ None | ✅ Required at runtime |
| Broken image risk | ❌ Zero remote dependency. Local asset path errors or missing files can still fail to load | ✅ If URL fails or network unavailable |
| Build output | Vite emits each SVG as an independent hashed file (e.g., `/assets/player-01-abc123.svg`) referenced by the compiled import URL | External request per avatar |
| Implementation | Import each SVG in initialPlayers.ts | Fetch + error handling |
| OQ-7 resolution | ✅ | ✅ |

### 10.3 Requirement Trace

| Requirement | How Satisfied |
|-------------|---------------|
| FR-1.5 | Avatar renders via `<img src={player.avatar}>` |
| 4.1 Player Entity | avatar field exists on every Player |
| AC-12 | All 10 rows have avatars, no broken images |

## 11. Responsive Layout

### 11.1 Strategy: Mobile-First

Base CSS targets mobile (`<768px)`. Desktop overrides via `@media (min-width: 768px)`.

### 11.2 Breakpoint

| Breakpoint | Value | Source |
|------------|-------|--------|
| Mobile | < 768px | UI-3 |
| Desktop | ≥ 768px | UI-3 |

### 11.3 Element-by-Element

| Element | Mobile (< 768px) | Desktop (≥ 768px) |
|---------|------------------|-------------------|
| Avatar | 32px × 32px | 48px × 48px |
| Row height | Compact (~48px) | Comfortable (~64px) |
| Spacing | Tight padding | Generous padding |
| Top 3 visual | Compact badge | Larger card with accent glow |
| Font sizes | Smaller | Larger |

### 11.4 CSS Variables

`--breakpoint-mobile` intentionally excluded: CSS custom properties cannot be used inside `@media` queries (browser limitation). The breakpoint value `768px` appears as a literal in media queries throughout the stylesheet.

```css
:root {
  --avatar-size-sm: 32px;
  --avatar-size-lg: 48px;
  --row-height-sm: 48px;
  --row-height-lg: 64px;
  --bg-primary: #0d1117;          /* dark background — TBD exact value */
  --accent-gold: #ffd700;         /* rank 1 — TBD exact value */
  --accent-silver: #c0c0c0;       /* rank 2 — TBD exact value */
  --accent-bronze: #cd7f32;       /* rank 3 — TBD exact value */
}
```

Color values marked TBD — specific hex can be tuned during implementation (OQ-2).

### 11.5 Requirement Trace

| Requirement | How Satisfied |
|-------------|---------------|
| UI-3 | Breakpoint 768px defined |
| AC-8 / AC-9 | Layout tested at both widths |
| AGENTS.md L207 | Supports desktop and mobile |

## 12. Key Design Decisions and Rationale

| # | Decision | Alternatives Considered | Rationale |
|---|----------|----------------------|-----------|
| D-1 | Single useState in App.tsx | useReducer, Context, external state | 10 rows. No complex state graph. useState is sufficient and simplest. |
| D-2 | sortByPoints as pure utility | Inline sort in JSX, component-level hook | Pure function testable in isolation → satisfies AC-15 "via code or test harness" |
| D-3 | Retry loop (while + success flag) + fallback for randomize | Clamp-to-zero, single-pass, do-while | Clamp violates "value must differ" (FR-2.1). Single-pass can produce same value. Original do-while had a boundary bug (100th success incorrectly overwritten). While + success flag guarantees both correctness and termination. Fallback prevents infinite loop. |
| D-4 | Player.id as React key | Array index | Index breaks AN-2 row tracking (same DOM element needed to animate move). Player.id is the only stable row identifier. |
| D-5 | Framer Motion layout prop | Manual position tracking with CSS transforms | layout prop is declarative, auto-detects DOM changes, 0 imperative code. |
| D-6 | Local SVG avatars | Remote URL, emoji, generated | Zero network dependency. No reliance on remote image service availability. Simple static asset. Note: local path errors or missing files can still fail to load — "never fails" would be inaccurate |
| D-7 | Variants + stagger for AN-3 | Individual setTimeout per row, key-based entry | staggerChildren is Framer Motion's intended API for sequential entry. Variants are declarative. |
| D-8 | Mobile-first CSS | Desktop-first | Mobile-first requires fewer overrides. Industry best practice. |

## 13. Requirement Traceability Matrix

### 13.1 Functional Requirements

| FR ID | Architecture Coverage |
|-------|----------------------|
| FR-1.1 (exactly 10 rows) | `initialPlayers.ts` hard-codes 10 entries |
| FR-1.2 (sorted descending + tie stable) | Section 7 Sort Algorithm |
| FR-1.3 (rank number shown) | `index + 1` in LeaderboardRow |
| FR-1.4 (Top 3 distinct) | LeaderboardRow applies rank-based styling (rank ≤ 3 → distinct visual class) |
| FR-1.5 (avatar per row) | LeaderboardRow renders `<img src={player.avatar}>` |
| FR-2.1 (every player changes, ≥ 0, re-generate) | Section 8 Random Adjustment |
| FR-2.2 (auto re-sort after adjust) | App stores raw `players` in useState; every render computes `sortByPoints(players)` as a derived value. No explicit sort call after Randomize/Reset — sorting happens automatically on the next render whenever state changes |
| FR-2.3 (reset to initial) | `setPlayers(initialPlayers)` |
| FR-2.4 (controls on desktop + mobile) | Responsive CSS |
| FR-2.5 (never < 0 + safe integer) | Section 8 retry loop checks `candidate >= 0` + `Number.isSafeInteger(candidate)`, fallback also guarantees both |
| FR-3.1 (rank derived from points) | sortByPoints + `index + 1` |
| FR-3.2 (no persistence) | Nothing writes to localStorage/sessionStorage |
| FR-3.3 (stable Player.id key) | Leaderboard places `key={player.id}` on each LeaderboardRow via `.map()` — key ownership belongs to the parent doing the mapping |

### 13.2 Acceptance Criteria

| AC ID | Architecture Coverage |
|-------|----------------------|
| AC-1 | sortByPoints + Leaderboard renders all 10 rows |
| AC-2 | LeaderboardRow applies rank-based styling for rank ≤ 3 |
| AC-3 | randomizePoints produces changed values (Section 8 bug-fixed algorithm) |
| AC-4 | sortByPoints is called on every render from App.tsx |
| AC-5 | AN-1: confirmed product behavior — increase / decrease / equal trigger different responses (Section 9.1 Rule 1-4). Implementation Hook combination is TBD and must be prototype-validated first |
| AC-6 | `key={player.id}` at Leaderboard map site + `<motion.li layout>` in Row |
| AC-7 | Reset sets players to initialPlayers |
| AC-8 / AC-9 | Responsive breakpoint 768px |
| AC-10 | No persistence layer |
| AC-11 | Runtime verification during implementation and testing — architecture design does not claim to guarantee absence of console errors |
| AC-12 | Avatar field present on all Players |
| AC-13 | AN-3 stagger variants |
| AC-14 | Section 8 retry + fallback |
| AC-15 | sortByPoints is a pure function → testable independently |
| AC-16 | `key={player.id}` placed on LeaderboardRow by Leaderboard's `.map()` |

### 13.3 Animation Requirements

| AN ID | Architecture Section |
|-------|----------------------|
| AN-1 | 9.1 Point Value Conditional Increment |
| AN-2 | 9.2 Row Position Shift |
| AN-3 | 9.3 Sequential Initial Entry |

## 14. Remaining TBD (Deferred to Implementation)

| ID | Item | Why Deferred | Can Change Without Breaking Architecture? |
|----|------|-------------|------------------------------------------|
| TBD-1 | Exact color palette hex values (bg, gold/silver/bronze accents) | Pure CSS values, no structural impact | ✅ Yes |
| TBD-2 | Exact AN-1 animation spring duration / damping / overall timing | Tuning refinement for spring feel and timing; AN-3 staggerChildren = 0.08 (80ms per row) is already confirmed in Section 9.3 | ✅ Yes |
| TBD-3 | Top 3 badge exact shape / CSS styling (border radius, shadow, font size) | Direction confirmed: rank badge + accent color. Only CSS visual polish left to implement | ✅ Yes |
| TBD-4 | Randomize button label text ("Randomize" / "Shuffle" / etc.) | Copy, not structure | ✅ Yes |
| TBD-5 | Avatar image designs (what they actually look like) | Asset content, not format | ✅ Yes |

None of these TBD items affect type definitions, function signatures, or component props — they are purely implementation refinements.

### Architecture Constraints (Cannot Change)

The following are **confirmed architecture decisions** that implementation must respect. They are NOT TBD — changing any of them requires updating this document first:

| Area | Constraint | Source |
|------|-----------|--------|
| Product behavior | All confirmed product behavior (FR-1.x through FR-3.x, AN-1/2/3) must be satisfied | Section 13 traceability matrix |
| Data model | Player interface (Section 4). `points` is Non-negative safe integer (0 ≤ points ≤ Number.MAX_SAFE_INTEGER). No stored `rank` field | Section 4 |
| Component boundaries | Leaderboard owns `motion.ul` + map + key. LeaderboardRow owns `motion.li layout` + rank CSS + calls `useAnimatedPoints`. No cross-boundary leakage | Section 5.2 |
| State management | Single `useState<Player[]>` in App.tsx. Raw state stored; sorted order derived each render. No external state libraries | Section 6 |
| Sort algorithm | `sortByPoints()` pure function: descending by points, stable tie by Player.id `<`/`>` lexicographic comparison | Section 7 |
| Randomize algorithm | `randomizePoints()` retry loop (success flag + MAX_ATTEMPTS = 100) + safe-integer-aware fallback. Ensures every player changes and points ≥ 0 | Section 8 |
| AN-1 | Product behavior confirmed (T-1 through T-7 above). **Hook implementation is TBD** — must pass prototype validation first | Section 9.1 |
| AN-2 | `motion.li layout` + stable Player.id React key for position tracking | Section 9.2 |
| AN-3 | `motion.ul` parent variants + `staggerChildren: 0.08`. Leaderboard container must stay mounted through Randomize/Reset — no remount allowed | Section 9.3 |
| No extra dependencies | No additional animation libraries, state management, or utility libraries beyond Framer Motion | AGENTS.md C-10 |
