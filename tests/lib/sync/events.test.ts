import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { syncEvents } from '@/lib/sync/events'
import * as pco from '@/lib/pco'

vi.mock('@/lib/pco')
const mockedPco = vi.mocked(pco)

const signup = (id: string, over: Record<string, unknown> = {}, times: string[] = ['t-next']) => ({
  id,
  type: 'Signup',
  attributes: { name: id, open: true, logo_url: null, updated_at: '2026-12-01T00:00:00Z', ...over },
  relationships: { signup_times: { data: times.map((t) => ({ type: 'SignupTime', id: t })) } },
})
const time = (id: string, starts_at: string, ends_at: string) => ({
  id,
  type: 'SignupTime',
  attributes: { starts_at, ends_at, all_day: false },
})
const included = [
  time('t-past', '2026-12-23T00:30:00Z', '2026-12-23T02:30:00Z'),
  time('t-next', '2026-12-30T00:30:00Z', '2026-12-30T02:30:00Z'),
  time('t-later', '2027-01-06T00:30:00Z', '2027-01-06T02:30:00Z'),
]
const listPage = (...ids: string[]) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(ids.map((i) => `<a href="/registrations/events/${i}">`).join(''))),
  )

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-25T12:00:00Z') })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('syncEvents', () => {
  it('leaves out signups that are unlisted, closed, undated or over', async () => {
    listPage('1', '3', '4', '5')
    mockedPco.pcoFetch.mockResolvedValue({
      data: [
        signup('1'),
        signup('2'), // open and dated, but staff did not list it
        signup('3', { open: false }),
        signup('4', {}, []),
        signup('5', {}, ['t-past']),
      ],
      included,
    })
    expect((await syncEvents()).map((e) => e.id)).toEqual(['1'])
  })

  it('uses the next session of a weekly signup', async () => {
    listPage('1')
    mockedPco.pcoFetch.mockResolvedValue({
      data: [signup('1', {}, ['t-later', 't-past', 't-next'])],
      included,
    })
    expect((await syncEvents())[0].startsAt).toBe('2026-12-30T00:30:00Z')
  })

  it('fails instead of publishing when the public list is empty or unreadable', async () => {
    mockedPco.pcoFetch.mockResolvedValue({ data: [signup('1')], included })
    listPage()
    await expect(syncEvents()).rejects.toThrow()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 503 })))
    await expect(syncEvents()).rejects.toThrow()
  })
})
