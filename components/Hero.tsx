'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { HERO_FALLBACK, type HeroProps } from '@/lib/hero'

const SERVICE_TIMES = ['9:30am', '11:30am', '1:30pm']

/**
 * Render a heading string, one block per "\n" line. Hyphenated words ("in-person")
 * and the last two words of each line stay together, so no word is left on its own.
 */
function renderHeading(heading: string): ReactNode {
  return heading.split('\n').map((line, i) => (
    <span key={i} className="block text-wrap">
      {line.split(/(\S+-\S+|\S+\s+\S+$)/).map((part, j) =>
        j % 2 ? <span key={j} className="whitespace-nowrap">{part}</span> : part
      )}{' '}
    </span>
  ))
}

export default function Hero({
  heading,
  subtext,
  cta1,
  cta2,
  videoUrl,
  imageUrl,
}: HeroProps) {
  // Respect reduced-motion: hold the video on a static frame instead of looping.
  const [reduceMotion, setReduceMotion] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const handler = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return (
    <section
      data-hero
      // Phones: fill the screen but leave 96px so the first line of the next section's heading peeks in whole.
      className="relative min-h-[calc(100svh-96px)] sm:min-h-[600px] md:min-h-[720px] flex items-end sm:items-center overflow-hidden bg-black"
    >
      {/* Tablets show only part of the video's width, so they show its left side, which puts
          the people to the right of the text. Retune if the footage is reframed. */}
      <video
        autoPlay={!reduceMotion}
        muted
        loop={!reduceMotion}
        playsInline
        poster={imageUrl ?? undefined}
        className="absolute inset-x-0 top-0 w-full h-[calc(100%-180px)] sm:h-full object-cover object-center sm:object-[28%_50%] lg:object-center"
      >
        {/* The square cut only matches the built-in video, not one uploaded in Sanity. */}
        {videoUrl === HERO_FALLBACK.videoUrl && (
          <source src={HERO_FALLBACK.mobileVideoUrl} type="video/mp4" media="(max-width: 639px)" />
        )}
        <source src={videoUrl} type="video/mp4" />
      </video>

      {/* Phones: the video sits in the upper part so faces clear the text, and fades to
          black behind it. Stops are in px from the bottom, where the text is anchored;
          181px covers the video's lower edge.
          Wider screens: --text-x is the left edge of the text column. The scrim stays dark
          behind the text and is gone 690px later, which is 60% across a 1440px screen. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,1)_181px,rgba(0,0,0,0.7)_300px,rgba(0,0,0,0.4)_400px,rgba(0,0,0,0)_480px)] sm:[--text-x:max(24px,calc(50vw-552px))] sm:bg-[linear-gradient(to_right,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.68)_calc(var(--text-x)+480px),rgba(0,0,0,0.4)_calc(var(--text-x)+590px),rgba(0,0,0,0)_calc(var(--text-x)+690px))]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-[104px] pb-6 sm:py-24 w-full">
        <div className="max-w-[300px] sm:max-w-2xl mx-auto sm:mx-0 text-center sm:text-left flex flex-col gap-4 sm:gap-6">
          {/* Phones: wider than the column below it, and sized so each line of the built-in heading fits on one row. Its longer line is 13.81 times the font size wide. */}
          <h1 className="w-[calc(100vw-48px)] self-center sm:w-auto sm:self-auto text-[min(calc((100vw-48px)/14),1.75rem)] sm:text-[40px] md:text-[56px] font-semibold leading-[1.2] sm:leading-[1.1] text-white text-balance">
            {renderHeading(heading)}
          </h1>

          {subtext ? (
            <p className="text-sm sm:text-[15px] md:text-base font-normal leading-[1.6] text-white/85 max-w-xl whitespace-pre-line">
              {subtext}
            </p>
          ) : (
            <div className="flex flex-col gap-4 max-w-xl text-sm sm:text-[15px] md:text-base font-normal leading-[1.6] text-white/85">
              <div className="flex flex-col gap-2">
                <p>Visit Mosaic Christian Fellowship for service, every Sunday at</p>
                <ul className="flex flex-wrap justify-center sm:justify-start gap-2">
                  {SERVICE_TIMES.map((time) => (
                    <li
                      key={time}
                      className="px-3 py-1 rounded-[8px] border border-white/30 font-bold whitespace-nowrap"
                    >
                      {time}
                    </li>
                  ))}
                </ul>
              </div>
              <p>
                Join our livestream and view past recordings on{' '}
                <a
                  href="https://www.youtube.com/channel/UCgI1-OGVDlM5cXy0xhllT_w"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors"
                >
                  YouTube
                </a>
                .
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-3 pt-2">
            <Link
              href={cta1.href}
              className="inline-flex items-center justify-center h-[46px] sm:h-[50px] px-8 bg-[#0066FF] btn-sheen [--sheen-size:75%_28px] [--sheen-at:50%_-14px] text-white text-sm sm:text-[15px] font-semibold rounded-[10px] hover:brightness-110 transition-[filter]"
            >
              {cta1.text}
            </Link>
            <Link
              href={cta2.href}
              className="inline-flex items-center justify-center h-[46px] sm:h-[50px] px-8 bg-white/10 backdrop-blur-sm text-white text-sm sm:text-[15px] font-semibold rounded-[10px] border border-white/20 hover:bg-white/20 transition-colors"
            >
              {cta2.text}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
