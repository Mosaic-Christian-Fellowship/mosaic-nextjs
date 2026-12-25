import SectionHeader from './SectionHeader'
import MoreLink from './MoreLink'
import { SpotifyIcon, YouTubeIcon } from './BrandIcons'
import { kvGet } from '@/lib/kv'
import { formatDate, formatDuration, type SermonData } from '@/lib/api'
import { speakerLabel } from '@/lib/parsers'

async function getLatestSermons(): Promise<SermonData[]> {
  try {
    const all = await kvGet<SermonData[]>('sermons:all')
    if (!all || all.length === 0) return []
    return all
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3)
  } catch {
    return []
  }
}

function LargeSermonCard({ sermon }: { sermon: SermonData }) {
  return (
    <article className="rounded-[12px] border border-[#E5E7EB] overflow-hidden bg-white flex flex-col h-full">
      <a
        href={`https://youtube.com/watch?v=${sermon.youtubeId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block group"
      >
        <img
          src={sermon.thumbnail}
          alt={sermon.title}
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          className="w-full aspect-video object-cover group-hover:opacity-95 transition-opacity"
        />
      </a>
      <div className="p-6 flex flex-col gap-2 flex-1">
        {sermon.seriesName && (
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0066FF]">
            {sermon.seriesName}
          </p>
        )}
        <p className="text-sm text-[#6B7280] leading-[1.6]">
          {speakerLabel(sermon.speaker) && `${speakerLabel(sermon.speaker)} · `}
          {formatDate(sermon.date)} · {formatDuration(sermon.duration)}
        </p>
        <h3 className="text-xl md:text-[22px] font-semibold text-[#1E2024] leading-[1.25]">{sermon.title}</h3>
        {sermon.description && (
          <p className="text-sm text-[#6B7280] leading-[1.6] line-clamp-2 mt-1">{sermon.description}</p>
        )}
        <div className="flex gap-3 mt-auto pt-4">
          <a
            href={`https://youtube.com/watch?v=${sermon.youtubeId}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${sermon.title} on YouTube`}
            className="inline-flex items-center gap-2 h-11 px-5 bg-[#0066FF] text-white text-sm font-semibold rounded-[10px] hover:brightness-110 transition-[filter]"
          >
            <YouTubeIcon className="size-4" />
            Watch
          </a>
          {sermon.spotifyUrl && (
            <a
              href={sermon.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Listen to ${sermon.title} on Spotify`}
              className="inline-flex items-center gap-2 h-11 px-5 border border-[#E5E7EB] text-[#1E2024] text-sm font-semibold rounded-[10px] hover:bg-[#F5F5F7] transition-colors"
            >
              <SpotifyIcon className="size-4" />
              Listen
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

function SmallSermonCard({ sermon }: { sermon: SermonData }) {
  return (
    <a
      href={`https://youtube.com/watch?v=${sermon.youtubeId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group h-full rounded-[12px] border border-[#E5E7EB] overflow-hidden bg-white flex flex-col"
    >
      <img
        src={sermon.thumbnail}
        alt={sermon.title}
        width={320}
        height={180}
        loading="lazy"
        decoding="async"
        className="w-full aspect-video object-cover group-hover:opacity-95 transition-opacity"
      />
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        {sermon.seriesName && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0066FF]">
            {sermon.seriesName}
          </p>
        )}
        <p className="text-xs text-[#6B7280] leading-[1.5]">
          {speakerLabel(sermon.speaker) && `${speakerLabel(sermon.speaker)} · `}
          {formatDate(sermon.date)}
        </p>
        <h4 className="text-[15px] font-semibold text-[#1E2024] leading-[1.3] line-clamp-2">
          {sermon.title}
        </h4>
      </div>
    </a>
  )
}

export default async function FeaturedSermonSection() {
  const sermons = await getLatestSermons()

  if (sermons.length === 0) {
    return (
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-8">
          <div className="flex items-end justify-between gap-4">
            <SectionHeader overline="Latest Message" heading="This Week's Sermon" />
            <div className="hidden md:block">
              <MoreLink href="/messages/sermons">Browse all messages</MoreLink>
            </div>
          </div>
          <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F5F7FA] p-10 text-center">
            <p className="text-[15px] text-[#6B7280]">
              New messages are on the way — check back after Sunday, or{' '}
              <a
                href="https://www.youtube.com/channel/UCgI1-OGVDlM5cXy0xhllT_w"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0066FF] underline underline-offset-2"
              >
                watch past sermons on YouTube
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    )
  }

  const [latest, ...rest] = sermons

  return (
    <section className="py-16 md:py-24 px-6">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        <div className="flex items-end justify-between gap-4">
          <SectionHeader overline="Latest Message" heading="This Week's Sermon" />
          <div className="hidden md:block">
            <MoreLink href="/messages/sermons">Browse all messages</MoreLink>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-[10px]">
          <div className={rest.length > 0 ? 'md:col-span-8 md:row-span-2' : 'md:col-span-12'}>
            <LargeSermonCard sermon={latest} />
          </div>
          {rest.map((sermon) => (
            <div
              key={sermon.id}
              className={`md:col-span-4 ${rest.length === 1 ? 'md:row-span-2' : ''}`}
            >
              <SmallSermonCard sermon={sermon} />
            </div>
          ))}
        </div>

        <div className="md:hidden">
          <MoreLink href="/messages/sermons" className="w-full justify-center">
            Browse all messages
          </MoreLink>
        </div>
      </div>
    </section>
  )
}
