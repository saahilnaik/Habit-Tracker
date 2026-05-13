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

  it("today's date cell has cal-num--today class and * prefix", () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    // today() returns YYYY-MM-DD; getDate() extracts just the day number
    const todayDate = new Date().getDate()
    const todayCell = screen.getByText(`*${todayDate}`)
    expect(todayCell).toBeInTheDocument()
    expect(todayCell.className).toContain('cal-num--today')
  })

  it('renders 7 color squares with data-testid attributes', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    // WeeklyCalendar assigns data-testid="cal-sq-YYYY-MM-DD" to each square
    const squares = document.querySelectorAll('[data-testid^="cal-sq-"]')
    expect(squares).toHaveLength(7)
  })

  it('future date squares get cal-sq--future class', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    // Find any square with a future date — collect all testids and check their class
    const squares = Array.from(document.querySelectorAll('[data-testid^="cal-sq-"]'))
    const futureSquares = squares.filter(sq => sq.className.includes('cal-sq--future'))
    // Today is Tuesday 2026-05-13, so Wed-Sat of this week are future
    expect(futureSquares.length).toBeGreaterThan(0)
  })

  it('clicking > still renders navigation buttons after week changes', () => {
    render(<WeeklyCalendar habits={[]} logs={[]} />)
    fireEvent.click(screen.getByText('>'))
    expect(screen.getByText('<')).toBeInTheDocument()
    expect(screen.getByText('>')).toBeInTheDocument()
  })
})
