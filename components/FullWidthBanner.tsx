import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Photo } from '@/lib/rotating-photos'

export default function FullWidthBanner({ photo }: { photo: Photo }) {
  return (
    <section className="relative min-h-[660px] md:min-h-[720px] flex items-end pt-20 pb-12 md:pb-16 px-6 overflow-hidden bg-black">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="100vw"
        priority={false}
        className="object-cover object-[var(--pos-phone)] md:object-[var(--pos)]"
        style={
          {
            '--pos': photo.position,
            '--pos-phone': photo.phonePosition ?? photo.position,
          } as CSSProperties
        }
      />
      {/* Dark only behind the text, so the face above it stays clear. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.7)_35%,rgba(0,0,0,0)_70%)]" />

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center gap-8">
        <h2 className="text-2xl md:text-[40px] font-semibold text-white leading-[1.2] text-balance">
          We reach the lost for Christ, embrace them in the Gospel,
          and disciple them to Christ.
        </h2>
        <Link
          href="/about"
          className="inline-flex items-center h-[50px] px-8 bg-[#0066FF] btn-sheen [--sheen-size:75%_28px] [--sheen-at:50%_-14px] text-white text-[15px] font-semibold rounded-[10px] hover:brightness-110 transition-[filter]"
        >
          Get to know us
        </Link>
      </div>
    </section>
  )
}
