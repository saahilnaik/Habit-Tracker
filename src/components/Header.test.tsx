import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Header } from './Header'
import { today } from '../utils/dates'
import type { Habit, DayLog } from '../types'

describe('Header', () => {
  it('renders the shell prompt', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText('you')).toBeInTheDocument()
    expect(screen.getByText('daily')).toBeInTheDocument()
  })

  it('renders the sarcastic comment', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText(/the habits have not completed themselves/)).toBeInTheDocument()
  })

  it('renders 0 overall streak when there are no logs', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText(/0 days/)).toBeInTheDocument()
  })

  it('renders overall streak when goal is met', () => {
    const habits: Habit[] = [{ id: 'h1', name: 'Exercise', icon: '🏃', createdAt: '2026-01-01' }]
    const logs: DayLog[] = [{ date: today(), completedIds: ['h1'] }]
    render(<Header habits={habits} logs={logs} goalPercent={60} />)
    expect(screen.getByText(/1 days/)).toBeInTheDocument()
  })

  it('renders today\'s date', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    // formatDisplayDate returns "Weekday, Month DD YYYY" — just check year is present
    expect(screen.getByText(/2026/)).toBeInTheDocument()
  })

  it('renders shield count as 0', () => {
    render(<Header habits={[]} logs={[]} goalPercent={60} />)
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})
