import Link from 'next/link'
import ProgressiveBlur from '@/components/ProgressiveBlur'
import MoreLink from '@/components/MoreLink'
import EventCover from '@/components/EventCover'
import { getUpcomingEvents } from '@/lib/events-store'
import { displayableLocation, formatEventDates, plainText } from '@/lib/events'

type Event = {
  title: string
  description: string
  image: string | null
  href: string
  date?: string
  location?: string
}

const PLACEHOLDER_EVENTS: Event[] = [
  {
    title: 'Formation Groups',
    description: 'Add a short description to explain this card.',
    image: '/framer/events/DZe6dlJCd284zYdtTrAhEeA0Eko.png',
    href: '#',
  },
  {
    title: 'Bible Study',
    description: 'Add a short description to explain this card.',
    image: '/framer/events/Dho9fqWUmd9f4hz0WBrCY4kGw.png',
    href: '#',
  },
  {
    title: 'Soda Summer Retreat',
    description: 'Add a short description to explain this card.',
    image: '/framer/events/oEbRG6TrgZJOQJCvILBod9cv1s.png',
    href: '#',
  },
]

async function getHomepageEvents(): Promise<Event[]> {
  try {
    const selected = (await getUpcomingEvents()).slice(0, 3)

    if (selected.length === 0) return PLACEHOLDER_EVENTS

    return selected.map((e) => ({
      title: e.name,
      description: e.summary || plainText(e.description),
      image: e.imageUrl,
      href: `/events/${e.id}`,
      date: formatEventDates(e),
      location: displayableLocation(e.location) ?? undefined,
    }))
  } catch {
    return PLACEHOLDER_EVENTS
  }
}

function BentoCard({ event, size }: { event: Event; size: 'large' | 'small' }) {
  const isLarge = size === 'large'
  return (
    <Link
      href={event.href}
      className="group relative block h-full overflow-hidden rounded-[12px] bg-black"
    >
      <EventCover
        id={event.href}
        imageUrl={event.image}
        sizes={isLarge ? '(min-width: 810px) 66vw, 100vw' : '(min-width: 810px) 33vw, 100vw'}
        priority={isLarge}
      />
      {event.image && <ProgressiveBlur direction="to left" />}

      {/* Persistent scrim so the title is always legible (incl. touch + keyboard). */}
      <div
        className="absolute inset-x-0 bottom-0 z-10 h-2/3 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
        aria-hidden
      />
      {/* Extra darkening on hover/focus as enhancement only. */}
      <div
        className="absolute inset-0 z-10 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{ backgroundColor: 'rgba(0, 46, 116, 0.6)' }}
        aria-hidden
      />

      <div className="relative z-20 flex h-full flex-col justify-end gap-3 p-6">
        {(event.date || event.location) && (
          <div className="flex flex-wrap items-baseline gap-x-2 text-[14px] font-medium leading-tight">
            {event.date && <span className="text-[#22D3EE]">{event.date}</span>}
            {event.date && event.location && <span aria-hidden className="text-white/40">|</span>}
            {event.location && <span className="text-white/70">{event.location}</span>}
          </div>
        )}
        <h3
          className={`font-sans font-semibold tracking-[-0.04em] text-white leading-[1.15] ${
            isLarge ? 'text-2xl md:text-[32px]' : 'text-xl md:text-[22px]'
          }`}
        >
          {event.title}
        </h3>
        {event.description && (
          <p className="max-w-[36ch] line-clamp-2 text-[13px] leading-[1.5] text-white/85">
            {event.description}
          </p>
        )}
      </div>
    </Link>
  )
}

export default async function CommunityEvents() {
  const events = await getHomepageEvents()
  const [hero, ...rest] = events

  return (
    <section className="py-16 md:py-24 px-6 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 className="text-2xl md:text-[40px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#1E2024]">
            Upcoming Community Events
          </h2>
          <div className="hidden md:block">
            <MoreLink href="/events">Browse all events</MoreLink>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[10px] md:grid-cols-12 md:auto-rows-[200px]">
          <div className="h-[360px] md:col-span-8 md:row-span-2 md:h-auto">
            <BentoCard event={hero} size="large" />
          </div>
          {rest.map((event) => (
            <div key={event.title} className="h-[200px] md:col-span-4 md:h-auto">
              <BentoCard event={event} size="small" />
            </div>
          ))}
        </div>

        <div className="mt-6 md:hidden">
          <MoreLink href="/events" className="w-full justify-center">
            Browse all events
          </MoreLink>
        </div>
      </div>
    </section>
  )
}
