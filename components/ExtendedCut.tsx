import Image from 'next/image'

// Extended Cut is a separate show from the sermon podcast in lib/sync/config.ts.
const SPOTIFY_URL = 'https://open.spotify.com/show/7ofUh0l0Qpzm6W37D077cg'
const APPLE_URL = 'https://podcasts.apple.com/us/podcast/extended-cut/id1877706237'

export default function ExtendedCut() {
  return (
    <section className="py-16 md:py-24 px-6 bg-[#0041A2]">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-12 md:gap-16 items-center">
        <div className="flex flex-col gap-6">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D2F944]">
            Podcast
          </span>
          <h2 className="text-2xl md:text-[40px] font-semibold text-white leading-[1.15] [text-wrap:balance]">
            Extended Cut
          </h2>
          <p className="text-white/80 text-[15px] md:text-base leading-[1.6] [text-wrap:pretty]">
            Go deeper than Sunday. Extended Cut is our weekly podcast where we unpack the sermon,
            explore the passage in its historical context, and discuss what it means for
            everyday life.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={SPOTIFY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center h-[50px] px-7 bg-[#0066FF] text-white text-[15px] font-semibold rounded-full hover:brightness-110 transition-[filter]"
              style={{ boxShadow: 'inset 0px 2px 1px 0px rgba(255, 255, 255, 0.2)' }}
            >
              Listen on Spotify
            </a>
            <a
              href={APPLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center h-[50px] px-7 border border-white/25 text-white text-[15px] font-semibold rounded-full hover:bg-white/10 transition-colors"
            >
              Apple Podcasts
            </a>
          </div>
        </div>

        <Image
          src="/extended-cut/phones.webp"
          alt="Extended Cut open in Spotify and Apple Podcasts on two phones"
          width={1400}
          height={1387}
          sizes="(min-width: 1200px) 600px, (min-width: 768px) 50vw, min(calc(100vw - 48px), 480px)"
          className="w-full max-w-[480px] md:max-w-none h-auto mx-auto drop-shadow-[0_24px_32px_rgba(0,16,48,0.35)]"
        />
      </div>
    </section>
  )
}
