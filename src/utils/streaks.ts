import type { Habit, DayLog, StreakData } from '../types'
import { today, addDays } from './dates'

export function calculateCurrentStreak(habitId: string, logs: DayLog[]): number {
  const logMap = new Map(logs.map(l => [l.date, l.completedIds]))
  let streak = 0
  let date = today()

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
    const count = new Set(logMap.get(dateStr) ?? []).size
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
