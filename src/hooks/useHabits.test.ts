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

  it('addHabit gives the habit a non-empty id and createdAt', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    expect(result.current.habits[0].id).toBeTruthy()
    expect(result.current.habits[0].createdAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('deleteHabit removes habit id from all DayLog completedIds', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.toggleCompletion(id) })
    act(() => { result.current.deleteHabit(id) })
    const anyLog = result.current.logs.some(l => l.completedIds.includes(id))
    expect(anyLog).toBe(false)
  })

  it('deleteHabit removes streak data for the habit', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.deleteHabit(id) })
    expect(result.current.streaks.find(s => s.habitId === id)).toBeUndefined()
  })

  it('toggleCompletion creates a DayLog entry when none exists', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    act(() => { result.current.toggleCompletion(id) })
    expect(result.current.logs.length).toBeGreaterThan(0)
    expect(result.current.logs[0].completedIds).toContain(id)
  })

  it('streaks are recalculated after toggleCompletion', () => {
    const { result } = renderHook(() => useHabits())
    act(() => { result.current.addHabit('Exercise', '🏃') })
    const id = result.current.habits[0].id
    expect(result.current.streaks.find(s => s.habitId === id)?.current).toBe(0)
    act(() => { result.current.toggleCompletion(id) })
    expect(result.current.streaks.find(s => s.habitId === id)?.current).toBe(1)
  })

  it('loads initial state from localStorage on mount', () => {
    const preloaded = {
      habits: [{ id: 'h99', name: 'Preloaded', icon: '⭐', createdAt: '2026-01-01' }],
      logs: [],
      streaks: [],
      goalPercent: 60,
    }
    mockStorage['habit-tracker-state'] = JSON.stringify(preloaded)
    const { result } = renderHook(() => useHabits())
    expect(result.current.habits[0].name).toBe('Preloaded')
  })
})
