'use client'

import { useState } from 'react'
import Image from 'next/image'
import { formatDate, type PodcastEpisode } from '@/lib/api'

export type ListedEpisode = Omit<PodcastEpisode, 'description'>

type Service = 'spotify' | 'apple'

const SERVICES: { id: Service; name: string; icon: string; height: number }[] = [
  { id: 'spotify', name: 'Spotify', icon: '/extended-cut/spotify.svg', height: 20.645 },
  { id: 'apple', name: 'Apple Podcasts', icon: '/extended-cut/apple-podcasts.svg', height: 20 },
]

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#00193D]'

function ServiceIcon({ icon, height }: { icon: string; height: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- a 2 KB SVG gains nothing from next/image
  return <img src={icon} alt="" width={20} height={height} className="block" />
}

export default function ExtendedCutPanel({
  episodes,
  showUrls,
}: {
  episodes: ListedEpisode[]
  showUrls: Record<Service, string>
}) {
  const [service, setService] = useState<Service>('spotify')
  const serviceName = SERVICES.find((s) => s.id === service)!.name

  return (
    <section className="relative isolate overflow-hidden bg-[#00193D] px-6 py-16 md:py-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-12 lg:gap-16 items-center">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col items-start gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl md:text-[40px] font-semibold text-white leading-[1.15] [text-wrap:balance]">
                Extended Cut
              </h2>
              <p className="max-w-[544px] text-white/80 text-[15px] md:text-base leading-[1.625] [text-wrap:pretty]">
                Go deeper than Sunday. Extended Cut is our weekly podcast where we unpack the
                sermon, explore the passage in its historical context, and discuss what it means
                for everyday life.
              </p>
            </div>

            <div role="group" aria-label="Listen on" className="flex items-center gap-2">
              <span aria-hidden className="text-[15px] leading-[23px] text-white/60">
                Listen on
              </span>
              <div className="relative flex w-[72px] justify-between rounded-full bg-white/10 p-1">
                <span
                  aria-hidden
                  className={`absolute left-1 top-1 bottom-1 w-7 rounded-full bg-white transition-[translate] duration-500 ease-smooth motion-reduce:transition-none ${
                    service === 'apple' ? 'translate-x-9' : ''
                  }`}
                />
                {SERVICES.map((s) => (
                  // The ::after extends the tap area to 44px tall without changing the look.
                  <button
                    key={s.id}
                    type="button"
                    aria-label={s.name}
                    aria-pressed={service === s.id}
                    onClick={() => setService(s.id)}
                    className={`relative flex h-[28.645px] w-7 cursor-pointer items-center justify-center rounded-full after:absolute after:-inset-x-1 after:-inset-y-2 ${focusRing}`}
                  >
                    <span
                      className={`transition-opacity duration-300 ease-smooth ${
                        service === s.id ? '' : 'opacity-50 hover:opacity-100'
                      }`}
                    >
                      <ServiceIcon {...s} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-[15px] font-semibold leading-[23px] text-white">Latest episodes</h3>
            <ul className="flex w-full max-w-[480px] flex-col gap-px overflow-hidden rounded-[12px]">
              {episodes.map((ep) => (
                <li key={ep.id}>
                  <a
                    href={service === 'apple' ? (ep.appleUrl ?? showUrls.apple) : ep.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Listen to ${ep.title} on ${serviceName}`}
                    className="flex items-center gap-3 bg-white/10 p-3 transition-colors duration-300 hover:bg-white/20 focus-visible:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#D2F944]/20">
                      {SERVICES.map((s) => (
                        <span
                          key={s.id}
                          className={`col-start-1 row-start-1 transition-[opacity,scale] duration-500 ease-smooth motion-reduce:transition-none ${
                            service === s.id ? '' : 'scale-50 opacity-0'
                          }`}
                        >
                          <ServiceIcon {...s} />
                        </span>
                      ))}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium leading-[21px] text-white [text-wrap:balance]">
                        {ep.title}
                      </span>
                      <span className="block text-[12px] leading-[18px] text-white/80">
                        {/* Midday, so the date doesn't shift a day back in US time zones. Minutes
                            round down, as they do in the Spotify app. */}
                        {formatDate(`${ep.date}T12:00:00`)} · {Math.floor(ep.durationMs / 60000)} min
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[490px] lg:-my-4 xl:-mr-6">
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 -z-10 size-[1284px] -translate-x-[calc(50%+20px)] -translate-y-1/2 bg-[radial-gradient(circle_closest-side,rgba(0,102,255,0.4),rgba(0,102,255,0))]"
          />
          <a
            href={showUrls[service]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open Extended Cut on ${serviceName}`}
            className={`block rounded-[24px] ${focusRing}`}
          >
            <Image
              src="/extended-cut/phones.webp"
              alt=""
              width={1400}
              height={1387}
              sizes="(min-width: 1200px) 490px, (min-width: 768px) 42vw, min(calc(100vw - 48px), 490px)"
              className="h-auto w-full"
            />
          </a>
        </div>
      </div>
    </section>
  )
}
