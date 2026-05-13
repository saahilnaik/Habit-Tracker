import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { HabitList } from './HabitList'
import type { Habit } from '../types'

const habits: Habit[] = [
  { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' },
  { id: 'h2', name: 'Read', icon: '📖', createdAt: '2026-01-01' },
]

describe('HabitList', () => {
  it('renders all habits', () => {
    render(<HabitList habits={habits} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('Exercise')).toBeInTheDocument()
    expect(screen.getByText('Read')).toBeInTheDocument()
  })

  it('shows done/total count in header', () => {
    render(<HabitList habits={habits} completedToday={['h1']} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('[1/2]')).toBeInTheDocument()
  })

  it('calls onAdd when add button clicked', () => {
    const onAdd = vi.fn()
    render(<HabitList habits={habits} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={onAdd} />)
    fireEvent.click(screen.getByText('+ add habit'))
    expect(onAdd).toHaveBeenCalled()
  })

  it('shows 0/0 when no habits', () => {
    render(<HabitList habits={[]} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('[0/0]')).toBeInTheDocument()
  })

  it('renders section header with // habits label', () => {
    render(<HabitList habits={habits} completedToday={[]} streaks={[]} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} onAdd={() => {}} />)
    expect(screen.getByText('// habits')).toBeInTheDocument()
  })
})
