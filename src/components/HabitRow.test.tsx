import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { HabitRow } from './HabitRow'
import type { Habit, StreakData } from '../types'

const habit: Habit = { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }
const streak: StreakData = { habitId: 'h1', current: 5, best: 10 }

describe('HabitRow', () => {
  it('renders unchecked checkbox when not completed', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('[ ]')).toBeInTheDocument()
  })

  it('renders checked checkbox when completed', () => {
    render(<HabitRow habit={habit} completed={true} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('[✓]')).toBeInTheDocument()
  })

  it('renders habit name', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('Exercise')).toBeInTheDocument()
  })

  it('renders streak count', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('🔥 5')).toBeInTheDocument()
  })

  it('calls onToggle with habit id when checkbox clicked', () => {
    const onToggle = vi.fn()
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={onToggle} onEdit={() => {}} onDelete={() => {}} />)
    fireEvent.click(screen.getByText('[ ]'))
    expect(onToggle).toHaveBeenCalledWith('h1')
  })

  it('shows grey streak when current is 0', () => {
    const zeroStreak: StreakData = { habitId: 'h1', current: 0, best: 0 }
    render(<HabitRow habit={habit} completed={false} streakData={zeroStreak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const streakEl = screen.getByText('🔥 0')
    expect(streakEl.className).toContain('streak--cold')
  })

  it('shows yellow streak when current > 0', () => {
    render(<HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const streakEl = screen.getByText('🔥 5')
    expect(streakEl.className).toContain('streak--hot')
  })

  it('applies habit-row--done class when completed', () => {
    const { container } = render(
      <HabitRow habit={habit} completed={true} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />
    )
    expect(container.firstChild as Element).toHaveClass('habit-row--done')
  })

  it('calls onEdit with full habit object when edit button hovered and clicked', () => {
    const onEdit = vi.fn()
    const { container } = render(
      <HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={onEdit} onDelete={() => {}} />
    )
    fireEvent.mouseEnter(container.firstChild as Element)
    fireEvent.click(screen.getByText('✎'))
    expect(onEdit).toHaveBeenCalledWith(habit)
  })

  it('calls onDelete with habit id when delete button hovered and clicked', () => {
    const onDelete = vi.fn()
    const { container } = render(
      <HabitRow habit={habit} completed={false} streakData={streak} onToggle={() => {}} onEdit={() => {}} onDelete={onDelete} />
    )
    fireEvent.mouseEnter(container.firstChild as Element)
    fireEvent.click(screen.getByText('✕'))
    expect(onDelete).toHaveBeenCalledWith('h1')
  })

  it('defaults streak to 0 when streakData is undefined', () => {
    render(
      <HabitRow habit={habit} completed={false} streakData={undefined} onToggle={() => {}} onEdit={() => {}} onDelete={() => {}} />
    )
    expect(screen.getByText('🔥 0')).toBeInTheDocument()
  })
})
