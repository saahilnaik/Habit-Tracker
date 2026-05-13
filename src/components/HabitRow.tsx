import { useState } from 'react'
import type { Habit, StreakData } from '../types'

type Props = {
  habit: Habit
  completed: boolean
  streakData: StreakData | undefined
  onToggle: (id: string) => void
  onEdit: (habit: Habit) => void
  onDelete: (id: string) => void
}

export function HabitRow({ habit, completed, streakData, onToggle, onEdit, onDelete }: Props) {
  const [hovered, setHovered] = useState(false)
  const current = streakData?.current ?? 0

  return (
    <div
      className={`habit-row ${completed ? 'habit-row--done' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="habit-left">
        <button className="habit-checkbox" onClick={() => onToggle(habit.id)}>
          {completed ? '[✓]' : '[ ]'}
        </button>
        <span className="habit-icon">{habit.icon}</span>
        <span className="habit-name">{habit.name}</span>
      </div>
      <div className="habit-right">
        {hovered ? (
          <div className="habit-actions">
            <button className="action-btn" onClick={() => onEdit(habit)}>✎</button>
            <button className="action-btn action-btn--delete" onClick={() => onDelete(habit.id)}>✕</button>
          </div>
        ) : (
          <span className={`streak ${current > 0 ? 'streak--hot' : 'streak--cold'}`}>
            🔥 {current}
          </span>
        )}
      </div>
    </div>
  )
}
