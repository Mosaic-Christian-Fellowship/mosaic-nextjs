import Link from 'next/link'
import Image from 'next/image'
import PageHero from '@/components/PageHero'
import SectionHeader from '@/components/SectionHeader'
import PlaceholderImage from '@/components/PlaceholderImage'
import ToFillIn from '@/components/ToFillIn'
import CTASection from '@/components/CTASection'
import { draftAwareMetadata, type PageMeta } from '@/lib/pageMeta'

export const pageMeta: PageMeta = { draft: false }

export const metadata = draftAwareMetadata(pageMeta, {
  title: 'Missions',
  description:
    'Where Mosaic serves locally and around the world — short-term trips, Barnabas Vision Trips, and how giving supports our missionaries.',
})

/*
  Rebuilt from mosaicnj.org/missions and its "Short Term Trip Opportunities"
  page, plus what staff wrote in the content review doc. Every fact here comes
  from one of those. The pink "To fill in" callouts mark what the church still
  needs to supply; they must be answered or removed before this page goes live.

  Publish by setting draft: false and adding Missions as a top-level item in
  lib/nav.ts (moving it out of the Ministries menu).
*/

const CURRENT_TRIPS: { place: string; work: string[]; photo?: string }[] = [
  { place: 'Africa', work: ['English Camp', 'Prayer Walk'], photo: '/missions/trips/africa.webp' },
  { place: 'Córdoba, Argentina', work: ['English Camp', 'Pastors Seminar'], photo: '/missions/trips/cordoba.webp' },
  { place: 'Cambodia', work: ['English Camp', 'Science VBS'] },
]

const MISSION_PHOTOS: { src: string; alt: string; position?: string }[] = [
  { src: '/missions/photos/argentina-team.webp', alt: 'A Mosaic team before a trip to Argentina' },
  { src: '/missions/photos/ruins.webp', alt: 'A path through old stone ruins' },
  { src: '/missions/photos/move-for-missions.webp', alt: 'Runners at Move for Missions', position: '60% 50%' },
  { src: '/missions/photos/market.webp', alt: 'A covered market lined with rugs and textiles' },
  { src: '/missions/photos/team-selfie.webp', alt: 'A Mosaic team taking a group selfie outdoors' },
  { src: '/missions/photos/by-the-water.webp', alt: 'A parent and child beside a lake' },
  { src: '/missions/photos/praying.webp', alt: 'People standing in a circle praying in a small church' },
  { src: '/missions/photos/packing-meals.webp', alt: 'Volunteers packing meals together' },
]

const PLACES_SERVED = [
  'U.S.',
  'Mexico',
  'Argentina',
  'Northern Africa',
  'China',
  'Korea',
  'Cambodia',
  'Indonesia',
]

export default function Missions() {
  return (
    <div>
      <PageHero
        overline="Missions"
        title="Reaching our neighbors and the nations"
        subtitle="Reach is the first word of our mission. Here's where Mosaic goes and how you can be part of it."
        align="center"
      />

      {/* Current trips */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-12">
          <SectionHeader overline="Short-Term Trips" heading="Where we serve" centered />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CURRENT_TRIPS.map(({ place, work, photo }) => (
              <div key={place} className="flex flex-col gap-4 p-6 rounded-2xl border border-[#E5E7EB] bg-white">
                {photo ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                    <Image
                      src={photo}
                      alt={`${place} trip`}
                      fill
                      sizes="(min-width: 1152px) 360px, (min-width: 768px) 33vw, calc(100vw - 96px)"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <PlaceholderImage label={`${place} trip photo`} aspectRatio="aspect-[4/3]" />
                )}
                <h3 className="text-xl font-bold text-[#1E2024] [text-wrap:balance]">{place}</h3>
                <ul className="flex flex-wrap gap-2">
                  {work.map((w) => (
                    <li
                      key={w}
                      className="text-sm font-semibold px-3 py-1 rounded-full bg-[#0066FF]/10 text-[#0041A2]"
                    >
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* The photo's license requires this credit. Remove it only if the photo changes. */}
          <p className="-mt-6 text-center text-xs text-[#6B7280] [text-wrap:balance]">
            Córdoba photo by Nicolás Riofrio, cropped (
            <a
              href="https://commons.wikimedia.org/wiki/File:Catedral_cordoba_2.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#1E2024]"
            >
              source
            </a>
            ,{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/3.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#1E2024]"
            >
              CC BY-SA 3.0
            </a>
            )
          </p>
          <ToFillIn
            items={[
              {
                label: 'Trips',
                question: (
                  <p>
                    When is the next trip to each place, who can go, what it costs, and how do people sign up? The old
                    site has none of this, and it&apos;s what someone interested in going needs first.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </section>

      {/* Places served */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-8 items-center text-center">
          <SectionHeader overline="Where God Has Taken Mosaic" heading="Where our teams have served" centered />
          <p className="text-[#6B7280]">Short-term teams from Mosaic have served in:</p>
          <ul className="flex flex-wrap justify-center gap-3">
            {PLACES_SERVED.map((place) => (
              <li
                key={place}
                className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-[#FFFFFF] font-semibold text-[#1E2024]"
              >
                {place}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Photos from trips and outreach */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-12">
          <SectionHeader heading="Photos from the field" centered />
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {MISSION_PHOTOS.map((p) => (
              <li key={p.src}>
                <PlaceholderImage src={p.src} label={p.alt} position={p.position} aspectRatio="aspect-[4/3]" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Barnabas Vision Trips + local outreach */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-start">
          <div className="flex flex-col gap-6">
            <SectionHeader overline="Encouraging Our Missionaries" heading="Barnabas Vision Trips" />
            <p className="text-[#6B7280] leading-relaxed">
              We hold Barnabas Vision Trips to support and encourage our missionaries on the field, and to see
              what God is doing in different nations.
            </p>
            <ToFillIn
              items={[
                {
                  label: 'Missionaries',
                  question: (
                    <p>Which missionaries and partner organizations does Mosaic support, and where do they serve?</p>
                  ),
                },
              ]}
            />
          </div>
          <div className="flex flex-col gap-6">
            <SectionHeader overline="Close to Home" heading="Local Outreach" />
            <PlaceholderImage
              src="/missions/local-outreach.webp"
              label="A room full of volunteers packing meals"
              aspectRatio="aspect-[4/3]"
            />
            <ToFillIn
              items={[
                {
                  label: 'Outreach',
                  question: (
                    <p>
                      Which local outreach programs should be listed here? Staff noted that outreach programs belong
                      on this page, and discipleship programs don&apos;t.
                    </p>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Giving, sermons, and who leads */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3 p-6 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF]">
            <h3 className="font-bold text-lg text-[#1E2024]">Where giving goes</h3>
            <p className="text-[#6B7280]">
              Most of what our church gives goes to our missions organization, supporting our missionaries in
              different countries and our short-term mission trips.
            </p>
            <Link href="/give" className="text-[#0066FF] font-semibold hover:text-[#0041A2] transition-colors w-fit">
              Ways to give →
            </Link>
          </div>
          <div className="flex flex-col gap-3 p-6 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF]">
            <h3 className="font-bold text-lg text-[#1E2024]">Missions Month</h3>
            <p className="text-[#6B7280]">
              Our Missions Month sermon series from 2022, 2023, 2024, and 2025 are in the sermon archive.
            </p>
            <Link
              href="/messages/sermons"
              className="text-[#0066FF] font-semibold hover:text-[#0041A2] transition-colors w-fit"
            >
              Browse sermons →
            </Link>
          </div>
          <div className="flex flex-col gap-3 p-6 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF]">
            <h3 className="font-bold text-lg text-[#1E2024]">Who leads missions</h3>
            <p className="text-[#6B7280]">
              Christy Kim, our Worship &amp; Missions Director, mobilizes the church to reach people locally and
              abroad.
            </p>
            <Link
              href="/about/staff"
              className="text-[#0066FF] font-semibold hover:text-[#0041A2] transition-colors w-fit"
            >
              Meet our staff →
            </Link>
          </div>
        </div>
      </section>

      <CTASection
        overline="Want to Go?"
        heading="Ask us about the next trip."
        subtext="Tell us where you'd like to serve, and we'll connect you with the missions team."
        cta="Contact Us"
        href="/connect#get-in-touch"
      />
    </div>
  )
}
