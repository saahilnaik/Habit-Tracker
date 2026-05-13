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

  it('stops counting when a gap occurs in past history', () => {
    const logs: DayLog[] = [
      { date: addDays(today(), -1), completedIds: ['h1'] },
      // gap at -2
      { date: addDays(today(), -3), completedIds: ['h1'] },
    ]
    expect(calculateCurrentStreak('h1', logs)).toBe(1)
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
