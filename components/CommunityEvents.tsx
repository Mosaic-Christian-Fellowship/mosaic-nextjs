import MoreLink from '@/components/MoreLink'
import EventCover from '@/components/EventCover'
import BentoTile from '@/components/BentoTile'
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

function EventTile({ event, size }: { event: Event; size: 'large' | 'small' }) {
  const isLarge = size === 'large'

  return (
    <BentoTile
      size={size}
      href={event.href}
      cover={
        <EventCover
          id={event.id}
          imageUrl={event.image}
          sizes={isLarge ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
          priority={isLarge}
        />
      }
      // Staff covers carry their own lettering. Patterns and placeholder photos have none.
      revealOnHover={Boolean(event.image && event.badge)}
      badge={event.badge}
      meta={
        (event.date || event.location) && (
          <>
            <span className="font-medium">{event.date}</span>
            {[event.time, event.location].filter(Boolean).map((part) => ` · ${part}`)}
          </>
        )
      }
      title={event.title}
      description={event.description}
      caption={
        <>
          <h3 className="text-[17px] font-semibold leading-[1.3] text-[#1E2024]">{event.title}</h3>
          {event.date && (
            <p className="mt-0.5 text-[14px] text-[#6B7280]">
              {[event.date, event.time].filter(Boolean).join(' · ')}
            </p>
          )}
        </>
      }
    />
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-[10px] md:[@media(hover:none)]:gap-y-6">
          <div className="md:col-span-8 md:row-span-2 md:[@media(hover:none)]:col-span-12 md:[@media(hover:none)]:row-span-1">
            <EventTile event={hero} size="large" />
          </div>
          {rest.map((event) => (
            <div key={event.id} className="md:col-span-4 md:[@media(hover:none)]:col-span-6">
              <EventTile event={event} size="small" />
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
