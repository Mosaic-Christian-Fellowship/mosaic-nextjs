import type { eventBadge } from '@/lib/events'

const SIZES = {
  sm: { box: 'w-9 h-9 rounded-[6px]', label: 'text-[8px] leading-none', value: 'text-[13px]' },
  md: { box: 'w-12 h-12 rounded-[10px]', label: 'text-[10px]', value: 'text-[16px]' },
}

/** The small month and day tile that sits on an event cover. Position it with className. */
export default function EventDateBadge({
  badge,
  size = 'md',
  className = '',
}: {
  badge: ReturnType<typeof eventBadge>
  size?: keyof typeof SIZES
  className?: string
}) {
  const s = SIZES[size]
  return (
    <div
      className={`absolute flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm ${s.box} ${className}`}
    >
      <span className={`font-bold text-[#0066FF] ${s.label}`}>{badge.label}</span>
      <span className={`font-bold text-[#1E2024] leading-none ${s.value}`}>{badge.value}</span>
    </div>
  )
}
