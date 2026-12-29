import Image from 'next/image'
import Link from 'next/link'
import EventDateBadge from '@/components/EventDateBadge'
import type { eventBadge } from '@/lib/events'

interface Props {
  size: 'large' | 'small'
  href: string
  /** Opens `href` in a new tab. */
  external?: boolean
  /** Fills its positioned parent. */
  cover: React.ReactNode
  /**
   * For covers that carry their own lettering: they show clean until hover or
   * keyboard focus. Without it the details stay on.
   */
  revealOnHover: boolean
  /**
   * Makes a large tile stretch to the height of the tiles beside it. Without hover the grids
   * put it on its own row, so its cover isn't cropped.
   */
  stretch?: boolean
  badge?: ReturnType<typeof eventBadge>
  eyebrow?: string | null
  meta?: React.ReactNode
  title: string
  clampTitle?: boolean
  description?: string
  /**
   * Buttons over the cover. A tile with buttons isn't one big link: the cover
   * is clickable for a pointer, and the keyboard goes to the buttons.
   */
  actions?: React.ReactNode
  /** Sits under the cover on phones, and on tablets without hover when the details are hidden. */
  caption: React.ReactNode
}

/** A bento grid tile: a cover, with the details and an arrow over it from md up. */
export default function BentoTile({
  size,
  href,
  external = false,
  cover,
  revealOnHover,
  stretch = true,
  badge,
  eyebrow,
  meta,
  title,
  clampTitle = false,
  description,
  actions,
  caption,
}: Props) {
  const isLarge = size === 'large'
  // Sermon titles run long, so a small clamped tile starts at a smaller size.
  const titleSize = isLarge
    ? 'text-[24px] lg:text-[32px]'
    : clampTitle
      ? 'text-[15px] lg:text-[17px] xl:text-[22px]'
      : 'text-[17px] lg:text-[22px]'
  const fade = 'transition-opacity duration-500 ease-smooth'
  const reveal = revealOnHover
    ? `opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-has-focus-visible:opacity-100 ${fade} md:[@media(hover:none)]:hidden`
    : ''
  const newTab = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  const frame = 'group flex h-full flex-col gap-3 rounded-[12px]'

  const content = (
    <>
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-[12px] bg-[#1E2024] ${
          isLarge && stretch
              ? 'md:aspect-auto md:flex-1 md:[@media(hover:none)]:aspect-video md:[@media(hover:none)]:flex-none'
              : ''
        }`}
      >
        <div
          className={`absolute inset-0 ${
            revealOnHover
              ? 'transition-[filter,scale] duration-500 ease-smooth md:group-hover:scale-105 md:group-hover:blur-[14px] md:group-focus-visible:scale-105 md:group-focus-visible:blur-[14px] md:group-has-focus-visible:scale-105 md:group-has-focus-visible:blur-[14px] [@media(hover:none)]:scale-100! [@media(hover:none)]:blur-none!'
              : ''
          }`}
        >
          {cover}
        </div>

        {actions && (
          <a href={href} {...newTab} tabIndex={-1} aria-hidden className="absolute inset-0" />
        )}

        {badge && (
          <EventDateBadge
            badge={badge}
            className={`bottom-3 left-3 ${
              revealOnHover
                ? `md:group-hover:opacity-0 md:group-focus-visible:opacity-0 md:group-has-focus-visible:opacity-0 [@media(hover:none)]:opacity-100! ${fade}`
                : 'md:hidden'
            }`}
          />
        )}

        <div
          className={`absolute inset-0 hidden flex-col justify-end gap-2 bg-gradient-to-t from-black/85 via-black/60 to-black/35 md:flex lg:p-6 ${
            clampTitle && !isLarge ? 'p-3' : 'p-4'
          } ${reveal} ${
            actions ? 'pointer-events-none' : ''
          }`}
        >
          {eyebrow && (
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85 ${
                isLarge ? '' : 'hidden lg:block'
              }`}
            >
              {eyebrow}
            </p>
          )}
          {meta && (
            <p
              className={`leading-snug text-white/85 ${
                clampTitle && !isLarge ? 'text-[12px] lg:text-[14px]' : 'text-[14px]'
              }`}
            >
              {meta}
            </p>
          )}
          <div className={`flex items-center justify-between ${clampTitle ? 'gap-3' : 'gap-4'}`}>
            <h3
              className={`font-semibold leading-[1.15] tracking-[-0.02em] text-white ${titleSize} ${
                clampTitle ? 'line-clamp-2' : ''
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
              className={`h-auto shrink-0 -translate-x-6 opacity-0 transition-[translate,opacity] duration-500 ease-smooth group-hover:translate-x-0 group-hover:opacity-100 group-hover:delay-200 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:delay-200 group-has-focus-visible:translate-x-0 group-has-focus-visible:opacity-100 group-has-focus-visible:delay-200 motion-reduce:delay-0! lg:mr-1 ${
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
          {actions && <div className="pointer-events-auto mt-1 flex gap-3">{actions}</div>}
        </div>
      </div>

      <div className={`md:hidden ${revealOnHover ? 'md:[@media(hover:none)]:block' : ''}`}>{caption}</div>
    </>
  )

  return actions ? (
    <article className={frame}>{content}</article>
  ) : (
    <Link href={href} {...newTab} className={frame}>
      {content}
    </Link>
  )
}
