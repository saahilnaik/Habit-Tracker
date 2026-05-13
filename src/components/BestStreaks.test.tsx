import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { BestStreaks } from './BestStreaks'
import type { Habit, StreakData } from '../types'

const habits: Habit[] = [
  { id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' },
]
const streaks: StreakData[] = [{ habitId: 'h1', current: 3, best: 10 }]

describe('BestStreaks', () => {
  it('renders section header', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText('// best streaks')).toBeInTheDocument()
  })

  it('shows best streak for a habit', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText('★ 10 days')).toBeInTheDocument()
  })

  it('shows 0 days when habit has no streak data', () => {
    render(<BestStreaks habits={habits} streaks={[]} />)
    expect(screen.getByText('★ 0 days')).toBeInTheDocument()
  })

  it('shows habit icon and name', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    expect(screen.getByText(/Exercise/)).toBeInTheDocument()
  })

  it('applies best-val--zero class when best is 0', () => {
    render(<BestStreaks habits={habits} streaks={[]} />)
    const val = screen.getByText('★ 0 days')
    expect(val.className).toContain('best-val--zero')
  })

  it('does NOT apply best-val--zero class when best > 0', () => {
    render(<BestStreaks habits={habits} streaks={streaks} />)
    const val = screen.getByText('★ 10 days')
    expect(val.className).not.toContain('best-val--zero')
  })
})
