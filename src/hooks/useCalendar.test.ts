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
