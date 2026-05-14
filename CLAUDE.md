# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # start dev server at http://localhost:5173
npm test             # run all tests once (Vitest)
npm run test:watch   # run tests in watch mode
npm run build        # TypeScript check + Vite production build
npm run lint         # ESLint

# Run a single test file
npx vitest run src/utils/streaks.test.ts

# Run tests matching a pattern
npx vitest run -t "calculateCurrentStreak"

# Type check without building
npx tsc --noEmit
```

## Architecture

Single-page React 19 + TypeScript app. No routing, no external state library. All persistence is `localStorage` under the key `habit-tracker-state`.

### State flow

`useHabits` (`src/hooks/useHabits.ts`) is the single source of truth. It owns the full `AppState` and exposes mutation actions. Every mutation goes through an `update()` helper that uses functional `setState`, recalculates streaks via `calculateStreaks`, and persists to localStorage — all atomically inside one `setState` callback. `deleteHabit` bypasses `update()` to filter streaks directly (skipping recalculation for a deleted habit).

`App.tsx` calls `useHabits` once and passes slices of state down as props. Components are stateless with respect to app data — they receive what they need and call callbacks.

### Data model (`src/types/index.ts`)

```
AppState
  habits: Habit[]          — list of all habits (id, name, icon, createdAt)
  logs: DayLog[]           — one entry per day that had any completions
  streaks: StreakData[]     — derived, recalculated on every mutation
  goalPercent: number      — default 60, used for overall streak and progress bar
```

`DayLog` entries with `completedIds: []` are pruned immediately (never stored). `StreakData.best` is an all-time high — it uses `Math.max(current, prevBest)` and never decreases.

### Streak logic (`src/utils/streaks.ts`)

- **Current streak**: walks backwards from today. Counts today if completed, then counts consecutive prior days until a gap. Capped at 366.
- **Best streak**: `Math.max(current, existing.best)` — preserved across resets.
- **Overall streak** (shown in Header): same walk, but each day is judged by `completedIds.length / habits.length * 100 >= goalPercent`. Uses `new Set()` for deduplication.

### Date handling (`src/utils/dates.ts`)

All date strings are `"YYYY-MM-DD"`. Dates are always constructed as `new Date(dateStr + 'T00:00:00')` to avoid UTC midnight timezone shifts. Chronological ordering is safe via string comparison (`dateStr > today()`).

### Testing

Vitest + `@testing-library/react` + jsdom. `localStorage` is stubbed with `vi.stubGlobal` per test file — never use the real `localStorage` in tests. Hook tests use `renderHook` + `act` from `@testing-library/react`.

The `update()` wrapper in `useHabits` uses functional setState — this is intentional to prevent stale closure bugs when multiple mutations fire in rapid succession.
