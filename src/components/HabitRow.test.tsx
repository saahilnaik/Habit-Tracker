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
})
