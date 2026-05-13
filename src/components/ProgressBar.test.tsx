import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('shows 0% when nothing completed', () => {
    render(<ProgressBar completed={0} total={5} goalPercent={60} />)
    expect(screen.getByText('0% [0/5]')).toBeInTheDocument()
  })

  it('shows 60% when 3 of 5 done', () => {
    render(<ProgressBar completed={3} total={5} goalPercent={60} />)
    expect(screen.getByText('60% [3/5]')).toBeInTheDocument()
  })

  it('shows 0% when total is 0', () => {
    render(<ProgressBar completed={0} total={0} goalPercent={60} />)
    expect(screen.getByText('0% [0/0]')).toBeInTheDocument()
  })

  it('shows goal percentage in label', () => {
    render(<ProgressBar completed={0} total={5} goalPercent={75} />)
    expect(screen.getByText('// goal: 75%')).toBeInTheDocument()
  })

  it('applies pct--above class when at or above goal', () => {
    render(<ProgressBar completed={4} total={5} goalPercent={60} />)
    const pctEl = screen.getByText('80% [4/5]')
    expect(pctEl.className).toContain('pct--above')
  })

  it('applies pct--below class when below goal', () => {
    render(<ProgressBar completed={2} total={5} goalPercent={60} />)
    const pctEl = screen.getByText('40% [2/5]')
    expect(pctEl.className).toContain('pct--below')
  })
})
