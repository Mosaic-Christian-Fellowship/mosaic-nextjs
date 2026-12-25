import Image from 'next/image'
import Link from 'next/link'
import EventDateBadge from '@/components/EventDateBadge'
import type { eventBadge } from '@/lib/events'

interface Props {
  size: 'large' | 'small'
  href: string
  /** Fills its positioned parent. */
  cover: React.ReactNode
  /**
   * For covers that carry their own lettering: they show clean until hover or
   * keyboard focus. Without it the details stay on.
   */
  revealOnHover: boolean
  badge?: ReturnType<typeof eventBadge>
  meta?: React.ReactNode
  title: string
  description?: string
  /** Sits under the cover on phones, which have no hover. */
  caption: React.ReactNode
}

/** A bento grid tile: a cover, with the details and an arrow over it from md up. */
export default function BentoTile({
  size,
  href,
  cover,
  revealOnHover,
  badge,
  meta,
  title,
  description,
  caption,
}: Props) {
  const isLarge = size === 'large'
  const fade = 'transition-opacity duration-500 ease-smooth'
  const reveal = revealOnHover
    ? `opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${fade}`
    : ''

  return (
    <Link href={href} className="group flex h-full flex-col gap-3 rounded-[12px]">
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
          {cover}
        </div>

        {badge && (
          <EventDateBadge
            badge={badge}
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
          {meta && <p className="text-[14px] leading-snug text-white/85">{meta}</p>}
          <div className="flex items-center justify-between gap-4">
            <h3
              className={`font-semibold leading-[1.15] tracking-[-0.02em] text-white ${
                isLarge ? 'text-[24px] lg:text-[32px]' : 'text-[17px] lg:text-[22px]'
              }`}
            >
              {title}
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
          {description && (
            <p
              className={`max-w-[48ch] text-[13px] leading-[1.5] text-white/85 ${
                isLarge ? 'line-clamp-2' : 'hidden lg:line-clamp-2'
              }`}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="md:hidden">{caption}</div>
    </Link>
  )
}
