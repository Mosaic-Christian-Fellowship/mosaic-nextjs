import { kvGet } from '@/lib/kv'
import { EXTENDED_CUT_APPLE_URL, EXTENDED_CUT_SPOTIFY_URL } from '@/lib/sync/config'
import type { PodcastEpisode } from '@/lib/api'
import ExtendedCutPanel, { type ListedEpisode } from './ExtendedCutPanel'

// Shown only until the daily sync has written `extended-cut:episodes`, or if Redis is down.
const FALLBACK: ListedEpisode[] = [
  {
    id: '5GvCs1YgUcgfTVvq6lq4HP',
    title: 'Advent: Receiving the Light',
    date: '2026-12-21',
    durationMs: 2064666,
    spotifyUrl: 'https://open.spotify.com/episode/5GvCs1YgUcgfTVvq6lq4HP',
    appleUrl:
      'https://podcasts.apple.com/us/podcast/advent-receiving-the-light/id1877706237?i=1000808662353',
  },
  {
    id: '0839HLB3txJlkPmhqyq4aW',
    title: 'Advent: Light into the Darkness',
    date: '2026-12-07',
    durationMs: 2069603,
    spotifyUrl: 'https://open.spotify.com/episode/0839HLB3txJlkPmhqyq4aW',
    appleUrl:
      'https://podcasts.apple.com/us/podcast/advent-light-into-the-darkness/id1877706237?i=1000806158791',
  },
  {
    id: '7IFbkC6mJH5AkKxrGYGOpM',
    title: 'Guard and Contend: Remain in His Love',
    date: '2026-11-30',
    durationMs: 2206955,
    spotifyUrl: 'https://open.spotify.com/episode/7IFbkC6mJH5AkKxrGYGOpM',
    appleUrl:
      'https://podcasts.apple.com/us/podcast/guard-and-contend-remain-in-his-love/id1877706237?i=1000804845362',
  },
]

async function getLatest(): Promise<ListedEpisode[]> {
  try {
    const episodes = await kvGet<PodcastEpisode[]>('extended-cut:episodes')
    if (!episodes?.length) return FALLBACK
    return episodes
      .slice(0, 3)
      .map(({ id, title, date, durationMs, spotifyUrl, appleUrl }) => ({
        id,
        title,
        date,
        durationMs,
        spotifyUrl,
        appleUrl,
      }))
  } catch (err) {
    console.error(
      'Failed to load extended-cut:episodes:',
      err instanceof Error ? err.message : err
    )
    return FALLBACK
  }
}

export default async function ExtendedCut() {
  return (
    <ExtendedCutPanel
      episodes={await getLatest()}
      showUrls={{ spotify: EXTENDED_CUT_SPOTIFY_URL, apple: EXTENDED_CUT_APPLE_URL }}
    />
  )
}
