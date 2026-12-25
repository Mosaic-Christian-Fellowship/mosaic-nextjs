import { kvGet } from './kv'
import { isUpcoming, compareEvents } from './events'
import type { EventData } from './api'

let devEvents: Promise<EventData[]> | null = null

/** Local dev with Planning Center keys reads it directly, so work here never writes to the live cache. */
async function readEvents(): Promise<EventData[]> {
  if (process.env.NODE_ENV === 'development' && process.env.PCO_APP_ID && process.env.PCO_SECRET) {
    devEvents ??= import('./sync/events').then((m) => m.syncEvents())
    try {
      return await devEvents
    } catch (err) {
      devEvents = null
      throw err
    }
  }
  return (await kvGet<EventData[]>('events:all')) ?? []
}

/** Events that haven't ended, soonest first. */
export async function getUpcomingEvents(): Promise<EventData[]> {
  const now = Date.now()
  return (await readEvents())
    .filter((e) => isUpcoming(e, now))
    .sort((a, b) => compareEvents(a, b, now))
}
