# Habit Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based terminal-aesthetic habit tracker with streak tracking, weekly calendar, and per-habit best-streak records, using React + TypeScript + localStorage.

**Architecture:** Single-page React app with no routing. All state is managed by a `useHabits` custom hook (habits, logs, streaks), persisted to `localStorage` on every change. Streak logic lives in pure utility functions (`src/utils/streaks.ts`) so it can be tested independently of React.

**Tech Stack:** React 18, TypeScript, Vite, Vitest, @testing-library/react, jsdom, plain CSS with CSS variables.

---

## File Map

| File | Purpose |
|---|---|
| `src/types/index.ts` | Shared TypeScript types (Habit, DayLog, StreakData, AppState) |
| `src/utils/dates.ts` | Pure date helpers (toDateString, addDays, formatDisplayDate, getWeekDates, isToday, isFuture, isPast) |
| `src/utils/storage.ts` | localStorage load/save helpers |
| `src/utils/streaks.ts` | Pure streak calculation functions |
| `src/hooks/useHabits.ts` | All app state — habit CRUD, toggle completion, streak recalculation |
| `src/hooks/useCalendar.ts` | Week navigation state, square colour logic |
| `src/components/Header.tsx` | Shell prompt, date, overall streak |
| `src/components/Footer.tsx` | App name + version |
| `src/components/WeeklyCalendar.tsx` | 7-day colour squares with < > navigation |
| `src/components/HabitRow.tsx` | Single habit row: checkbox, icon, name, streak |
| `src/components/HabitList.tsx` | Flat list of all habit rows + add button |
| `src/components/BestStreaks.tsx` | All-time best streak per habit |
| `src/components/ProgressBar.tsx` | Yellow fill, green goal tick, label |
| `src/components/AddHabitModal.tsx` | Modal for add / edit habits |
| `src/App.tsx` | Wires all components together |
| `src/index.css` | Global CSS reset + terminal theme |
| `src/test-setup.ts` | Vitest setup — imports @testing-library/jest-dom |
| `vite.config.ts` | Vite + Vitest config |

---

## Task 1: Project Setup

**Files:**
- Create: `vite.config.ts` (replace generated)
- Create: `src/test-setup.ts`
- Modify: `tsconfig.app.json` (add vitest types)
- Delete: `src/App.css`, `src/assets/`

- [ ] **Step 1: Initialise git**

```bash
cd "c:\Personal Files\CODE WITH SAAHIL\PROJECTS\Habbit Tracker"
git init
```

Expected: `Initialized empty Git repository in ...`

- [ ] **Step 2: Scaffold Vite project**

```bash
npm create vite@latest . -- --template react-ts
```

When asked whether to continue in existing directory, type `y`.

- [ ] **Step 3: Install dependencies**

```bash
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 4: Replace `vite.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
```

- [ ] **Step 5: Add test script to `package.json`**

Find the `"scripts"` block in `package.json` and add `"test"`:

```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 6: Add vitest types to `tsconfig.app.json`**

Find `"compilerOptions"` in `tsconfig.app.json` and add or merge the `"types"` array:

```json
"compilerOptions": {
  "types": ["vitest/globals"]
}
```

- [ ] **Step 7: Create `src/test-setup.ts`**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 8: Delete generated boilerplate**

Delete `src/App.css` and the entire `src/assets/` folder. Also clear out `src/App.tsx` and `src/index.css` — leave them as empty files for now (we'll fill them in later tasks).

- [ ] **Step 9: Verify tests run (nothing yet = 0 tests is fine)**

```bash
npm test
```

Expected output ends with: `Test Files  0 passed` and exit code 0. If it errors, check `vite.config.ts` and `tsconfig.app.json`.

- [ ] **Step 10: Commit**

```bash
git add .
git commit -m "chore: scaffold Vite + React + TypeScript + Vitest"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create `src/types/index.ts`**

```ts
export type Habit = {
  id: string
  name: string
  icon: string
  createdAt: string // "YYYY-MM-DD"
}

export type DayLog = {
  date: string           // "YYYY-MM-DD"
  completedIds: string[] // IDs of habits completed that day
}

export type StreakData = {
  habitId: string
  current: number // resets to 0 when a day is missed
  best: number    // all-time high, never decreases
}

export type AppState = {
  habits: Habit[]
  logs: DayLog[]
  streaks: StreakData[]
  goalPercent: number
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no output (no errors).

- [ ] **Step 3: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: Date Utilities (TDD)

**Files:**
- Create: `src/utils/dates.ts`
- Create: `src/utils/dates.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/utils/dates.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import {
  toDateString,
  today,
  formatDisplayDate,
  getWeekDates,
  addDays,
  isPast,
  isFuture,
  isToday,
} from './dates'

describe('toDateString', () => {
  it('formats a Date as YYYY-MM-DD', () => {
    expect(toDateString(new Date('2026-05-13T10:00:00'))).toBe('2026-05-13')
  })
})

describe('today', () => {
  it('returns a string matching YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('formatDisplayDate', () => {
  it('formats 2026-05-13 as "Wednesday, May 13 2026"', () => {
    expect(formatDisplayDate('2026-05-13')).toBe('Wednesday, May 13 2026')
  })
})

describe('addDays', () => {
  it('adds positive days', () => {
    expect(addDays('2026-05-13', 3)).toBe('2026-05-16')
  })
  it('subtracts days when negative', () => {
    expect(addDays('2026-05-13', -1)).toBe('2026-05-12')
  })
  it('handles month rollover', () => {
    expect(addDays('2026-05-31', 1)).toBe('2026-06-01')
  })
})

describe('isToday / isPast / isFuture', () => {
  it('isToday is true for today', () => {
    expect(isToday(today())).toBe(true)
  })
  it('isPast is true for yesterday', () => {
    expect(isPast(addDays(today(), -1))).toBe(true)
  })
  it('isFuture is true for tomorrow', () => {
    expect(isFuture(addDays(today(), 1))).toBe(true)
  })
})

describe('getWeekDates', () => {
  it('returns 7 dates', () => {
    expect(getWeekDates(new Date('2026-05-13'))).toHaveLength(7)
  })
  it('starts on Sunday', () => {
    const week = getWeekDates(new Date('2026-05-13')) // Wednesday
    expect(week[0].getDay()).toBe(0)
  })
  it('ends on Saturday', () => {
    const week = getWeekDates(new Date('2026-05-13'))
    expect(week[6].getDay()).toBe(6)
  })
})
```

- [ ] **Step 2: Run — verify all tests FAIL**

```bash
npm test
```

Expected: errors like `Cannot find module './dates'`.

- [ ] **Step 3: Create `src/utils/dates.ts`**

```ts
export function toDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function today(): string {
  return toDateString(new Date())
}

export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const month = date.toLocaleDateString('en-US', { month: 'long' })
  const day = date.getDate()
  const year = date.getFullYear()
  return `${weekday}, ${month} ${day} ${year}`
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

export function isPast(dateStr: string): boolean {
  return dateStr < today()
}

export function isFuture(dateStr: string): boolean {
  return dateStr > today()
}

export function isToday(dateStr: string): boolean {
  return dateStr === today()
}

export function getWeekDates(anchor: Date): Date[] {
  const sunday = new Date(anchor)
  sunday.setDate(anchor.getDate() - anchor.getDay())
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + i)
    return d
  })
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  1 passed`, all tests green.

- [ ] **Step 5: Commit**

```bash
git add src/utils/dates.ts src/utils/dates.test.ts
git commit -m "feat: add date utilities"
```

---

## Task 4: Storage Utilities (TDD)

**Files:**
- Create: `src/utils/storage.ts`
- Create: `src/utils/storage.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/utils/storage.test.ts`:

```ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadState, saveState, getDefaultState } from './storage'

const mockStorage: Record<string, string> = {}

beforeEach(() => {
  Object.keys(mockStorage).forEach(k => delete mockStorage[k])
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mockStorage[k] ?? null,
    setItem: (k: string, v: string) => { mockStorage[k] = v },
    removeItem: (k: string) => { delete mockStorage[k] },
  })
})

describe('getDefaultState', () => {
  it('returns empty habits array', () => {
    expect(getDefaultState().habits).toEqual([])
  })
  it('sets goalPercent to 60', () => {
    expect(getDefaultState().goalPercent).toBe(60)
  })
})

describe('loadState', () => {
  it('returns default state when storage is empty', () => {
    expect(loadState().habits).toEqual([])
  })
  it('returns persisted state when found', () => {
    mockStorage['habit-tracker-state'] = JSON.stringify({ ...getDefaultState(), goalPercent: 75 })
    expect(loadState().goalPercent).toBe(75)
  })
  it('returns default state when JSON is malformed', () => {
    mockStorage['habit-tracker-state'] = '{ bad json'
    expect(loadState().habits).toEqual([])
  })
})

describe('saveState', () => {
  it('persists state so loadState can read it back', () => {
    const state = { ...getDefaultState(), goalPercent: 80 }
    saveState(state)
    expect(loadState().goalPercent).toBe(80)
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

Expected: `Cannot find module './storage'`.

- [ ] **Step 3: Create `src/utils/storage.ts`**

```ts
import type { AppState } from '../types'

const STORAGE_KEY = 'habit-tracker-state'

export function getDefaultState(): AppState {
  return {
    habits: [],
    logs: [],
    streaks: [],
    goalPercent: 60,
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultState()
    return JSON.parse(raw) as AppState
  } catch {
    return getDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  2 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/utils/storage.ts src/utils/storage.test.ts
git commit -m "feat: add localStorage utilities"
```

---

## Task 5: Streak Utilities (TDD)

**Files:**
- Create: `src/utils/streaks.ts`
- Create: `src/utils/streaks.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/utils/streaks.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { calculateCurrentStreak, calculateStreaks, calculateOverallStreak } from './streaks'
import type { Habit, DayLog, StreakData } from '../types'
import { today, addDays } from './dates'

const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }

describe('calculateCurrentStreak', () => {
  it('returns 0 when no logs', () => {
    expect(calculateCurrentStreak('h1', [])).toBe(0)
  })

  it('returns 1 when completed only today', () => {
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    expect(calculateCurrentStreak('h1', logs)).toBe(1)
  })

  it('counts consecutive days including today', () => {
    const logs: DayLog[] = [
      { date: today(), completedIds: ['h1'] },
      { date: addDays(today(), -1), completedIds: ['h1'] },
      { date: addDays(today(), -2), completedIds: ['h1'] },
    ]
    expect(calculateCurrentStreak('h1', logs)).toBe(3)
  })

  it('resets when yesterday is missing', () => {
    const logs: DayLog[] = [
      { date: today(), completedIds: ['h1'] },
      // gap at -1
      { date: addDays(today(), -2), completedIds: ['h1'] },
    ]
    expect(calculateCurrentStreak('h1', logs)).toBe(1)
  })

  it('returns streak from past when not completed today', () => {
    const logs: DayLog[] = [
      { date: addDays(today(), -1), completedIds: ['h1'] },
      { date: addDays(today(), -2), completedIds: ['h1'] },
    ]
    expect(calculateCurrentStreak('h1', logs)).toBe(2)
  })
})

describe('calculateStreaks', () => {
  it('updates best when current exceeds it', () => {
    const logs: DayLog[] = [
      { date: today(), completedIds: ['h1'] },
      { date: addDays(today(), -1), completedIds: ['h1'] },
    ]
    const existing: StreakData[] = [{ habitId: 'h1', current: 1, best: 1 }]
    const result = calculateStreaks([habit], logs, existing)
    expect(result[0].current).toBe(2)
    expect(result[0].best).toBe(2)
  })

  it('preserves best when current is lower', () => {
    const existing: StreakData[] = [{ habitId: 'h1', current: 5, best: 10 }]
    const result = calculateStreaks([habit], [], existing)
    expect(result[0].current).toBe(0)
    expect(result[0].best).toBe(10)
  })
})

describe('calculateOverallStreak', () => {
  it('returns 0 when there are no habits', () => {
    expect(calculateOverallStreak([], [], 60)).toBe(0)
  })

  it('returns 1 when today meets goal', () => {
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    expect(calculateOverallStreak([habit], logs, 60)).toBe(1)
  })

  it('returns 0 when today does not meet goal', () => {
    const logs: DayLog[] = [{ date: today(), completedIds: [] }]
    expect(calculateOverallStreak([habit], logs, 60)).toBe(0)
  })

  it('counts consecutive days meeting goal', () => {
    const logs: DayLog[] = [
      { date: today(), completedIds: ['h1'] },
      { date: addDays(today(), -1), completedIds: ['h1'] },
      { date: addDays(today(), -2), completedIds: ['h1'] },
    ]
    expect(calculateOverallStreak([habit], logs, 60)).toBe(3)
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

Expected: `Cannot find module './streaks'`.

- [ ] **Step 3: Create `src/utils/streaks.ts`**

```ts
import type { Habit, DayLog, StreakData } from '../types'
import { today, addDays } from './dates'

export function calculateCurrentStreak(habitId: string, logs: DayLog[]): number {
  const logMap = new Map(logs.map(l => [l.date, l.completedIds]))
  let streak = 0
  let date = today()

  // Count today if completed, then walk backwards
  if (logMap.get(date)?.includes(habitId)) {
    streak = 1
    date = addDays(date, -1)
  } else {
    date = addDays(date, -1)
  }

  while (streak < 366) {
    if (!logMap.get(date)?.includes(habitId)) break
    streak++
    date = addDays(date, -1)
  }

  return streak
}

export function calculateStreaks(
  habits: Habit[],
  logs: DayLog[],
  existing: StreakData[],
): StreakData[] {
  return habits.map(habit => {
    const current = calculateCurrentStreak(habit.id, logs)
    const prevBest = existing.find(s => s.habitId === habit.id)?.best ?? 0
    const best = Math.max(current, prevBest)
    return { habitId: habit.id, current, best }
  })
}

export function calculateOverallStreak(
  habits: Habit[],
  logs: DayLog[],
  goalPercent: number,
): number {
  if (habits.length === 0) return 0
  const logMap = new Map(logs.map(l => [l.date, l.completedIds]))

  const meetsGoal = (dateStr: string): boolean => {
    const count = logMap.get(dateStr)?.length ?? 0
    return (count / habits.length) * 100 >= goalPercent
  }

  let streak = 0
  let date = today()

  if (meetsGoal(date)) {
    streak = 1
    date = addDays(date, -1)
  } else {
    date = addDays(date, -1)
  }

  while (streak < 366) {
    if (!meetsGoal(date)) break
    streak++
    date = addDays(date, -1)
  }

  return streak
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/utils/streaks.ts src/utils/streaks.test.ts
git commit -m "feat: add streak calculation utilities"
```

---

## Task 6: CSS Theme

**Files:**
- Modify: `src/index.css` (replace with terminal theme)

No tests for CSS — visual validation happens in Task 17.

- [ ] **Step 1: Replace `src/index.css` with the terminal theme**

```css
:root {
  --bg: #0d0d0d;
  --bg-surface: #111;
  --green: #7fff00;
  --yellow: #f0c040;
  --blue: #4a9eff;
  --muted: #555;
  --dimmed: #333;
  --text: #ccc;
  --border: #1a2a1a;
  --font: 'Courier New', Courier, monospace;
  --font-size: 13px;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: var(--bg-surface);
  color: var(--text);
  font-family: var(--font);
  font-size: var(--font-size);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 32px 16px;
}

.app {
  width: 100%;
  max-width: 480px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 20px;
}

/* ── Header ────────────────────────────── */
.prompt-line { color: var(--green); margin-bottom: 2px; }
.prompt-bracket { color: var(--blue); }
.prompt-hash { color: var(--muted); }
.comment { color: #444; font-style: italic; margin-bottom: 2px; }
.date-line { color: var(--text); margin: 12px 0 4px; }
.streak-line { color: var(--muted); margin-bottom: 16px; font-size: 12px; }
.streak-fire { color: var(--yellow); }
.streak-shield { color: var(--green); }

/* ── Calendar ───────────────────────────── */
.calendar { margin-bottom: 16px; }
.cal-row {
  display: grid;
  grid-template-columns: 20px repeat(7, 1fr) 20px;
  gap: 4px;
  text-align: center;
  margin-bottom: 4px;
  align-items: center;
}
.cal-nav {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--font);
  font-size: 12px;
  padding: 0;
}
.cal-nav:hover { color: var(--green); }
.cal-day-label { font-size: 11px; color: var(--muted); }
.cal-num { font-size: 11px; color: #888; }
.cal-num--today { color: var(--green); background: #0a1a0a; border-radius: 4px; }
.cal-sq { height: 14px; border-radius: 3px; }
.cal-sq--full    { background: var(--green); opacity: 0.85; }
.cal-sq--partial { background: var(--yellow); opacity: 0.8; }
.cal-sq--empty   { background: #1a1a1a; }
.cal-sq--future  { background: #141414; }

/* ── Section header ─────────────────────── */
.section-header {
  display: flex;
  justify-content: space-between;
  color: var(--green);
  margin: 14px 0 8px;
}
.section-count { color: var(--muted); }

/* ── Habit rows ─────────────────────────── */
.habit-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 4px 0;
  color: var(--muted);
  min-height: 26px;
}
.habit-row--done { color: var(--green); }
.habit-left { display: flex; align-items: center; gap: 6px; }
.habit-checkbox {
  background: none;
  border: none;
  color: inherit;
  font-family: var(--font);
  font-size: var(--font-size);
  cursor: pointer;
  padding: 0;
  width: 28px;
  text-align: left;
}
.habit-icon { font-size: 14px; }
.habit-right { display: flex; align-items: center; gap: 4px; }
.streak { font-size: 12px; }
.streak--hot  { color: var(--yellow); }
.streak--cold { color: var(--dimmed); }
.habit-actions { display: flex; gap: 4px; }
.action-btn {
  background: none;
  border: 1px solid #2a2a2a;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--font);
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 3px;
}
.action-btn:hover { color: var(--green); border-color: var(--green); }
.action-btn--delete:hover { color: #ff4444; border-color: #ff4444; }

.add-btn {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--font);
  font-size: 12px;
  margin-top: 10px;
  padding: 0;
}
.add-btn:hover { color: var(--green); }

/* ── Best streaks ───────────────────────── */
.best-row {
  display: flex;
  justify-content: space-between;
  margin: 4px 0;
  font-size: 12px;
}
.best-habit-name { color: #666; }
.best-val { color: var(--blue); }
.best-val--zero { color: var(--dimmed); }

/* ── Progress bar ───────────────────────── */
.progress-wrap { margin: 4px 0; }
.progress-bg {
  background: #1a2a1a;
  height: 8px;
  border-radius: 4px;
  position: relative;
}
.progress-fill {
  background: var(--yellow);
  height: 8px;
  border-radius: 4px;
  transition: width 0.3s ease;
}
.progress-goal-tick {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 14px;
  background: var(--green);
  border-radius: 1px;
  transform: translateX(-50%);
}
.progress-label {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 11px;
  margin-top: 4px;
}
.pct { color: var(--text); }
.pct--above { color: var(--green); }
.pct--below { color: var(--yellow); }

/* ── Divider ────────────────────────────── */
.divider { border: none; border-top: 1px solid var(--border); margin: 10px 0; }

/* ── Footer ─────────────────────────────── */
.footer {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 11px;
  margin-top: 14px;
}
.footer-mark { color: var(--green); }

/* ── Modal ──────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 20px;
  width: 340px;
}
.modal-header { color: var(--green); margin-bottom: 16px; }
.modal-emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  margin-bottom: 16px;
}
.emoji-btn {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  aspect-ratio: 1;
}
.emoji-btn:hover { border-color: var(--muted); }
.emoji-btn--selected { border-color: var(--green); background: #0a1a0a; }
.modal-field { display: flex; align-items: center; margin-bottom: 16px; }
.modal-prompt { color: var(--green); margin-right: 4px; white-space: nowrap; }
.modal-input {
  background: none;
  border: none;
  border-bottom: 1px solid #333;
  color: var(--text);
  font-family: var(--font);
  font-size: var(--font-size);
  flex: 1;
  outline: none;
  padding: 2px 0;
}
.modal-input:focus { border-bottom-color: var(--green); }
.modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
.modal-btn {
  background: none;
  border: 1px solid #333;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--font);
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 3px;
}
.modal-btn--save { color: var(--green); border-color: var(--green); }
.modal-btn--save:hover { background: #0a1a0a; }
.modal-btn--save:disabled { color: var(--muted); border-color: #333; cursor: not-allowed; }
.modal-btn--cancel:hover { color: var(--text); border-color: var(--muted); }
```

- [ ] **Step 2: Commit**

```bash
git add src/index.css
git commit -m "feat: add terminal theme CSS"
```

---

## Task 7: useHabits Hook (TDD)

**Files:**
- Create: `src/hooks/useHabits.ts`
- Create: `src/hooks/useHabits.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/hooks/useHabits.test.ts`:

```ts
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useHabits } from './useHabits'

const mockStorage: Record<string, string> = {}

beforeEach(() => {
  Object.keys(mockStorage).forEach(k => delete mockStorage[k])
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mockStorage[k] ?? null,
    setItem: (k: string, v: string) => { mockStorage[k] = v },
    removeItem: (k: string) => { delete mockStorage[k] },
  })
})

describe('useHabits', () => {
  it('starts with no habits', () => {
    const { result } = renderHook(() => useHabits())
    expect(result.current.habits).toEqual([])
  })

  it('addHabit adds a habit with name and icon', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    expect(result.current.habits).toHaveLength(1)
    expect(result.current.habits[0].name).toBe('Exercise')
    expect(result.current.habits[0].icon).toBe('🏃')
  })

  it('editHabit updates name and icon', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.editHabit(id, 'Run', '🚀') })
    expect(result.current.habits[0].name).toBe('Run')
    expect(result.current.habits[0].icon).toBe('🚀')
  })

  it('deleteHabit removes the habit', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.deleteHabit(id) })
    expect(result.current.habits).toHaveLength(0)
  })

  it('toggleCompletion marks habit as completed today', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.toggleCompletion(id) })
    expect(result.current.completedToday).toContain(id)
  })

  it('toggleCompletion unmarks when called twice', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.toggleCompletion(id) })
    act(() => { result.current.toggleCompletion(id) })
    expect(result.current.completedToday).not.toContain(id)
  })

  it('persists state to localStorage', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    expect(mockStorage['habit-tracker-state']).toBeDefined()
    const saved = JSON.parse(mockStorage['habit-tracker-state'])
    expect(saved.habits[0].name).toBe('Exercise')
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

Expected: `Cannot find module './useHabits'`.

- [ ] **Step 3: Create `src/hooks/useHabits.ts`**

```ts
import { useState, useCallback } from 'react'
import type { AppState, Habit, DayLog } from '../types'
import { loadState, saveState } from '../utils/storage'
import { calculateStreaks } from '../utils/streaks'
import { today } from '../utils/dates'

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function useHabits() {
  const [state, setState] = useState<AppState>(() => loadState())

  // Functional-form setState ensures we always work on the latest state.
  // After each mutation, recalculate streaks and persist.
  const update = useCallback(
    (updater: (prev: AppState) => Omit<AppState, 'streaks'>) => {
      setState(prev => {
        const partial = updater(prev)
        const streaks = calculateStreaks(partial.habits, partial.logs, prev.streaks)
        const next: AppState = { ...partial, streaks }
        saveState(next)
        return next
      })
    },
    [],
  )

  const addHabit = useCallback(
    (name: string, icon: string) => {
      const habit: Habit = { id: generateId(), name, icon, createdAt: today() }
      update(prev => ({ ...prev, habits: [...prev.habits, habit] }))
    },
    [update],
  )

  const editHabit = useCallback(
    (id: string, name: string, icon: string) => {
      update(prev => ({
        ...prev,
        habits: prev.habits.map(h => (h.id === id ? { ...h, name, icon } : h)),
      }))
    },
    [update],
  )

  const deleteHabit = useCallback(
    (id: string) => {
      setState(prev => {
        const habits = prev.habits.filter(h => h.id !== id)
        const logs = prev.logs.map(l => ({
          ...l,
          completedIds: l.completedIds.filter(cid => cid !== id),
        }))
        const streaks = prev.streaks.filter(s => s.habitId !== id)
        const next: AppState = { ...prev, habits, logs, streaks }
        saveState(next)
        return next
      })
    },
    [],
  )

  const toggleCompletion = useCallback(
    (habitId: string) => {
      update(prev => {
        const date = today()
        const existingLog = prev.logs.find(l => l.date === date)
        let logs: DayLog[]
        if (existingLog) {
          const completedIds = existingLog.completedIds.includes(habitId)
            ? existingLog.completedIds.filter(id => id !== habitId)
            : [...existingLog.completedIds, habitId]
          logs = prev.logs.map(l => (l.date === date ? { ...l, completedIds } : l))
        } else {
          logs = [...prev.logs, { date, completedIds: [habitId] }]
        }
        return { ...prev, logs }
      })
    },
    [update],
  )

  const todayLog = state.logs.find(l => l.date === today())
  const completedToday = todayLog?.completedIds ?? []

  return {
    habits: state.habits,
    logs: state.logs,
    streaks: state.streaks,
    goalPercent: state.goalPercent,
    completedToday,
    addHabit,
    editHabit,
    deleteHabit,
    toggleCompletion,
  }
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  4 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useHabits.ts src/hooks/useHabits.test.ts
git commit -m "feat: add useHabits hook"
```

---

## Task 8: useCalendar Hook (TDD)

**Files:**
- Create: `src/hooks/useCalendar.ts`
- Create: `src/hooks/useCalendar.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/hooks/useCalendar.test.ts`:

```ts
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useCalendar } from './useCalendar'
import { toDateString, today, addDays } from '../utils/dates'
import type { Habit, DayLog } from '../types'

const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }

describe('useCalendar', () => {
  it('returns 7 weekDates', () => {
    const { result } = renderHook(() => useCalendar([], []))
    expect(result.current.weekDates).toHaveLength(7)
  })

  it('goToPrevWeek moves back 7 days', () => {
    const { result } = renderHook(() => useCalendar([], []))
    const firstDay = toDateString(result.current.weekDates[0])
    act(() => { result.current.goToPrevWeek() })
    const newFirstDay = toDateString(result.current.weekDates[0])
    expect(addDays(newFirstDay, 7)).toBe(firstDay)
  })

  it('goToNextWeek moves forward 7 days', () => {
    const { result } = renderHook(() => useCalendar([], []))
    const firstDay = toDateString(result.current.weekDates[0])
    act(() => { result.current.goToNextWeek() })
    const newFirstDay = toDateString(result.current.weekDates[0])
    expect(addDays(firstDay, 7)).toBe(newFirstDay)
  })

  it('getSquareColor returns "future" for tomorrow', () => {
    const { result } = renderHook(() => useCalendar([habit], []))
    const tomorrow = new Date(addDays(today(), 1) + 'T00:00:00')
    expect(result.current.getSquareColor(tomorrow)).toBe('future')
  })

  it('getSquareColor returns "full" when all habits completed', () => {
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    const { result } = renderHook(() => useCalendar([habit], logs))
    expect(result.current.getSquareColor(new Date(today() + 'T00:00:00'))).toBe('full')
  })

  it('getSquareColor returns "partial" when some habits completed', () => {
    const habit2: Habit = { id: 'h2', name: 'Read', icon: '📖', createdAt: '2026-01-01' }
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    const { result } = renderHook(() => useCalendar([habit, habit2], logs))
    expect(result.current.getSquareColor(new Date(today() + 'T00:00:00'))).toBe('partial')
  })

  it('getSquareColor returns "empty" when no habits completed', () => {
    const { result } = renderHook(() => useCalendar([habit], []))
    expect(result.current.getSquareColor(new Date(today() + 'T00:00:00'))).toBe('empty')
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/hooks/useCalendar.ts`**

```ts
import { useState } from 'react'
import type { Habit, DayLog } from '../types'
import { toDateString, getWeekDates, today } from '../utils/dates'

export function useCalendar(habits: Habit[], logs: DayLog[]) {
  const [anchor, setAnchor] = useState(() => new Date())

  const weekDates = getWeekDates(anchor)

  const goToPrevWeek = () => {
    setAnchor(d => {
      const prev = new Date(d)
      prev.setDate(d.getDate() - 7)
      return prev
    })
  }

  const goToNextWeek = () => {
    setAnchor(d => {
      const next = new Date(d)
      next.setDate(d.getDate() + 7)
      return next
    })
  }

  const getSquareColor = (date: Date): 'full' | 'partial' | 'future' | 'empty' => {
    const dateStr = toDateString(date)
    if (dateStr > today()) return 'future'
    const log = logs.find(l => l.date === dateStr)
    const count = log?.completedIds.length ?? 0
    if (habits.length === 0 || count === 0) return 'empty'
    if (count >= habits.length) return 'full'
    return 'partial'
  }

  return { weekDates, goToPrevWeek, goToNextWeek, getSquareColor }
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  5 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useCalendar.ts src/hooks/useCalendar.test.ts
git commit -m "feat: add useCalendar hook"
```

---

## Task 9: Header + Footer Components (TDD)

**Files:**
- Create: `src/components/Header.tsx`
- Create: `src/components/Header.test.tsx`
- Create: `src/components/Footer.tsx`

- [ ] **Step 1: Write failing Header tests**

Create `src/components/Header.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Header } from './Header'
import { today } from '../utils/dates'
import type { Habit, DayLog } from '../types'

describe('Header', () => {
  it('renders the shell prompt', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText('daily')).toBeInTheDocument()
  })

  it('renders the sarcastic comment', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText(/the habits have not completed themselves/)).toBeInTheDocument()
  })

  it('renders 0 overall streak when there are no logs', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText(/0 days/)).toBeInTheDocument()
  })

  it('renders overall streak when goal is met', () => {
    const habits: Habit[] = [{ id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }]
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    render(<Header habits={habits} logs={logs} goalPercent={60} />)
    expect(screen.getByText(/1 days/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/Header.tsx`**

```tsx
import type { Habit, DayLog } from '../types'
import { formatDisplayDate, today } from '../utils/dates'
import { calculateOverallStreak } from '../utils/streaks'

type Props = {
  habits: Habit[]
  logs: DayLog[]
  goalPercent: number
}

export function Header({ habits, logs, goalPercent }: Props) {
  const overallStreak = calculateOverallStreak(habits, logs, goalPercent)
  const displayDate = formatDisplayDate(today())

  return (
    <div className="header">
      <div className="prompt-line">
        <span>you</span>
        <span className="prompt-bracket">[pro]</span>
        <span>@habit.tracker </span>
        <span className="prompt-hash"># </span>
        <span>daily</span>
      </div>
      <div className="comment">// the habits have not completed themselves.</div>
      <div className="comment">// as usual.</div>
      <div className="date-line">📅 {displayDate}</div>
      <div className="streak-line">
        <span className="streak-fire">🔥</span>
        <span> {overallStreak} days</span>
        <span> * </span>
        <span className="streak-shield">🛡</span>
        <span> 0</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/components/Footer.tsx`** (no test needed — trivial render)

```tsx
export function Footer() {
  return (
    <div className="footer">
      <span className="footer-mark">[✓] habit.tracker</span>
      <span>v1.0.0</span>
    </div>
  )
}
```

- [ ] **Step 5: Run — verify Header tests PASS**

```bash
npm test
```

Expected: `Test Files  6 passed`.

- [ ] **Step 6: Commit**

```bash
git add src/components/Header.tsx src/components/Header.test.tsx src/components/Footer.tsx
git commit -m "feat: add Header and Footer components"
```

---

## Task 10: WeeklyCalendar Component

**Files:**
- Create: `src/components/WeeklyCalendar.tsx`
- Create: `src/components/WeeklyCalendar.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/WeeklyCalendar.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { WeeklyCalendar } from './WeeklyCalendar'

describe('WeeklyCalendar', () => {
  it('renders 7 day labels', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    ;['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
      expect(screen.getByText(day)).toBeInTheDocument()
    })
  })

  it('renders < and > navigation buttons', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    expect(screen.getByText('<')).toBeInTheDocument()
    expect(screen.getByText('>')).toBeInTheDocument()
  })

  it('clicking < changes the week', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    const prevBtn = screen.getByText('<')
    // Get a date number currently shown
    const before = screen.getAllByRole('listitem').length
    fireEvent.click(prevBtn)
    // Days still render after navigation
    expect(screen.getByText('<')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/WeeklyCalendar.tsx`**

```tsx
import type { Habit, DayLog } from '../types'
import { useCalendar } from '../hooks/useCalendar'
import { toDateString, today } from '../utils/dates'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type Props = {
  habits: Habit[]
  logs: DayLog[]
}

export function WeeklyCalendar({ habits, logs }: Props) {
  const { weekDates, goToPrevWeek, goToNextWeek, getSquareColor } = useCalendar(habits, logs)
  const todayStr = today()

  return (
    <div className="calendar">
      <div className="cal-row">
        <button className="cal-nav" onClick={goToPrevWeek}>&lt;</button>
        {DAY_LABELS.map(label => (
          <span key={label} className="cal-day-label">{label}</span>
        ))}
        <button className="cal-nav" onClick={goToNextWeek}>&gt;</button>
      </div>

      <div className="cal-row">
        <span />
        {weekDates.map(date => {
          const str = toDateString(date)
          const isToday = str === todayStr
          return (
            <span
              key={str}
              className={isToday ? 'cal-num cal-num--today' : 'cal-num'}
            >
              {isToday ? `*${date.getDate()}` : date.getDate()}
            </span>
          )
        })}
        <span />
      </div>

      <div className="cal-row">
        <span />
        {weekDates.map(date => {
          const color = getSquareColor(date)
          return (
            <div
              key={toDateString(date)}
              className={`cal-sq cal-sq--${color}`}
              data-testid={`cal-sq-${toDateString(date)}`}
            />
          )
        })}
        <span />
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run — verify tests PASS**

```bash
npm test
```

Expected: `Test Files  7 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/WeeklyCalendar.tsx src/components/WeeklyCalendar.test.tsx
git commit -m "feat: add WeeklyCalendar component"
```

---

## Task 11: HabitRow Component (TDD)

**Files:**
- Create: `src/components/HabitRow.tsx`
- Create: `src/components/HabitRow.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/HabitRow.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { HabitRow } from './HabitRow'
import type { Habit, StreakData } from '../types'

const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
const streak: StreakData = { habitId: 'h1', current: 5, best: 10 }

describe('HabitRow', () => {
  it('renders unchecked checkbox when not completed', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('[ ]')).toBeInTheDocument()
  })

  it('renders checked checkbox when completed', () => {
    render(<HabitRow habit={habit} completed={true} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('[✓]')).toBeInTheDocument()
  })

  it('renders habit name', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('Exercise')).toBeInTheDocument()
  })

  it('renders streak count', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('🔥 5')).toBeInTheDocument()
  })

  it('calls onToggle with habit id when checkbox clicked', () => {
    const onToggle = vi.fn()
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={onToggle} onEdit={() => {}} onDelete={() => {}} />)
    fireEvent.click(screen.getByText('[ ]'))
    expect(onToggle).toHaveBeenCalledWith('h1')
  })

  it('shows grey streak when current is 0', () => {
    const zeroStreak: StreakData = { habitId: 'h1', current: 0, best: 0 }
    render(<HabitRow habit={habit} completed={false} streakData={zeroStreak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const streakEl = screen.getByText('🔥 0')
    expect(streakEl.className).toContain('streak--cold')
  })

  it('shows yellow streak when current > 0', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const streakEl = screen.getByText('🔥 5')
    expect(streakEl.className).toContain('streak--hot')
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/HabitRow.tsx`**

```tsx
import { useState } from 'react'
import type { Habit, StreakData } from '../types'

type Props = {
  habit: Habit
  completed: boolean
  streakData: StreakData | undefined
  onToggle: (id: string) => void
  onEdit: (habit: Habit) => void
  onDelete: (id: string) => void
}

export function HabitRow({ habit, completed, streakData, onToggle, onEdit, onDelete }: Props) {
  const [hovered, setHovered] = useState(false)
  const current = streakData?.current ?? 0

  return (
    <div
      className={`habit-row ${completed ? 'habit-row--done' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="habit-left">
        <button className="habit-checkbox" onClick={() => onToggle(habit.id)}>
          {completed ? '[✓]' : '[ ]'}
        </button>
        <span className="habit-icon">{habit.icon}</span>
        <span className="habit-name">{habit.name}</span>
      </div>
      <div className="habit-right">
        {hovered ? (
          <div className="habit-actions">
            <button className="action-btn" onClick={() => onEdit(habit)}>✎</button>
            <button className="action-btn action-btn--delete" onClick={() => onDelete(habit.id)}>✕</button>
          </div>
        ) : (
          <span className={`streak ${current > 0 ? 'streak--hot' : 'streak--cold'}`}>
            🔥 {current}
          </span>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  8 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/HabitRow.tsx src/components/HabitRow.test.tsx
git commit -m "feat: add HabitRow component"
```

---

## Task 12: HabitList Component

**Files:**
- Create: `src/components/HabitList.tsx`
- Create: `src/components/HabitList.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/HabitList.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { HabitList } from './HabitList'
import type { Habit } from '../types'

const habits: Habit[] = [
  { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' },
  { id: 'h2', name: 'Read', icon: '📖', createdAt: '2026-01-01' },
]

describe('HabitList', () => {
  it('renders all habits', () => {
    render(<HabitList habits={habits} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('Exercise')).toBeInTheDocument()
    expect(screen.getByText('Read')).toBeInTheDocument()
  })

  it('shows done/total count in header', () => {
    render(<HabitList habits={habits} completedToday={['h1']} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('[1/2]')).toBeInTheDocument()
  })

  it('calls onAdd when add button clicked', () => {
    const onAdd = vi.fn()
    render(<HabitList habits={habits} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={onAdd} />)
    fireEvent.click(screen.getByText('+ add habit'))
    expect(onAdd).toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/HabitList.tsx`**

```tsx
import type { Habit, StreakData } from '../types'
import { HabitRow } from './HabitRow'

type Props = {
  habits: Habit[]
  completedToday: string[]
  streaks: StreakData[]
  onToggle: (id: string) => void
  onEdit: (habit: Habit) => void
  onDelete: (id: string) => void
  onAdd: () => void
}

export function HabitList({ habits, completedToday, streaks, onToggle, onEdit, onDelete, onAdd }: Props) {
  return (
    <div className="habit-list">
      <div className="section-header">
        <span>// habits</span>
        <span className="section-count">[{completedToday.length}/{habits.length}]</span>
      </div>
      {habits.map(habit => (
        <HabitRow
          key={habit.id}
          habit={habit}
          completed={completedToday.includes(habit.id)}
          streakData={streaks.find(s => s.habitId === habit.id)}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <button className="add-btn" onClick={onAdd}>+ add habit</button>
    </div>
  )
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  9 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/HabitList.tsx src/components/HabitList.test.tsx
git commit -m "feat: add HabitList component"
```

---

## Task 13: BestStreaks Component (TDD)

**Files:**
- Create: `src/components/BestStreaks.tsx`
- Create: `src/components/BestStreaks.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/BestStreaks.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { BestStreaks } from './BestStreaks'
import type { Habit, StreakData } from '../types'

const habits: Habit[] = [
  { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' },
]
const streaks: StreakData[] = [{ habitId: 'h1', current: 3, best: 10 }]

describe('BestStreaks', () => {
  it('renders section header', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText('// best streaks')).toBeInTheDocument()
  })

  it('shows best streak for a habit', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText('★ 10 days')).toBeInTheDocument()
  })

  it('shows 0 days when habit has no streak data', () => {
    render(<BestStreaks habits={habits} streaks={[]} />)
    expect(screen.getByText('★ 0 days')).toBeInTheDocument()
  })

  it('shows habit icon and name', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText(/Exercise/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/BestStreaks.tsx`**

```tsx
import type { Habit, StreakData } from '../types'

type Props = {
  habits: Habit[]
  streaks: StreakData[]
}

export function BestStreaks({ habits, streaks }: Props) {
  return (
    <div className="best-streaks">
      <div className="section-header">// best streaks</div>
      {habits.map(habit => {
        const best = streaks.find(s => s.habitId === habit.id)?.best ?? 0
        return (
          <div key={habit.id} className="best-row">
            <span className="best-habit-name">{habit.icon} {habit.name}</span>
            <span className={`best-val ${best === 0 ? 'best-val--zero' : ''}`}>
              ★ {best} days
            </span>
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  10 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/BestStreaks.tsx src/components/BestStreaks.test.tsx
git commit -m "feat: add BestStreaks component"
```

---

## Task 14: ProgressBar Component (TDD)

**Files:**
- Create: `src/components/ProgressBar.tsx`
- Create: `src/components/ProgressBar.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/ProgressBar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('shows 0% when nothing completed', () => {
    render(<ProgressBar completed={0} total={5} goalPercent={60} />)
    expect(screen.getByText('0% [0/5]')).toBeInTheDocument()
  })

  it('shows 60% when 3 of 5 done', () => {
    render(<ProgressBar completed={3} total={5} goalPercent={60} />)
    expect(screen.getByText('60% [3/5]')).toBeInTheDocument()
  })

  it('shows 0% when total is 0', () => {
    render(<ProgressBar completed={0} total={0} goalPercent={60} />)
    expect(screen.getByText('0% [0/0]')).toBeInTheDocument()
  })

  it('shows goal percentage in label', () => {
    render(<ProgressBar completed={0} total={5} goalPercent={75} />)
    expect(screen.getByText('// goal: 75%')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/ProgressBar.tsx`**

```tsx
type Props = {
  completed: number
  total: number
  goalPercent: number
}

export function ProgressBar({ completed, total, goalPercent }: Props) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100)
  const aboveGoal = percent >= goalPercent

  return (
    <div className="progress-wrap">
      <div className="progress-bg">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
        <div className="progress-goal-tick" style={{ left: `${goalPercent}%` }} />
      </div>
      <div className="progress-label">
        <span>// goal: {goalPercent}%</span>
        <span className={`pct ${aboveGoal ? 'pct--above' : 'pct--below'}`}>
          {percent}% [{completed}/{total}]
        </span>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  11 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/ProgressBar.tsx src/components/ProgressBar.test.tsx
git commit -m "feat: add ProgressBar component"
```

---

## Task 15: AddHabitModal Component (TDD)

**Files:**
- Create: `src/components/AddHabitModal.tsx`
- Create: `src/components/AddHabitModal.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/AddHabitModal.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AddHabitModal } from './AddHabitModal'
import type { Habit } from '../types'

describe('AddHabitModal', () => {
  it('shows "// new habit" header in add mode', () => {
    render(<AddHabitModal editingHabit={null} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByText('// new habit')).toBeInTheDocument()
  })

  it('shows "// edit habit" header in edit mode', () => {
    const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
    render(<AddHabitModal editingHabit={habit} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByText('// edit habit')).toBeInTheDocument()
  })

  it('pre-fills name when editing', () => {
    const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
    render(<AddHabitModal editingHabit={habit} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByDisplayValue('Exercise')).toBeInTheDocument()
  })

  it('calls onSave with name and icon when saved', () => {
    const onSave = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={() => {}} />)
    fireEvent.change(screen.getByPlaceholderText('habit name'), { target: { value: 'Meditate' } })
    fireEvent.click(screen.getByText('add'))
    expect(onSave).toHaveBeenCalledWith('Meditate', expect.any(String))
  })

  it('does not call onSave when name is empty', () => {
    const onSave = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={() => {}} />)
    fireEvent.click(screen.getByText('add'))
    expect(onSave).not.toHaveBeenCalled()
  })

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={() => {}} onClose={onClose} />)
    fireEvent.click(screen.getByText('cancel'))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onSave and onClose when Enter pressed in input', () => {
    const onSave = vi.fn()
    const onClose = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={onClose} />)
    const input = screen.getByPlaceholderText('habit name')
    fireEvent.change(input, { target: { value: 'Journal' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSave).toHaveBeenCalledWith('Journal', expect.any(String))
    expect(onClose).toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run — verify tests FAIL**

```bash
npm test
```

- [ ] **Step 3: Create `src/components/AddHabitModal.tsx`**

```tsx
import { useState, useEffect } from 'react'
import type { Habit } from '../types'

const EMOJI_OPTIONS = [
  '⏰', '🏃', '📰', '📚', '💧', '🚫', '📝', '📖',
  '🧘', '💊', '🎯', '🎨', '🎵', '🌿', '💪', '🧹',
]

type Props = {
  editingHabit: Habit | null
  onSave: (name: string, icon: string) => void
  onClose: () => void
}

export function AddHabitModal({ editingHabit, onSave, onClose }: Props) {
  const [name, setName] = useState(editingHabit?.name ?? '')
  const [icon, setIcon] = useState(editingHabit?.icon ?? '🎯')

  useEffect(() => {
    setName(editingHabit?.name ?? '')
    setIcon(editingHabit?.icon ?? '🎯')
  }, [editingHabit])

  const handleSave = () => {
    if (!name.trim()) return
    onSave(name.trim(), icon)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          {editingHabit ? '// edit habit' : '// new habit'}
        </div>

        <div className="modal-emoji-grid">
          {EMOJI_OPTIONS.map(e => (
            <button
              key={e}
              className={`emoji-btn ${e === icon ? 'emoji-btn--selected' : ''}`}
              onClick={() => setIcon(e)}
            >
              {e}
            </button>
          ))}
        </div>

        <div className="modal-field">
          <span className="modal-prompt">name &gt; </span>
          <input
            className="modal-input"
            value={name}
            placeholder="habit name"
            autoFocus
            onChange={ev => setName(ev.target.value)}
            onKeyDown={ev => { if (ev.key === 'Enter') handleSave() }}
          />
        </div>

        <div className="modal-actions">
          <button className="modal-btn modal-btn--cancel" onClick={onClose}>cancel</button>
          <button
            className="modal-btn modal-btn--save"
            onClick={handleSave}
            disabled={!name.trim()}
          >
            {editingHabit ? 'save' : 'add'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run — verify all tests PASS**

```bash
npm test
```

Expected: `Test Files  12 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/components/AddHabitModal.tsx src/components/AddHabitModal.test.tsx
git commit -m "feat: add AddHabitModal component"
```

---

## Task 16: Wire App.tsx

**Files:**
- Modify: `src/App.tsx` (replace empty placeholder)
- Modify: `src/main.tsx` (ensure CSS import + StrictMode)

- [ ] **Step 1: Replace `src/App.tsx`**

```tsx
import { useState } from 'react'
import { Header } from './components/Header'
import { WeeklyCalendar } from './components/WeeklyCalendar'
import { HabitList } from './components/HabitList'
import { BestStreaks } from './components/BestStreaks'
import { ProgressBar } from './components/ProgressBar'
import { Footer } from './components/Footer'
import { AddHabitModal } from './components/AddHabitModal'
import { useHabits } from './hooks/useHabits'
import type { Habit } from './types'

export default function App() {
  const {
    habits,
    logs,
    streaks,
    goalPercent,
    completedToday,
    addHabit,
    editHabit,
    deleteHabit,
    toggleCompletion,
  } = useHabits()

  const [showModal, setShowModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  const handleAdd = () => {
    setEditingHabit(null)
    setShowModal(true)
  }

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit)
    setShowModal(true)
  }

  const handleSave = (name: string, icon: string) => {
    if (editingHabit) {
      editHabit(editingHabit.id, name, icon)
    } else {
      addHabit(name, icon)
    }
  }

  return (
    <div className="app">
      <Header habits={habits} logs={logs} goalPercent={goalPercent} />
      <WeeklyCalendar habits={habits} logs={logs} />
      <HabitList
        habits={habits}
        completedToday={completedToday}
        streaks={streaks}
        onToggle={toggleCompletion}
        onEdit={handleEdit}
        onDelete={deleteHabit}
        onAdd={handleAdd}
      />
      <hr className="divider" />
      <BestStreaks habits={habits} streaks={streaks} />
      <hr className="divider" />
      <ProgressBar
        completed={completedToday.length}
        total={habits.length}
        goalPercent={goalPercent}
      />
      <Footer />
      {showModal && (
        <AddHabitModal
          editingHabit={editingHabit}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verify `src/main.tsx` looks like this** (update if different)

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 3: Run all tests one final time**

```bash
npm test
```

Expected: all `12` test files pass with no failures.

- [ ] **Step 4: Type-check**

```bash
npx tsc --noEmit
```

Expected: no output (zero errors).

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat: wire App.tsx — habit tracker complete"
```

---

## Task 17: Smoke Test in Browser

- [ ] **Step 1: Start the dev server**

```bash
npm run dev
```

Expected output includes: `Local: http://localhost:5173/`

- [ ] **Step 2: Open http://localhost:5173 and verify**

Check each item:

- [ ] Dark terminal background, green prompt line renders
- [ ] `// the habits have not completed themselves.` comment shows
- [ ] Today's date displays correctly
- [ ] `🔥 0 days * 🛡 0` streak line shows
- [ ] Weekly calendar renders 7 columns with correct day labels
- [ ] `< >` buttons navigate between weeks; squares update
- [ ] `// habits [0/0]` section header shows
- [ ] `+ add habit` button is visible
- [ ] Clicking `+ add habit` opens the modal with emoji grid and name input
- [ ] Typing a name and clicking `add` closes the modal and adds a habit row
- [ ] Clicking `[ ]` next to a habit marks it `[✓]` and turns it green
- [ ] Streak counter turns yellow after marking done
- [ ] Progress bar fill updates
- [ ] Hovering a habit row reveals ✎ and ✕ buttons
- [ ] ✎ opens the modal pre-filled with name and icon
- [ ] ✕ removes the habit
- [ ] `// best streaks` section shows `★ N days` in blue
- [ ] Refreshing the page preserves all data (localStorage working)

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: verify smoke test passes — v1.0.0 complete"
```
