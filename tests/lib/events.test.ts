import { describe, it, expect } from 'vitest'
import { compareEvents, formatEventDates, formatEventTimes, formatEventWhen } from '@/lib/events'

const now = Date.parse('2026-12-25T12:00:00Z')
const lunch = { startsAt: '2027-01-24T18:30:00Z', endsAt: '2027-01-24T20:00:00Z' }
const evening = { startsAt: '2026-12-30T00:30:00Z', endsAt: '2026-12-30T02:30:00Z' }
const retreat = { startsAt: '2027-01-15T22:00:00Z', endsAt: '2027-01-17T20:30:00Z' }
const drive = { startsAt: '2026-11-29T13:00:00Z', endsAt: '2027-02-02T04:45:00Z' }

describe('event dates', () => {
  it('uses Eastern time whatever the server time zone', () => {
    expect(formatEventWhen(lunch, now)).toBe('January 24, 2027 · 1:30 PM – 3:00 PM')
    expect(formatEventDates(evening, now)).toBe('December 29, 2026')
  })

  it('shows a range for multi-day events, and the end date once one has begun', () => {
    expect(formatEventDates(retreat, now)).toBe('January 15–17, 2027')
    expect(formatEventTimes(retreat)).toBeNull()
    expect(formatEventDates(drive, now)).toBe('Through February 1, 2027')
  })

  it('puts events still to come ahead of ones already running', () => {
    expect([drive, lunch, evening].sort((a, b) => compareEvents(a, b, now))).toEqual([evening, lunch, drive])
  })
})
