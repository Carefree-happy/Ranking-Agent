# Requirements: React Ranking Demo

## 1. Project Overview

**Project Name:** React Ranking Demo

**Background:**
A static React ranking application built as a learning exercise for VSCode + Trae VSCode Extension AI-assisted development workflow.

**Goal:**
Build a fictional user points leaderboard (TOP 10) that demonstrates React component patterns, Framer Motion animations, and responsive layout, while serving as a hands-on vehicle for learning AI-assisted development.

**Primary Learning Objective:**
Understand the documentation-driven development workflow with AI assistance. Code generation is secondary to understanding how to instruct, scope, review, and verify.

## 2. Product Scope

### In Scope

- Display a TOP 10 fictional user points leaderboard
- Rank users by points in descending order
- Provide interactive controls: randomize points, re-sort, reset data
- Animate point value increases
- Animate row position changes when ranking shifts
- Three podium positions (Top 3) with distinct visual treatment
- Dark tech-style visual theme
- Responsive layout for desktop and mobile

### Out of Scope

- No backend server or database connection
- No user authentication or real user data
- No data persistence across page reloads (reset is expected)
- No editing individual player data via UI (randomize only)
- No pagination beyond TOP 10
- No search, filter, or category switching

## 3. Functional Requirements

### FR-1 Leaderboard Display

| ID | Requirement | Verification |
|----|-------------|--------------|
| FR-1.1 | The app displays exactly 10 ranked Player entries | Visually confirm 10 rows render |
| FR-1.2 | Players are sorted by points in descending order. When points are tied, a stable secondary sort rule is applied to prevent rank flickering between refreshes | Verify row 1 has highest points, row 10 has lowest; force a tie and confirm consistent ordering |
| FR-1.3 | Ranking numbers (1–10) are shown alongside each row | Confirm all 10 rows display their rank number |
| FR-1.4 | Top 3 rows render with a distinct visual treatment from rows 4–10 | Visually compare Top 3 vs. bottom 7 rows |
| FR-1.5 | Each row displays the player's avatar | Visually confirm avatar image renders for all 10 rows |

### FR-2 Interactive Controls

| ID | Requirement | Verification |
|----|-------------|--------------|
| FR-2.1 | A control triggers random point adjustments across every player. After each adjustment, every player's final points value must differ from their pre-adjustment value, and must never be below 0. If a generated result would leave a player unchanged or below 0, re-generate that player's delta | Click the control and observe all 10 point values change to new values different from their previous values, none below 0 |
| FR-2.2 | After random point adjustment, rows automatically re-sort by new points (descending, with stable tie-breaking) | Confirm row order updates after adjustment |
| FR-2.3 | A control resets all data to the initial mock values | Click reset and verify all points/order match original |
| FR-2.4 | All controls are reachable and functional on both desktop and mobile | Test controls at both viewport sizes |
| FR-2.5 | Player points must never drop below 0 after random adjustment | Trigger multiple random adjusts, verify no points go negative |

### FR-3 State

| ID | Requirement | Verification |
|----|-------------|--------------|
| FR-3.1 | Rank number is computed dynamically from point values via sort. Rank is never stored as a separate field — changing points alone must change ranks | Temporarily swap two players' points; verify their ranks swap accordingly without any explicit rank update |
| FR-3.2 | No data persists after page refresh | Refresh and confirm initial mock data is restored |
| FR-3.3 | Rows are identified by stable Player id. The UI must not use array index as a React key | Inspect React DevTools or source — keys should be player ids, not indices |

## 4. Data Requirements

### 4.1 Player Entity

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | ✅ | Unique stable identifier for each player. Used as React key and for tracking row identity across re-sorts |
| displayName | string | ✅ | Player display name shown in leaderboard |
| points | number | ✅ | Non-negative integer points value used for ranking. Must be ≥ 0 |
| avatar | string (resource path or URL) | ✅ | Player avatar image. 10 mock players must all have avatar data |

Additional player fields may be added during architecture design if justified, but none are required by confirmed requirements.

### 4.2 Mock Data

- Exactly 10 Player objects are loaded at application start.
- Every Player has all 4 required fields populated, including avatar.
- Points values are non-negative integers (≥ 0).
- Initial mock data is hard-coded in the application source (no external file or fetch).
- Random adjustment: each randomize action changes every player's points by a random delta. The delta must produce a result that (a) differs from the player's current points and (b) is ≥ 0. If the generated delta would violate either condition, re-generate that player's delta.
- Sorting is descending by points, with a stable secondary rule applied when points are tied (TBD during architecture).

## 5. UI/UX Requirements

### 5.1 Layout

| ID | Requirement |
|----|-------------|
| UI-1 | Leaderboard is the primary content of the page |
| UI-2 | Control buttons are visible and accessible |
| UI-3 | Responsive breakpoint: desktop viewport (≥768px) and mobile viewport (<768px) |
| UI-4 | Top 3 podium positions have a distinct visual treatment (e.g., larger card, accent color, badge) |

### 5.2 Visual Theme

| ID | Requirement |
|----|-------------|
| UI-5 | Dark tech-style theme — dark background, high-contrast accents |
| UI-6 | Text remains readable against the dark background |
| UI-7 | Rank numbers 1, 2, 3 use accent colors distinct from ranks 4–10 |

> **TBD:** Exact color palette (primary background hex, accent colors, rank-specific colors) is not yet defined and will be finalized during architecture or implementation phase.

## 6. Animation Requirements

Animations use Framer Motion.

| ID | Animation | Trigger | Expected Effect |
|----|-----------|---------|-----------------|
| AN-1 | Point value increment | When a player's points **increase** | Number animates smoothly from old value to new value. **Does not play when points decrease** |
| AN-2 | Row position shift | When ranking order changes after randomize or sort | Rows slide/move to their new positions with a smooth transition. The animation tracks each row's Player id so the same player visually moves rather than a new element appearing in its place |
| AN-3 | Initial entry | On first page load (mandatory) | All 10 leaderboard rows animate in sequentially with a fade or slide effect, one after another |

> **TBD:** Exact animation duration, easing curves, sequential interval, and entry direction are not yet defined and will be finalized during architecture or implementation phase.

## 7. Acceptance Criteria

All criteria must pass for the task to be considered complete.

| ID | Criterion | How to Verify |
|----|-----------|---------------|
| AC-1 | App renders TOP 10 players sorted by descending points | Open app and inspect row order |
| AC-2 | Top 3 rows are visually distinct from rows 4–10 | Visual inspection |
| AC-3 | Clicking "Randomize" changes point values of all 10 players and re-orders rows | Click control, observe all point values change and row movement |
| AC-4 | Rank numbers reflect current sort order after every change. Ranking is computed from points, not stored separately | Swap two players' points programmatically, confirm ranks update with no rank field touched |
| AC-5 | Point value animation plays on increase. No point animation plays on decrease | Trigger randomize where some points go down; observe only increases animate |
| AC-6 | Row position animation plays on rank change and tracks the same player identity (via stable Player id) | Trigger randomize, watch a specific player visually slide to their new position without disappearing |
| AC-7 | "Reset" restores initial mock data | Click reset, compare to recorded initial state |
| AC-8 | Layout is functional at desktop width (≥768px) | Resize browser, test controls and readability |
| AC-9 | Layout is functional at mobile width (<768px) | Resize browser, test controls and readability |
| AC-10 | Page refresh restores initial state | Refresh and confirm no data persisted |
| AC-11 | No console errors during normal interaction | Open DevTools Console, use all features |
| AC-12 | Every row displays an avatar image (no broken images, no missing slots) | Visual inspection of all 10 rows |
| AC-13 | On first page load, all 10 rows animate in sequentially | Hard refresh the page and watch entry animation |
| AC-14 | Player points never drop below 0 after any number of random adjustments | Trigger randomize 10+ times, verify all points remain ≥ 0 |
| AC-15 | When two or more players have identical points, their relative order is stable across repeated sort operations | Manually set two or more players to the same points value, trigger the sort logic (via code or test harness) at least 5 times, verify the tied players always appear in the same relative order |
| AC-16 | React list keys use stable Player id, not array index | Inspect React DevTools or source code — keys should match player.id values |

## 8. Out of Scope

Explicitly excluded from this project:

- Backend API, database, or any network request
- User authentication, login, or registration
- Data persistence via localStorage, cookies, or any other mechanism
- Individual player edit/delete/create UI
- Multi-category or multi-tab leaderboard
- Search, filter, or pagination
- Settings panel or theme switcher
- Internationalization (i18n)

## 9. Open Questions

These items are acknowledged gaps and will be resolved either: (a) during architecture design, (b) through explicit user confirmation, or (c) deferred as out of scope.

| ID | Question | Potential Impact | Resolved By |
|----|----------|-----------------|-------------|
| OQ-1 | What is the exact "special visual treatment" for Top 3? (gold/silver/bronze badges? larger card? accent color only?) | UI component design | Architecture phase / user decision |
| OQ-2 | What is the exact dark-tech color palette? | All UI styling | Architecture phase |
| OQ-3 | What should the random point delta range be? (e.g., ±100, ±500, 0–1000 absolute) | Mock data behavior | Architecture phase |
| OQ-4 | What do the control buttons say? (e.g., "Randomize", "Shuffle Points", "Reset") | Copy/text | Implementation |
| OQ-5 | Should any other stats be shown per player? (e.g., rank change indicator ↑↓) | Row layout | User decision |
| OQ-6 | What is the stable secondary sort rule when points are tied? (e.g., earlier id wins, alphabetical by displayName, lowest initial rank) | Sorting logic, prevents rank flickering | Architecture phase |
| OQ-7 | Avatar implementation: local static assets (SVG/PNG bundled with app) or remote image URLs? | Build setup, mock data format | Architecture phase |
| OQ-8 | AN-3 details: entry direction (from top? bottom?), per-row delay interval, easing curve | Framer Motion implementation | Architecture phase |