import type { Habit, DayLog } from '../types'
import { useCalendar } from '../hooks/useCalendar'
import { toDateString, today } from '../utils/dates'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type Props = {
  habits: Habit[]
  logs: DayLog[]
}

export function WeeklyCalendar({ habits, logs }: Props) {
  const { weekDates, goToPrevWeek, goToNextWeek, getSquareColor } = useCalendar(habits, logs)
  const todayStr = today()

  return (
    <div className="calendar">
      <div className="cal-row">
        <button className="cal-nav" onClick={goToPrevWeek}>&lt;</button>
        {DAY_LABELS.map(label => (
          <span key={label} className="cal-day-label">{label}</span>
        ))}
        <button className="cal-nav" onClick={goToNextWeek}>&gt;</button>
      </div>

      <div className="cal-row">
        <span />
        {weekDates.map(date => {
          const str = toDateString(date)
          const isToday = str === todayStr
          return (
            <span
              key={str}
              className={isToday ? 'cal-num cal-num--today' : 'cal-num'}
            >
              {isToday ? `*${date.getDate()}` : date.getDate()}
            </span>
          )
        })}
        <span />
      </div>

      <div className="cal-row">
        <span />
        {weekDates.map(date => {
          const color = getSquareColor(date)
          return (
            <div
              key={toDateString(date)}
              className={`cal-sq cal-sq--${color}`}
              data-testid={`cal-sq-${toDateString(date)}`}
            />
          )
        })}
        <span />
      </div>
    </div>
  )
}
