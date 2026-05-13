import { describe, it, expect } from 'vitest'
import {
  toDateString,
  today,
  formatDisplayDate,
  getWeekDates,
  addDays,
  isPast,
  isFuture,
  isToday,
} from './dates'

describe('toDateString', () => {
  it('formats a Date as YYYY-MM-DD', () => {
    expect(toDateString(new Date('2026-05-13T10:00:00'))).toBe('2026-05-13')
  })
})

describe('today', () => {
  it('returns a string matching YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('formatDisplayDate', () => {
  it('formats 2026-05-13 as "Wednesday, May 13 2026"', () => {
    expect(formatDisplayDate('2026-05-13')).toBe('Wednesday, May 13 2026')
  })
})

describe('addDays', () => {
  it('adds positive days', () => {
    expect(addDays('2026-05-13', 3)).toBe('2026-05-16')
  })
  it('subtracts days when negative', () => {
    expect(addDays('2026-05-13', -1)).toBe('2026-05-12')
  })
  it('handles month rollover', () => {
    expect(addDays('2026-05-31', 1)).toBe('2026-06-01')
  })
})

describe('isToday / isPast / isFuture', () => {
  it('isToday is true for today', () => {
    expect(isToday(today())).toBe(true)
  })
  it('isPast is true for yesterday', () => {
    expect(isPast(addDays(today(), -1))).toBe(true)
  })
  it('isFuture is true for tomorrow', () => {
    expect(isFuture(addDays(today(), 1))).toBe(true)
  })
})

describe('getWeekDates', () => {
  it('returns 7 dates', () => {
    expect(getWeekDates(new Date('2026-05-13'))).toHaveLength(7)
  })
  it('starts on Sunday', () => {
    const week = getWeekDates(new Date('2026-05-13')) // Wednesday
    expect(week[0].getDay()).toBe(0)
  })
  it('ends on Saturday', () => {
    const week = getWeekDates(new Date('2026-05-13'))
    expect(week[6].getDay()).toBe(6)
  })
})
