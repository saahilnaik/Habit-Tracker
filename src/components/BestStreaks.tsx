import type { Habit, StreakData } from '../types'

type Props = {
  habits: Habit[]
  streaks: StreakData[]
}

export function BestStreaks({ habits, streaks }: Props) {
  return (
    <div className="best-streaks">
      <div className="section-header">// best streaks</div>
      {habits.map(habit => {
        const best = streaks.find(s => s.habitId === habit.id)?.best ?? 0
        return (
          <div key={habit.id} className="best-row">
            <span className="best-habit-name">{habit.icon} {habit.name}</span>
            <span className={`best-val ${best === 0 ? 'best-val--zero' : ''}`}>
              ★ {best} days
            </span>
          </div>
        )
      })}
    </div>
  )
}
