import Link from 'next/link'
import SectionHeader from './SectionHeader'
import PlaceholderImage from './PlaceholderImage'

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

export default function PlanVisitSection() {
  return (
    <section className="py-16 md:py-24 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-start">
        <div className="flex flex-col gap-8">
          <SectionHeader
            heading="What to Expect on a Sunday"
            subtext="Sundays at Mosaic are relaxed, welcoming, and centered on what matters. Here's what's available at each service."
          />
          {/* One joined block: each row overlaps the one above by its 1px border. */}
          <ul className="flex flex-col">
            {services.map((s) => (
              <li
                key={s.time}
                className="flex flex-col gap-3 p-5 border border-warm-200 bg-white/80 not-first:-mt-px first:rounded-t-[12px] last:rounded-b-[12px]"
              >
                <p className="text-lg leading-7 text-[#1E2024]">
                  <span className="font-semibold">{s.time}</span> —{' '}
                  {/* inline-block: on a narrow phone the label moves down whole */}
                  <span className="inline-block">{s.label}</span>
                </p>
                {s.tags && (
                  <ul className="flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <li
                        key={t}
                        className="px-3 py-2 rounded-full border border-warm-300 text-xs font-semibold text-warm-900"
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
            className="text-[#0066FF] font-semibold text-[15px] hover:opacity-70 transition-opacity"
          >
            More info for first-time visitors →
          </Link>
        </div>
        <PlaceholderImage
          src="/what-to-expect-sunday.webp"
          label="Two people laughing together in their seats on a Sunday at Mosaic"
          position="70% 50%"
          aspectRatio="aspect-[4/3] md:aspect-[544/567]"
        />
      </div>
    </section>
  )
}
