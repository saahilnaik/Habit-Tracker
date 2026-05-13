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
