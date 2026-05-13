# Habit Tracker — Design Spec
**Date:** 2026-05-13

---

## Overview

A browser-based personal habit tracker with a terminal/hacker aesthetic. Built with React + TypeScript, data stored entirely in `localStorage`. No backend, no build-time config — habits are managed from within the app itself.

---

## Visual Design

- **Theme:** Dark background (`#0d0d0d`), green primary (`#7fff00`), yellow accents (`#f0c040`), blue for records (`#4a9eff`)
- **Font:** Monospace (`'Courier New'` with system monospace fallback)
- **Aesthetic:** Terminal CLI — header looks like a shell prompt, section labels prefixed with `//`, checkboxes rendered as `[ ]` / `[✓]`

---

## Architecture

Single-page React + TypeScript app. All state managed via custom hooks, persisted to `localStorage` on every change. No routing, no external state libraries.

### File Structure

```
src/
  components/
    Header.tsx          # Shell prompt line, date, overall streak
    WeeklyCalendar.tsx  # 7-day color squares with < > week navigation
    HabitList.tsx       # Flat list of all habits
    HabitRow.tsx        # Single habit row: checkbox + name + current streak
    BestStreaks.tsx      # All-time best streak record per habit
    ProgressBar.tsx     # Yellow fill + green goal tick + label
    Footer.tsx          # App name + version
    AddHabitModal.tsx   # Modal for add / edit / delete habits
  hooks/
    useHabits.ts        # Habit CRUD + today's completions
    useStreaks.ts        # Current streak + best streak calculation
    useCalendar.ts      # Weekly view state + navigation
  types/
    index.ts            # Shared TypeScript types
  utils/
    storage.ts          # localStorage read/write helpers
    dates.ts            # Date formatting + day comparison helpers
  App.tsx
  main.tsx
```

---

## Data Model

All data is stored as a single JSON object in `localStorage` under the key `habit-tracker-state`.

```ts
type Habit = {
  id: string           // uuid
  name: string
  icon: string         // single emoji
  createdAt: string    // ISO date string "YYYY-MM-DD"
}

type DayLog = {
  date: string             // "YYYY-MM-DD"
  completedIds: string[]   // IDs of habits completed that day
}

type StreakData = {
  habitId: string
  current: number    // consecutive days ending today/yesterday; resets to 0 on miss
  best: number       // all-time highest current streak; never decreases
}

type AppState = {
  habits: Habit[]
  logs: DayLog[]         // one entry per calendar day, grows indefinitely
  streaks: StreakData[]
  goalPercent: number    // default: 60
}
```

---

## Features

### 1. Header
- Shell prompt: `you[pro]@habit.tracker # daily`
- Sarcastic comment line: `// the habits have not completed themselves.`
- Today's date (e.g. `📅 Tuesday, May 13 2026`)
- Overall streak: consecutive days where `≥ goalPercent` of habits were completed (`🔥 N days`)
- Shield count (`🛡 N`): always displays `0` in v1 (reserved for a future streak-save mechanic)

### 2. Weekly Calendar
- 7 columns: Sun–Sat of the current week
- `< >` navigation to go to previous/next weeks
- Today's date highlighted in green with `*` prefix
- Each day shows a colour square:
  - **Green** — 100% habits completed
  - **Yellow** — > 0% but < 100%
  - **Dark** — 0% completed or future date

### 3. Habit List
- Section header: `// habits [done/total]`
- Each row:
  - Checkbox `[ ]` / `[✓]` — click to toggle today's completion
  - Emoji icon + habit name
  - Current streak: `🔥 N` in yellow if > 0, grey if 0
- Clicking a checkbox updates today's `DayLog` and recalculates streaks immediately

### 4. Best Streaks Section
- Section header: `// best streaks`
- One row per habit: habit name + `★ N days` in blue
- Best streak is the all-time highest `current` streak ever recorded for that habit
- Never decreases — preserved even after the current streak resets to 0
- Shows `★ 0 days` in dark grey if the habit has never been completed

### 5. Progress Bar
- Yellow fill showing `completedToday / totalHabits * 100%`
- Green vertical tick mark at `goalPercent` position
- Label: `// goal: 60%` on the left, `N% [done/total]` on the right

### 6. Habit Management (CRUD)
- Floating `+` button opens `AddHabitModal`
- Modal fields: emoji (picker or free-type) + habit name
- Edit/delete accessible via hover-to-reveal edit/delete icon buttons on each habit row
- Deleting a habit removes its `StreakData` and removes its ID from all `DayLog` entries

### 7. Footer
- `[✓] habit.tracker` on the left (green)
- Version string on the right

---

## Streak Logic

Calculated on every app load and after every checkbox toggle:

1. For each habit, walk backwards from **yesterday**
2. For each day, check if `habitId` is in that day's `DayLog.completedIds`
3. Count consecutive days — stop at the first miss
4. That count = `current` streak
5. If today is also completed, add 1
6. If `current > best`, update `best`

**Overall streak** (header): same logic but the "habit" being checked is whether `completedIds.length / habits.length * 100 >= goalPercent` for each day.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite |
| Styling | Plain CSS (CSS variables for theme tokens) |
| State | React `useState` + custom hooks |
| Persistence | `localStorage` |
| Icons/emojis | Native emoji (no icon library) |
| Fonts | System monospace stack |

---

## Out of Scope (v1)

- Backend / cloud sync
- Multiple devices
- Reminders / notifications
- Habit scheduling (only daily habits, not weekly/custom)
- Dark/light theme toggle
- Data export
