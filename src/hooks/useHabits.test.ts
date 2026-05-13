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
