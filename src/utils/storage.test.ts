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
