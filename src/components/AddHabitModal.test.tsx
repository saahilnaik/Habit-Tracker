import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AddHabitModal } from './AddHabitModal'
import type { Habit } from '../types'

describe('AddHabitModal', () => {
  it('shows "// new habit" header in add mode', () => {
    render(<AddHabitModal editingHabit={null} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByText('// new habit')).toBeInTheDocument()
  })

  it('shows "// edit habit" header in edit mode', () => {
    const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
    render(<AddHabitModal editingHabit={habit} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByText('// edit habit')).toBeInTheDocument()
  })

  it('pre-fills name when editing', () => {
    const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
    render(<AddHabitModal editingHabit={habit} onSave={() => {}} onClose={() => {}} />)
    expect(screen.getByDisplayValue('Exercise')).toBeInTheDocument()
  })

  it('calls onSave with name and icon when saved', () => {
    const onSave = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={() => {}} />)
    fireEvent.change(screen.getByPlaceholderText('habit name'), { target: { value: 'Meditate' } })
    fireEvent.click(screen.getByText('add'))
    expect(onSave).toHaveBeenCalledWith('Meditate', expect.any(String))
  })

  it('does not call onSave when name is empty', () => {
    const onSave = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={() => {}} />)
    fireEvent.click(screen.getByText('add'))
    expect(onSave).not.toHaveBeenCalled()
  })

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={() => {}} onClose={onClose} />)
    fireEvent.click(screen.getByText('cancel'))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onSave and onClose when Enter pressed in input', () => {
    const onSave = vi.fn()
    const onClose = vi.fn()
    render(<AddHabitModal editingHabit={null} onSave={onSave} onClose={onClose} />)
    const input = screen.getByPlaceholderText('habit name')
    fireEvent.change(input, { target: { value: 'Journal' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSave).toHaveBeenCalledWith('Journal', expect.any(String))
    expect(onClose).toHaveBeenCalled()
  })
})
