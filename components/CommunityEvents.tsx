import Image from 'next/image'
import Link from 'next/link'
import MoreLink from '@/components/MoreLink'
import EventCover from '@/components/EventCover'
import EventDateBadge from '@/components/EventDateBadge'
import { getUpcomingEvents } from '@/lib/events-store'
import { displayableLocation, eventBadge, formatEventDates, formatEventTimes, plainText } from '@/lib/events'

type Event = {
  id: string
  title: string
  description: string
  image: string | null
  href: string
  date?: string
  time?: string | null
  badge?: ReturnType<typeof eventBadge>
  location?: string
}

const PLACEHOLDER_EVENTS: Event[] = [
  {
    id: 'Formation Groups',
    title: 'Formation Groups',
    description: 'Add a short description to explain this card.',
    image: '/framer/events/DZe6dlJCd284zYdtTrAhEeA0Eko.png',
    href: '#',
  },
  {
    id: 'Bible Study',
    title: 'Bible Study',
    description: 'Add a short description to explain this card.',
    image: '/framer/events/Dho9fqWUmd9f4hz0WBrCY4kGw.png',
    href: '#',
  },
  {
    id: 'Soda Summer Retreat',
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
      id: e.id,
      title: e.name,
      description: e.summary || plainText(e.description),
      image: e.imageUrl,
      href: `/events/${e.id}`,
      date: formatEventDates(e),
      time: formatEventTimes(e),
      badge: eventBadge(e),
      location: displayableLocation(e.location) ?? undefined,
    }))
  } catch {
    return PLACEHOLDER_EVENTS
  }
}

function BentoCard({ event, size }: { event: Event; size: 'large' | 'small' }) {
  const isLarge = size === 'large'
  // Staff covers carry their own lettering, so they show clean until hover or
  // keyboard focus. Patterns and placeholder photos have none: the title stays on.
  const revealOnHover = Boolean(event.image && event.badge)
  const fade = 'transition-opacity duration-500 ease-smooth'
  const reveal = revealOnHover
    ? `opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${fade}`
    : ''

  return (
    <Link href={event.href} className="group flex h-full flex-col gap-3 rounded-[12px]">
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-[12px] bg-[#1E2024] ${
          isLarge ? 'md:aspect-auto md:flex-1' : ''
        }`}
      >
        <div
          className={`absolute inset-0 ${
            revealOnHover
              ? 'transition-[filter,scale] duration-500 ease-smooth md:group-hover:scale-105 md:group-hover:blur-[14px] md:group-focus-visible:scale-105 md:group-focus-visible:blur-[14px]'
              : ''
          }`}
        >
          <EventCover
            id={event.id}
            imageUrl={event.image}
            sizes={isLarge ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
            priority={isLarge}
          />
        </div>

        {event.badge && (
          <EventDateBadge
            badge={event.badge}
            className={`bottom-3 left-3 ${
              revealOnHover
                ? `md:group-hover:opacity-0 md:group-focus-visible:opacity-0 ${fade}`
                : 'md:hidden'
            }`}
          />
        )}

        <div
          className={`absolute inset-0 hidden flex-col justify-end gap-2 bg-gradient-to-t from-black/85 via-black/60 to-black/35 p-4 md:flex lg:p-6 ${reveal}`}
        >
          {(event.date || event.location) && (
            <p className="text-[14px] leading-snug text-white/85">
              <span className="font-medium">{event.date}</span>
              {[event.time, event.location].filter(Boolean).map((part) => ` · ${part}`)}
            </p>
          )}
          <div className="flex items-center justify-between gap-4">
            <h3
              className={`font-semibold leading-[1.15] tracking-[-0.02em] text-white ${
                isLarge ? 'text-[24px] lg:text-[32px]' : 'text-[17px] lg:text-[22px]'
              }`}
            >
              {event.title}
            </h3>
            {/* Follows the text in after a beat, and leaves with it straight away. */}
            <Image
              src="/arrow-right-green.svg"
              alt=""
              width={30}
              height={22}
              unoptimized
              className={`h-auto shrink-0 -translate-x-6 opacity-0 transition-[translate,opacity] duration-500 ease-smooth group-hover:translate-x-0 group-hover:opacity-100 group-hover:delay-200 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:delay-200 motion-reduce:delay-0! lg:mr-1 ${
                isLarge ? 'w-[29.33px]' : 'w-[22px]'
              }`}
            />
          </div>
          {event.description && (
            <p
              className={`max-w-[48ch] text-[13px] leading-[1.5] text-white/85 ${
                isLarge ? 'line-clamp-2' : 'hidden lg:line-clamp-2'
              }`}
            >
              {event.description}
            </p>
          )}
        </div>
      </div>

      {/* Phones have no hover, so the title sits under the cover. */}
      <div className="md:hidden">
        <h3 className="text-[17px] font-semibold leading-[1.3] text-[#1E2024]">{event.title}</h3>
        {event.date && (
          <p className="mt-0.5 text-[14px] text-[#6B7280]">
            {[event.date, event.time].filter(Boolean).join(' · ')}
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-[10px]">
          <div className="md:col-span-8 md:row-span-2">
            <BentoCard event={hero} size="large" />
          </div>
          {rest.map((event) => (
            <div key={event.id} className="md:col-span-4">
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
