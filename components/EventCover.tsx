import Image from 'next/image'

interface Props {
  /** Picks the pattern, so an event keeps the same one everywhere. */
  id: string
  imageUrl: string | null
  sizes: string
  priority?: boolean
}

// Each set is a ground and three tile colors from the site palette.
const PALETTES = [
  ['#FAC68F', '#FDF3ED', '#EDA759', '#ECDDCE'],
  ['#0041A2', '#0066FF', '#FAC68F', '#003380'],
  ['#ECDDCE', '#FAC68F', '#FEF9F5', '#D08A35'],
  ['#815217', '#D08A35', '#FAC68F', '#5F3C11'],
]

const COLS = 8
const ROWS = 5
const TILE = 20

function hash(text: string): number {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

/** Broken pieces forming a picture: quarter circles, triangles and squares set in a grid. */
function MosaicPattern({ id }: { id: string }) {
  const seed = hash(id)
  const [ground, ...colors] = PALETTES[seed % PALETTES.length]
  const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
    const n = hash(`${id}:${i}`)
    const x = (i % COLS) * TILE
    const y = Math.floor(i / COLS) * TILE
    const shape = [
      `M0 0H${TILE}A${TILE} ${TILE} 0 0 1 0 ${TILE}Z`,
      `M0 0H${TILE}L0 ${TILE}Z`,
      `M0 0H${TILE}V${TILE}H0Z`,
      '',
    ][(n >>> 4) % 4]
    if (!shape) return null
    return (
      <path
        key={i}
        d={shape}
        fill={colors[(n >>> 8) % colors.length]}
        transform={`translate(${x} ${y}) rotate(${((n >>> 12) % 4) * 90} ${TILE / 2} ${TILE / 2})`}
      />
    )
  })
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${COLS * TILE} ${ROWS * TILE}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      style={{ backgroundColor: ground }}
    >
      {tiles}
    </svg>
  )
}

/**
 * Fills its positioned parent with the event's cover, or a pattern when it has
 * none. Covers from Planning Center are 720×405 with lettering near the edges,
 * so give the parent a 16:9 shape.
 */
export default function EventCover({ id, imageUrl, sizes, priority }: Props) {
  if (!imageUrl) return <MosaicPattern id={id} />
  return <Image src={imageUrl} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
}
