import { NextRequest, NextResponse } from 'next/server'
import { kvSet, kvSetSyncStatus } from '@/lib/kv'
import { syncSermons, enrichWithSpotify } from '@/lib/sync/sermons'
import { syncEvents } from '@/lib/sync/events'
import { syncGroups } from '@/lib/sync/groups'
import { syncPodcastEpisodes } from '@/lib/sync/podcast'
import { EXTENDED_CUT, PLAYLISTS } from '@/lib/sync/config'

export const maxDuration = 60

export async function GET(req: NextRequest) {
  // Verify cron secret (Vercel sets this header for cron invocations)
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const results: Record<
    string,
    { success: boolean; count?: number; error?: string; missingPlaylists?: string[] }
  > = {}

  // Always: Event sync
  try {
    const events = await syncEvents()
    await kvSet('events:all', events)
    await kvSetSyncStatus('events', true, { itemCount: events.length })
    results.events = { success: true, count: events.length }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('Event sync failed:', msg)
    await kvSetSyncStatus('events', false, { error: msg })
    results.events = { success: false, error: msg }
  }

  // Always: Group sync
  try {
    const groups = await syncGroups()
    await kvSet('groups:all', groups)
    await kvSetSyncStatus('groups', true, { itemCount: groups.length })
    results.groups = { success: true, count: groups.length }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('Group sync failed:', msg)
    await kvSetSyncStatus('groups', false, { error: msg })
    results.groups = { success: false, error: msg }
  }

  // Sermon sync. This used to be gated behind a 1-3 AM ET window, which made sense while
  // the cron ran every 2 hours. The schedule is now a single daily run (`0 9 * * *` in
  // vercel.json), and Vercel cron schedules are UTC — 09:00 UTC is 05:00 ET in summer and
  // 04:00 ET in winter, so the window never opened and sermons silently stopped syncing.
  // The cron is the throttle now; don't reintroduce a time gate here.
  try {
    const { sermons, series, categories, missingPlaylists } = await syncSermons(PLAYLISTS)

    // Spotify enrichment — runs in its own try/catch so failure doesn't break sermon sync
    let enrichedSermons = sermons
    try {
      enrichedSermons = await enrichWithSpotify(sermons)
      const spotifyCount = enrichedSermons.filter((s) => s.spotifyUrl).length
      console.log(`Spotify enrichment: matched ${spotifyCount}/${enrichedSermons.length} sermons`)
    } catch (err) {
      console.error('Spotify enrichment failed, continuing with YouTube-only data:', err instanceof Error ? err.message : err)
    }

    await kvSet('sermons:all', enrichedSermons)
    await kvSet('series:all', series)

    // One key per category, each in its own try/catch (same isolation pattern as
    // Spotify enrichment above) so a single category's kvSet throwing cannot mark
    // sermon sync as failed and cannot stop the remaining categories from writing.
    for (const [slug, videos] of Object.entries(categories)) {
      try {
        await kvSet(`videos:${slug}`, videos)
        await kvSetSyncStatus(`videos:${slug}`, true, { itemCount: videos.length })
        results[`videos:${slug}`] = { success: true, count: videos.length }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error'
        console.error(`Category sync failed for "${slug}":`, msg)
        await kvSetSyncStatus(`videos:${slug}`, false, { error: msg })
        results[`videos:${slug}`] = { success: false, error: msg }
      }
    }

    await kvSetSyncStatus('sermons', true, { itemCount: enrichedSermons.length })
    results.sermons = { success: true, count: enrichedSermons.length, missingPlaylists }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('Sermon sync failed:', msg)
    await kvSetSyncStatus('sermons', false, { error: msg })
    results.sermons = { success: false, error: msg }
  }

  // Podcast sync. Independent of the sermon sync above — the archive comes
  // straight from the Spotify show rather than from sermons that matched an
  // episode, so a YouTube failure cannot empty the podcasts page.
  //
  // Last because it is the cheapest (~2.5s against the sermon sync's ~45s) and
  // the least urgent: if this run ever hits the 60s function limit, losing a
  // podcast refresh for a day costs less than losing the sermon archive.
  try {
    const episodes = await syncPodcastEpisodes()
    await kvSet('podcast:episodes', episodes)
    await kvSetSyncStatus('podcast', true, { itemCount: episodes.length })
    results.podcast = { success: true, count: episodes.length }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('Podcast sync failed:', msg)
    await kvSetSyncStatus('podcast', false, { error: msg })
    results.podcast = { success: false, error: msg }
  }

  // Extended Cut, the second podcast, listed on the home page.
  try {
    const episodes = await syncPodcastEpisodes(EXTENDED_CUT)
    await kvSet('extended-cut:episodes', episodes)
    await kvSetSyncStatus('extended-cut', true, { itemCount: episodes.length })
    results['extended-cut'] = { success: true, count: episodes.length }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('Extended Cut sync failed:', msg)
    await kvSetSyncStatus('extended-cut', false, { error: msg })
    results['extended-cut'] = { success: false, error: msg }
  }

  // A failed source answers 500 so the run shows as failed in Vercel's cron logs. The
  // other sources have still been written.
  const failed = Object.values(results).some((r) => !r.success)
  return NextResponse.json(
    { results, syncedAt: new Date().toISOString() },
    { status: failed ? 500 : 200 }
  )
}
