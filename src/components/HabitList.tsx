import type { Habit, StreakData } from '../types'
import { HabitRow } from './HabitRow'

type Props = {
  habits: Habit[]
  completedToday: string[]
  streaks: StreakData[]
  onToggle: (id: string) => void
  onEdit: (habit: Habit) => void
  onDelete: (id: string) => void
  onAdd: () => void
}

export function HabitList({ habits, completedToday, streaks, onToggle, onEdit, onDelete, onAdd }: Props) {
  return (
    <div className="habit-list">
      <div className="section-header">
        <span>// habits</span>
        <span className="section-count">[{completedToday.length}/{habits.length}]</span>
      </div>
      {habits.map(habit => (
        <HabitRow
          key={habit.id}
          habit={habit}
          completed={completedToday.includes(habit.id)}
          streakData={streaks.find(s => s.habitId === habit.id)}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <button className="add-btn" onClick={onAdd}>+ add habit</button>
    </div>
  )
}
