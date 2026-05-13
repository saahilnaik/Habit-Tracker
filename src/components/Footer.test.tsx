import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Footer } from './Footer'

describe('Footer', () => {
  it('renders the done mark with correct text', () => {
    render(<Footer />)
    expect(screen.getByText('[✓] habit.tracker')).toBeInTheDocument()
  })

  it('renders done mark with footer-mark class', () => {
    render(<Footer />)
    const mark = screen.getByText('[✓] habit.tracker')
    expect(mark.className).toContain('footer-mark')
  })

  it('renders version string', () => {
    render(<Footer />)
    expect(screen.getByText('v1.0.0')).toBeInTheDocument()
  })
})
