import type { Habit, DayLog } from '../types'
import { formatDisplayDate, today } from '../utils/dates'
import { calculateOverallStreak } from '../utils/streaks'

type Props = {
  habits: Habit[]
  logs: DayLog[]
  goalPercent: number
}

export function Header({ habits, logs, goalPercent }: Props) {
  const overallStreak = calculateOverallStreak(habits, logs, goalPercent)
  const displayDate = formatDisplayDate(today())

  return (
    <div className="header">
      <div className="prompt-line">
        <span>you</span>
        <span className="prompt-bracket">[pro]</span>
        <span>@habit.tracker </span>
        <span className="prompt-hash"># </span>
        <span>daily</span>
      </div>
      <div className="comment">// the habits have not completed themselves.</div>
      <div className="comment">// as usual.</div>
      <div className="date-line">📅 {displayDate}</div>
      <div className="streak-line">
        <span className="streak-fire">🔥</span>
        <span> {overallStreak} days</span>
        <span> * </span>
        <span className="streak-shield">🛡</span>
        <span> 0</span>
      </div>
    </div>
  )
}
