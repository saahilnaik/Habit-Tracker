import { useState } from 'react'
import { Header } from './components/Header'
import { WeeklyCalendar } from './components/WeeklyCalendar'
import { HabitList } from './components/HabitList'
import { BestStreaks } from './components/BestStreaks'
import { ProgressBar } from './components/ProgressBar'
import { Footer } from './components/Footer'
import { AddHabitModal } from './components/AddHabitModal'
import { useHabits } from './hooks/useHabits'
import type { Habit } from './types'

export default function App() {
  const {
    habits,
    logs,
    streaks,
    goalPercent,
    completedToday,
    addHabit,
    editHabit,
    deleteHabit,
    toggleCompletion,
  } = useHabits()

  const [showModal, setShowModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  const handleAdd = () => {
    setEditingHabit(null)
    setShowModal(true)
  }

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit)
    setShowModal(true)
  }

  const handleSave = (name: string, icon: string) => {
    if (editingHabit) {
      editHabit(editingHabit.id, name, icon)
    } else {
      addHabit(name, icon)
    }
  }

  return (
    <div className="app">
      <Header habits={habits} logs={logs} goalPercent={goalPercent} />
      <WeeklyCalendar habits={habits} logs={logs} />
      <HabitList
        habits={habits}
        completedToday={completedToday}
        streaks={streaks}
        onToggle={toggleCompletion}
        onEdit={handleEdit}
        onDelete={deleteHabit}
        onAdd={handleAdd}
      />
      <hr className="divider" />
      <BestStreaks habits={habits} streaks={streaks} />
      <hr className="divider" />
      <ProgressBar
        completed={completedToday.length}
        total={habits.length}
        goalPercent={goalPercent}
      />
      <Footer />
      {showModal && (
        <AddHabitModal
          editingHabit={editingHabit}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
