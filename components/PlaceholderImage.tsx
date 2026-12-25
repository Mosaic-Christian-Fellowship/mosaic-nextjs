import Image from 'next/image'

interface Props {
  label?: string
  aspectRatio?: string
  className?: string
  /** Path of the real photo once there is one. `label` becomes its alt text. */
  src?: string
  /** CSS object-position for `src`, when a centered crop cuts someone off. */
  position?: string
  /** next/image `sizes` for `src`, when the photo isn't in a column from 768px. */
  sizes?: string
}

/*
  Neutral image placeholder. Reads as an intentional "photo coming" slot
  rather than an unfinished developer block. Replaces the previous #FF69B4
  fill that was shipping to production across About, Staff, and I'm New.
*/
export default function PlaceholderImage({
  label = 'Image',
  aspectRatio = 'aspect-video',
  className = '',
  src,
  position,
  sizes = '(min-width: 768px) 60vw, 100vw',
}: Props) {
  if (src) {
    return (
      <div className={`relative overflow-hidden rounded-2xl ${aspectRatio} ${className}`}>
        <Image
          src={src}
          alt={label}
          fill
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={`${label} (photo coming soon)`}
      className={`${aspectRatio} flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F2F4F6] text-[#6B7280] ${className}`}
    >
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
        <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xs font-medium tracking-wide">{label}</span>
    </div>
  )
}
