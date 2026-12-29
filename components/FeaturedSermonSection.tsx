import SectionHeader from './SectionHeader'
import MoreLink from './MoreLink'
import BentoTile from './BentoTile'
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

function SermonActions({ sermon, className = '' }: { sermon: SermonData; className?: string }) {
  const button = `inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-[10px] ${className}`

  return (
    <>
      <a
        href={`https://youtube.com/watch?v=${sermon.youtubeId}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch ${sermon.title} on YouTube`}
        className={`${button} bg-[#0066FF] text-white hover:brightness-110 transition-[filter]`}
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
          className={`${button} border border-[#E5E7EB] bg-white text-[#1E2024] hover:bg-[#F5F5F7] transition-colors`}
        >
          <SpotifyIcon className="size-4" />
          Listen
        </a>
      )}
    </>
  )
}

function SermonTile({
  sermon,
  size,
  stretch = false,
}: {
  sermon: SermonData
  size: 'large' | 'small'
  stretch?: boolean
}) {
  const isLarge = size === 'large'
  const speaker = speakerLabel(sermon.speaker)
  const meta = [
    speaker,
    formatDate(sermon.date),
    isLarge ? formatDuration(sermon.duration) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <BentoTile
      size={size}
      href={`https://youtube.com/watch?v=${sermon.youtubeId}`}
      external
      cover={
        <img
          src={sermon.thumbnail}
          alt=""
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      }
      revealOnHover
      stretch={stretch}
      eyebrow={sermon.seriesName}
      meta={meta}
      title={sermon.title}
      clampTitle
      description={isLarge ? sermon.description : undefined}
      actions={
        isLarge ? <SermonActions sermon={sermon} className="focus-visible:outline-white!" /> : undefined
      }
      caption={
        <div className="flex flex-col gap-1">
          {sermon.seriesName && (
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0066FF]">
              {sermon.seriesName}
            </p>
          )}
          <p className="text-[14px] text-[#6B7280]">{meta}</p>
          <h3 className="text-[17px] font-semibold leading-[1.3] text-[#1E2024]">{sermon.title}</h3>
          {isLarge && (
            <div className="mt-2 flex flex-wrap gap-3">
              <SermonActions sermon={sermon} />
            </div>
          )}
        </div>
      }
    />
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

        {/* Two smaller messages: the latest stretches beside them. Fewer: equal tiles. */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-[10px] md:[@media(hover:none)]:gap-y-6">
          <div
            className={
              rest.length === 2
                ? 'md:col-span-8 md:row-span-2 md:[@media(hover:none)]:col-span-12 md:[@media(hover:none)]:row-span-1'
                : rest.length === 1
                  ? 'md:col-span-6'
                  : 'md:col-span-12'
            }
          >
            <SermonTile sermon={latest} size="large" stretch={rest.length === 2} />
          </div>
          {rest.map((sermon) => (
            <div key={sermon.id} className={rest.length === 2 ? 'md:col-span-4 md:[@media(hover:none)]:col-span-6' : 'md:col-span-6'}>
              <SermonTile sermon={sermon} size="small" />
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
