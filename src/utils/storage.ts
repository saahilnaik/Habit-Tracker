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
    const parsed = JSON.parse(raw)
    return { ...getDefaultState(), ...parsed } as AppState
  } catch {
    return getDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
