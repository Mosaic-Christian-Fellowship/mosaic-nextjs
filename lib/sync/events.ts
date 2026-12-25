import { pcoFetch, type PcoRecord } from '../pco'
import type { EventData } from '../api'

export type { EventData }

export const CHURCH_CENTER_EVENTS_URL = 'https://njmosaic.churchcenter.com/registrations/events'

/**
 * Ids of the signups staff list publicly on Church Center.
 *
 * The API has no listed/unlisted field: an unlisted signup looks the same as a
 * public one, so the public page is the only place that setting shows. Throws
 * when it finds nothing, so a failed read or a page redesign keeps the last
 * good events instead of publishing unlisted ones.
 */
export async function fetchListedSignupIds(): Promise<Set<string>> {
  const res = await fetch(CHURCH_CENTER_EVENTS_URL, { signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`Church Center events page error: ${res.status}`)
  const html = await res.text()
  const ids = new Set([...html.matchAll(/\/registrations\/events\/(\d+)/g)].map((m) => m[1]))
  if (ids.size === 0) throw new Error('No signups found on the Church Center events page')
  return ids
}

function relatedIds(record: PcoRecord, name: string): string[] {
  const data = record.relationships?.[name]?.data
  if (!data) return []
  return (Array.isArray(data) ? data : [data]).map((d) => d.id)
}

/** Public events: signups that are listed on Church Center, open, and have a date that hasn't ended. */
export async function syncEvents(): Promise<EventData[]> {
  const [listed, response] = await Promise.all([
    fetchListedSignupIds(),
    pcoFetch('/registrations/v2/signups', {
      filter: 'unarchived',
      per_page: '100',
      include: 'signup_times,signup_location',
    }),
  ])

  const signups = Array.isArray(response.data) ? response.data : [response.data]
  const included = new Map((response.included ?? []).map((r) => [`${r.type}:${r.id}`, r]))
  const now = Date.now()
  const events: EventData[] = []

  for (const signup of signups) {
    const a = signup.attributes
    if (!listed.has(signup.id) || !a.open) continue

    // A weekly signup carries one time per session: show the next one.
    const next = relatedIds(signup, 'signup_times')
      .map((id) => included.get(`SignupTime:${id}`)?.attributes)
      .filter((t) => t !== undefined)
      .map((t) => ({
        startsAt: t.starts_at as string,
        endsAt: (t.ends_at as string | null) ?? (t.starts_at as string),
        allDay: Boolean(t.all_day),
      }))
      .filter((t) => t.startsAt && Date.parse(t.endsAt) >= now)
      .sort((x, y) => x.startsAt.localeCompare(y.startsAt))[0]
    if (!next) continue

    const location = relatedIds(signup, 'signup_location')
      .map((id) => included.get(`SignupLocation:${id}`)?.attributes.name as string | undefined)
      .find(Boolean)
    const logo = a.logo_url as string | null
    const registrationUrl = (a.new_registration_url as string | null) || null

    events.push({
      id: signup.id,
      eventId: signup.id,
      name: ((a.name as string) ?? '').trim(),
      description: (a.description as string | null) ?? '',
      summary: '',
      ...next,
      location: location ?? null,
      // The logo address never changes, so the version makes a replaced cover show up.
      imageUrl: logo ? `${logo}?v=${Date.parse(a.updated_at as string)}` : null,
      featured: false,
      hasRegistration: registrationUrl !== null,
      churchCenterUrl: `${CHURCH_CENTER_EVENTS_URL}/${signup.id}`,
      registrationUrl,
      recurrenceDescription: null,
    })
  }

  return events
}
