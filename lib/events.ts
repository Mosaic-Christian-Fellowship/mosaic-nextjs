const DEFAULT_PREFIX_PATTERN = /^mosaic christian fellowship\s*[-–]\s*/i

const DEFAULT_LOCATION_TOKENS = [
  'mosaic christian fellowship',
  '119 rockland',
  'rockland ave',
  '147 walnut',
  'northvale, nj',
]

export function displayableLocation(loc: string | null | undefined): string | null {
  if (!loc) return null
  let trimmed = loc.trim()
  if (!trimmed) return null
  trimmed = trimmed.replace(DEFAULT_PREFIX_PATTERN, '').trim()
  if (!trimmed) return null
  const lower = trimmed.toLowerCase()
  if (DEFAULT_LOCATION_TOKENS.some((token) => lower.includes(token))) return null
  return trimmed
}

// The church is in New Jersey and the server runs in UTC, so every date is
// formatted in Eastern time.
const TIME_ZONE = 'America/New_York'

type EventDates = { startsAt: string; endsAt: string; allDay?: boolean }

function dayParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { month: get('month'), day: get('day'), year: get('year') }
}

function isMultiDay(e: EventDates): boolean {
  const a = dayParts(e.startsAt)
  const b = dayParts(e.endsAt)
  return a.day !== b.day || a.month !== b.month || a.year !== b.year
}

/** A multi-day event that has already begun. */
function isOngoing(e: EventDates, now: number): boolean {
  return Date.parse(e.startsAt) < now && isMultiDay(e)
}

export function isUpcoming(e: EventDates, now = Date.now()): boolean {
  return Date.parse(e.endsAt) >= now
}

/** Soonest first, with events already running for days after the ones still to come. */
export function compareEvents(a: EventDates, b: EventDates, now = Date.now()): number {
  return (
    Number(isOngoing(a, now)) - Number(isOngoing(b, now)) || a.startsAt.localeCompare(b.startsAt)
  )
}

export function formatEventDates(e: EventDates, now = Date.now()): string {
  const a = dayParts(e.startsAt)
  const b = dayParts(e.endsAt)
  if (!isMultiDay(e)) return `${a.month} ${a.day}, ${a.year}`
  if (isOngoing(e, now)) return `Through ${b.month} ${b.day}, ${b.year}`
  if (a.year !== b.year) return `${a.month} ${a.day}, ${a.year} – ${b.month} ${b.day}, ${b.year}`
  if (a.month !== b.month) return `${a.month} ${a.day} – ${b.month} ${b.day}, ${b.year}`
  return `${a.month} ${a.day}–${b.day}, ${b.year}`
}

/** Null for all-day and multi-day events, where a start and end time would mislead. */
export function formatEventTimes(e: EventDates): string | null {
  if (e.allDay || isMultiDay(e)) return null
  const time = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-US', {
      timeZone: TIME_ZONE,
      hour: 'numeric',
      minute: '2-digit',
    })
  return e.startsAt === e.endsAt ? time(e.startsAt) : `${time(e.startsAt)} – ${time(e.endsAt)}`
}

export function formatEventWhen(e: EventDates, now = Date.now()): string {
  return [formatEventDates(e, now), formatEventTimes(e)].filter(Boolean).join(' · ')
}

/** The two lines of a tile's date badge. */
export function eventBadge(e: EventDates, now = Date.now()): { label: string; value: string } {
  const ongoing = isOngoing(e, now)
  const { month, day } = dayParts(ongoing ? e.endsAt : e.startsAt)
  const short = month.slice(0, 3).toUpperCase()
  return ongoing ? { label: 'UNTIL', value: `${short} ${day}` } : { label: short, value: day }
}

/** Planning Center descriptions are HTML; cards show them as one line of text. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}
