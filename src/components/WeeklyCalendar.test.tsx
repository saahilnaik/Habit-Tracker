import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { WeeklyCalendar } from './WeeklyCalendar'

describe('WeeklyCalendar', () => {
  it('renders 7 day labels', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    ;['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
      expect(screen.getByText(day)).toBeInTheDocument()
    })
  })

  it('renders < and > navigation buttons', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    expect(screen.getByText('<')).toBeInTheDocument()
    expect(screen.getByText('>')).toBeInTheDocument()
  })

  it('clicking < still renders navigation buttons after week changes', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    fireEvent.click(screen.getByText('<'))
    expect(screen.getByText('<')).toBeInTheDocument()
    expect(screen.getByText('>')).toBeInTheDocument()
  })
})
