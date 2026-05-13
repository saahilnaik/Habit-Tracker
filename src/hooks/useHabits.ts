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
          logs = completedIds.length === 0
            ? prev.logs.filter(l => l.date !== date)
            : prev.logs.map(l => (l.date === date ? { ...l, completedIds } : l))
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
