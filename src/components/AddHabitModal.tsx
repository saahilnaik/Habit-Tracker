import { useState, useEffect } from 'react'
import type { Habit } from '../types'

const EMOJI_OPTIONS = [
  '⏰', '🏃', '📰', '📚', '💧', '🚫', '📝', '📖',
  '🧘', '💊', '🎯', '🎨', '🎵', '🌿', '💪', '🧹',
]

type Props = {
  editingHabit: Habit | null
  onSave: (name: string, icon: string) => void
  onClose: () => void
}

export function AddHabitModal({ editingHabit, onSave, onClose }: Props) {
  const [name, setName] = useState(editingHabit?.name ?? '')
  const [icon, setIcon] = useState(editingHabit?.icon ?? '🎯')

  useEffect(() => {
    setName(editingHabit?.name ?? '')
    setIcon(editingHabit?.icon ?? '🎯')
  }, [editingHabit])

  const handleSave = () => {
    if (!name.trim()) return
    onSave(name.trim(), icon)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          {editingHabit ? '// edit habit' : '// new habit'}
        </div>

        <div className="modal-emoji-grid">
          {EMOJI_OPTIONS.map(e => (
            <button
              key={e}
              className={`emoji-btn ${e === icon ? 'emoji-btn--selected' : ''}`}
              onClick={() => setIcon(e)}
            >
              {e}
            </button>
          ))}
        </div>

        <div className="modal-field">
          <span className="modal-prompt">name &gt; </span>
          <input
            className="modal-input"
            value={name}
            placeholder="habit name"
            autoFocus
            onChange={ev => setName(ev.target.value)}
            onKeyDown={ev => { if (ev.key === 'Enter') handleSave() }}
          />
        </div>

        <div className="modal-actions">
          <button className="modal-btn modal-btn--cancel" onClick={onClose}>cancel</button>
          <button
            className="modal-btn modal-btn--save"
            onClick={handleSave}
            disabled={!name.trim()}
          >
            {editingHabit ? 'save' : 'add'}
          </button>
        </div>
      </div>
    </div>
  )
}
