import Link from 'next/link'
import SectionHeader from './SectionHeader'
import PlaceholderImage from './PlaceholderImage'
import type { Photo } from '@/lib/rotating-photos'

const services = [
  {
    time: '9:30 AM',
    label: 'Full Service',
    tags: ["Children's Ministry", 'All Education Ministries'],
  },
  {
    time: '11:30 AM',
    label: 'Full Service + Livestream',
    tags: ["Children's Ministry", 'All Education Ministries', 'YouTube Livestream'],
  },
  {
    time: '1:30 PM',
    label: 'General Audience',
    note: "No children's or education programming at this service.",
  },
]

export default function PlanVisitSection({ photo }: { photo: Photo }) {
  return (
    <section className="py-16 md:py-24 px-6">
      {/* Phones: the photo is the top of the service-times card. From lg it moves to its own column
          and fills the height beside it. Narrower columns would crop one person out. */}
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-x-16 items-start">
        <div className="mb-8">
          <SectionHeader
            heading="What to Expect on a Sunday"
            subtext="Sundays at Mosaic are relaxed, welcoming, and centered on what matters. Here's what's available at each service."
          />
        </div>
        <PlaceholderImage
          src={photo.src}
          label={photo.alt}
          position={photo.position}
          aspectRatio="aspect-[544/257] lg:aspect-auto"
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="rounded-t-[12px] rounded-b-none lg:rounded-2xl lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:self-stretch"
        />
        {/* One joined block: each row overlaps the one above by its 1px border. */}
        <ul className="flex flex-col">
          {services.map((s) => (
            <li
              key={s.time}
              className="flex flex-col gap-3 p-4 sm:p-5 border border-warm-200 bg-white/80 not-first:-mt-px lg:first:rounded-t-[12px] last:rounded-b-[12px]"
            >
              <p className="sm:text-lg sm:leading-7 text-[#1E2024]">
                <span className="font-semibold">{s.time}</span>{' '}
                {/* inline-block: if it has to wrap, the dash and label move down together */}
                <span className="inline-block">— {s.label}</span>
              </p>
              {s.tags && (
                <ul className="flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <li
                      key={t}
                      className="px-2.5 sm:px-3 py-2 rounded-full border border-warm-300 text-xs font-semibold text-warm-900"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              {s.note && <p className="text-sm text-[#6B7280] leading-[1.6]">{s.note}</p>}
            </li>
          ))}
        </ul>
        <Link
          href="/im-new"
          className="mt-8 text-center lg:text-left lg:justify-self-start text-[#0066FF] font-semibold text-[15px] hover:opacity-70 transition-opacity"
        >
          More info for first-time visitors →
        </Link>
      </div>
    </section>
  )
}
