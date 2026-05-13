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
