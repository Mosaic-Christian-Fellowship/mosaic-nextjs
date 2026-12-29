/*
  Photos that rotate. A page calls `choosePhotos` once while it renders on the server, so each
  regeneration of the cached page (`revalidate`) gives a new choice.
*/

export interface Photo {
  /** Drive id of the original shot, so two crops of one shot count as the same photo. */
  original: string
  src: string
  alt: string
  /** CSS object-position. */
  position: string
  /** Overrides `position` below 768px. Only the home banner reads it. */
  phonePosition?: string
}

export type Pool = readonly [Photo, ...Photo[]]

/**
 * One photo per section, with no original used twice on the page. `fixed` lists the originals of
 * photos on the same page that don't rotate; none of today's fixed photos is in a pool.
 * Picks at random among the valid choices. If none exists, picks among those with the fewest
 * repeats and logs it.
 */
export function choosePhotos<K extends string>(
  sections: Record<K, Pool>,
  fixed: readonly string[] = [],
  random: () => number = Math.random,
): Record<K, Photo> {
  // Every combination is checked. A page has a few sections with a few photos each.
  let choices: { picked: [string, Photo][]; used: string[]; repeats: number }[] = [
    { picked: [], used: [...fixed], repeats: 0 },
  ]
  for (const [name, pool] of Object.entries(sections) as [K, Pool][]) {
    choices = choices.flatMap(({ picked, used, repeats }) =>
      pool.map((photo) => ({
        picked: [...picked, [name, photo] as [string, Photo]],
        used: [...used, photo.original],
        repeats: repeats + (used.includes(photo.original) ? 1 : 0),
      })),
    )
  }

  const fewest = Math.min(...choices.map((c) => c.repeats))
  if (fewest > 0) {
    console.warn(`[rotating-photos] no choice without a repeat in: ${Object.keys(sections).join(', ')}`)
  }
  const best = choices.filter((c) => c.repeats === fewest)
  return Object.fromEntries(best[Math.floor(random() * best.length)].picked) as Record<K, Photo>
}

const DSC_5645 = '1IF9opa2LcyyHzvcT3GBe0VWQUIjmShbJ'
const DSC04394 = '1x3qS7lebIa8-UHRC0rlWCn3GIqSIquQH'

export const HOME_POOLS = {
  sunday: [
    { original: DSC_5645, src: '/what-to-expect-sunday.webp', alt: 'Two people laughing together in their seats on a Sunday at Mosaic', position: '64% 35%' },
    { original: '1jkcqUaGuwy5W_BEZUDZm_UqcStOqpeo6', src: '/home/sunday/greeting.webp', alt: 'A man laughing as people greet each other between the rows of seats', position: '50% 50%' },
    { original: '1GExBuL00I9KG4idwFtVHI2lRgTMUkyql', src: '/home/sunday/hug.webp', alt: 'Two people hugging and smiling beside the rows of seats', position: '50% 25%' },
    { original: '1pa79WXBMT6LFaZILoqI5fSrRkMHZuSZ_', src: '/home/sunday/chatting.webp', alt: 'A group of people talking and laughing together after a service', position: '50% 50%' },
    { original: '1y3ufMhb61BAan8oiQNtNMxCGRmtPz8L8', src: '/home/sunday/communion.webp', alt: 'People lining up to receive communion on a Sunday', position: '50% 50%' },
  ],
  banner: [
    { original: '1hVlR7Dc90vmfYopqSTPxxLmKA1KRJYtt', src: '/home/banner.webp', alt: 'A man raising his hand in prayer among others seated with heads bowed', position: '50% 50%', phonePosition: '64% 50%' },
    { original: '1hjDH7KLfkddO41ULmv-Ecuzzad-5-uDs', src: '/home/banner/worship.webp', alt: 'People standing in worship, facing the lyrics on the screen', position: '50% 40%' },
    { original: DSC04394, src: '/home/banner/tree.webp', alt: 'A large group posing under a tree with orange fall leaves', position: '50% 75%' },
    { original: '1KpuzvknMwSVb0EHdETQ7RLNt4RILlG2u', src: '/home/banner/room.webp', alt: 'The congregation gathered for a group photo behind tables set for a meal', position: '50% 55%' },
  ],
} satisfies Record<string, Pool>

export const ABOUT_POOLS = {
  whoWeAre: [
    { original: '1jkNfQdY1vZktjK4D3O1xBUv3O9WA4hfw', src: '/about/who-we-are.webp', alt: 'People from Mosaic gathered outdoors at a congregational retreat', position: '50% 50%' },
    { original: DSC04394, src: '/home/banner/tree.webp', alt: 'A large group posing under a tree with orange fall leaves', position: '50% 70%' },
    { original: DSC_5645, src: '/what-to-expect-sunday.webp', alt: 'Two people laughing together in their seats on a Sunday at Mosaic', position: '70% 50%' },
  ],
} satisfies Record<string, Pool>

export const IM_NEW_POOLS = {
  kids: [
    { original: '1t6lABhMpwYc-luRd9bxMTfUhLnmh29VB', src: '/im-new/marshmallows.webp', alt: "A child's hands building a shape from toothpicks and marshmallows", position: '50% 50%' },
    { original: '1H1SYke3PKdoKWgkQlbN3QDRINl-muUL7', src: '/im-new/kids-ministry.webp', alt: "Children's ministry teachers clapping and cheering", position: '50% 50%' },
    { original: '15sgHQpMbr8F6ZNYLtH2tPJ4NoXfQyZ8-', src: '/im-new/minis.webp', alt: 'The MINIs classroom, with small tables, chairs, and a number rug', position: '50% 50%' },
    { original: '1VMTVPpCRo3Ih_WZ8dKmG97X3CTocLxQe', src: '/im-new/crafts.webp', alt: 'A helper and a child working on a foil craft together at a table', position: '50% 50%' },
    { original: '1hz40AdgoEcMMRnSja-qJXznkfBgKwOuS', src: '/im-new/science-vbs.webp', alt: 'A teacher speaking to a class at Science VBS', position: '50% 50%' },
  ],
} satisfies Record<string, Pool>
