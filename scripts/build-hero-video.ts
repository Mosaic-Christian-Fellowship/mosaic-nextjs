/**
 * Builds public/hero-video.mp4 (1920x1080) and public/hero-video-mobile.mp4 (900x900)
 * from the original camera clips. The clips are not in this repo: they live in the
 * church's shared Drive, so only the maintainer needs to run this.
 *
 *   bun scripts/build-hero-video.ts <folder with the clips> [work folder]
 *
 * Output is 23.976 fps. 30 and 60 fps clips are slowed to whole-frame steps (0.8x or
 * 0.4x), so no frame is ever repeated or skipped unevenly.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

type Profile = 'rec709' | 'slog3' | 'hlg'

interface Shot {
  file: string
  profile: Profile
  /** Start in the source clip, seconds. */
  start: number
  /** Time on screen, seconds, including both dissolves. */
  length: number
  /** Playback speed. 1 = 24 fps clips, 0.8 = 30/60 fps clips, 0.4 = 60 fps slow motion. */
  speed: 1 | 0.8 | 0.4
  /** Crops as fractions of the upright frame: left, top, width. Height follows the output shape. */
  wide: [x: number, y: number, w: number]
  square: [x: number, y: number, w: number]
  /** Exposure multiplier for slog3 and hlg clips. */
  exposure?: number
  /** Extra ffmpeg colour filters. */
  grade?: string
}

const SHOTS: Shot[] = [
  { file: '20261017_C9846.MP4', profile: 'rec709', start: 0.6, length: 2.6, speed: 0.4, wide: [0, 0, 0.82], square: [0.2, 0, 0.5625] },
  { file: 'C0251.MP4', profile: 'slog3', start: 17.6, length: 2.6, speed: 0.8, wide: [0, 0.02, 0.86], square: [0.29, 0, 0.5625], exposure: 1.2 },
  { file: 'C0241.MP4', profile: 'slog3', start: 20.3, length: 2.6, speed: 0.8, wide: [0, 0, 1], square: [0.25, 0, 0.5625], exposure: 1.25 },
  { file: 'C9666.MP4', profile: 'rec709', start: 5.5, length: 2.4, speed: 0.8, wide: [0, 0.18, 1], square: [0, 0.17, 1] },
  { file: 'C0216.MP4', profile: 'slog3', start: 0.3, length: 2.6, speed: 1, wide: [0, 0, 0.92], square: [0.2, 0, 0.5625], exposure: 1.3, grade: 'huesaturation=saturation=-0.25' },
  { file: 'C0209.MP4', profile: 'slog3', start: 1.1, length: 2.4, speed: 1, wide: [0, 0, 0.88], square: [0.22, 0, 0.5625], exposure: 2.6, grade: 'huesaturation=saturation=-0.4,colorbalance=rm=0.04:gm=0.05:bm=-0.1' },
  { file: '20260802_C9639.MP4', profile: 'rec709', start: 0.3, length: 2.6, speed: 0.8, wide: [0, 0.24, 1], square: [0, 0.2, 1] },
  { file: 'IMG_9376.MOV', profile: 'hlg', start: 20.2, length: 2.6, speed: 0.8, wide: [0, 0.32, 1], square: [0, 0.27, 1], exposure: 0.45 },
  { file: '20261002_C9779.MP4', profile: 'rec709', start: 0.1, length: 2.6, speed: 0.8, wide: [0, 0, 1], square: [0.08, 0, 0.5625] },
  { file: 'C0398.MP4', profile: 'rec709', start: 118, length: 2.8, speed: 0.8, wide: [0, 0, 1], square: [0.25, 0, 0.5625], grade: 'eq=gamma=1.25' },
]

const DISSOLVE = 0.4
const FPS = '24000/1001'
const OUTPUTS = {
  wide: { w: 1920, h: 1080, file: 'public/hero-video.mp4', crf: 29, maxrate: '1700k' },
  square: { w: 900, h: 900, file: 'public/hero-video-mobile.mp4', crf: 30, maxrate: '900k' },
} as const
type Format = keyof typeof OUTPUTS

const [clips, work = join(tmpdir(), 'mosaic-hero-video')] = process.argv.slice(2)
if (!clips) throw new Error('Usage: bun scripts/build-hero-video.ts <folder with the clips> [work folder]')
mkdirSync(work, { recursive: true })

// --- Colour -----------------------------------------------------------------

type Vec = [number, number, number]
type Mat = [Vec, Vec, Vec]

const mul = (m: Mat, v: Vec): Vec => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) as Vec

// Linear light to linear Rec.709. Each row sums to 1, so white stays white.
const TO_709: Record<Exclude<Profile, 'rec709'>, Mat> = {
  // S-Gamut3.Cine
  slog3: [
    [1.6269, -0.5401, -0.0868],
    [-0.1785, 1.4179, -0.2394],
    [-0.0444, -0.1959, 1.2403],
  ],
  // BT.2020
  hlg: [
    [1.6605, -0.5876, -0.0728],
    [-0.1246, 1.1329, -0.0083],
    [-0.0182, -0.1006, 1.1187],
  ],
}

// Camera code value (0 to 1) to scene light, where 0.18 is mid grey.
const DECODE = {
  slog3: (v: number) =>
    v >= 171.2102946929 / 1023
      ? 10 ** ((v * 1023 - 420) / 261.5) * 0.19 - 0.01
      : ((v * 1023 - 95) * 0.01125) / (171.2102946929 - 95),
  hlg: (v: number) =>
    (v <= 0.5 ? (v * v) / 3 : (Math.exp((v - 0.55991073) / 0.17883277) + 0.28466892) / 12) * 3.6,
}

// Filmic curve (Narkowicz ACES fit): rolls highlights off instead of clipping them.
const tone = (x: number) => {
  const v = Math.max(0, x) * 0.8
  return Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14))
}
const encode = (x: number) => Math.min(1, Math.max(0, x)) ** (1 / 2.2)

function writeLut(profile: Exclude<Profile, 'rec709'>, exposure: number): string {
  const size = 33
  const path = join(work, `${profile}-${exposure}.cube`)
  const rows = [`LUT_3D_SIZE ${size}`]
  for (let b = 0; b < size; b++)
    for (let g = 0; g < size; g++)
      for (let r = 0; r < size; r++) {
        const light = [r, g, b].map((c) => DECODE[profile](c / (size - 1)) * exposure) as Vec
        rows.push(mul(TO_709[profile], light).map((c) => encode(tone(c)).toFixed(6)).join(' '))
      }
  writeFileSync(path, rows.join('\n') + '\n')
  return path
}

function colour({ profile, exposure = 1, grade }: Shot): string {
  const steps: string[] = []
  if (profile !== 'rec709') {
    // Sony stores S-Log3 as full-range code values; the iPhone's HLG is video range.
    const range = profile === 'slog3' ? 'full' : 'limited'
    const matrix = profile === 'slog3' ? 'bt709' : 'bt2020'
    steps.push(
      `scale=in_range=${range}:in_color_matrix=${matrix}:out_range=full,format=gbrp16le`,
      `lut3d=file='${writeLut(profile, exposure)}':interp=tetrahedral`,
    )
  }
  if (grade) steps.push(grade)
  steps.push('scale=out_color_matrix=bt709:out_range=limited,format=yuv420p')
  return steps.join(',')
}

// --- ffmpeg -----------------------------------------------------------------

function ffmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
    p.on('error', reject)
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`))))
  })
}

const piece = (i: number, format: Format) => join(work, `${format}-${i}.mp4`)

async function renderShot(shot: Shot, i: number): Promise<void> {
  // 0.8x reads the clip at 30 fps and 0.4x at 60 fps, then plays every frame at 24.
  const readFps = { 1: FPS, 0.8: '30000/1001', 0.4: '60000/1001' }[shot.speed]
  const retime = `fps=${readFps},setpts=N/(${FPS})/TB`
  const crop = (format: Format) => {
    const { w, h } = OUTPUTS[format]
    const [x, y, width] = shot[format]
    return `crop=iw*${width}:iw*${width}*${h}/${w}:iw*${x}:ih*${y},scale=${w}:${h}:flags=lanczos,setsar=1`
  }
  const enc = ['-r', FPS, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10']
  await ffmpeg([
    '-ss', String(shot.start), '-t', String(shot.length * shot.speed + 0.3), '-i', join(clips, shot.file),
    '-filter_complex',
    `[0:v]${retime},split[a][b];[a]${crop('wide')},${colour(shot)}[wide];[b]${crop('square')},${colour(shot)}[square]`,
    ...(['wide', 'square'] as const).flatMap((f) => ['-map', `[${f}]`, '-t', String(shot.length), ...enc, piece(i, f)]),
  ])
}

async function join_(format: Format): Promise<void> {
  const { file, crf, maxrate } = OUTPUTS[format]
  // The first shot is added again at the end, and the file starts after its dissolve,
  // so the last frame runs straight into the first one when the video loops.
  const order = [...SHOTS.keys(), 0]
  const chain: string[] = []
  let at = 0
  let prev = '[0:v]'
  for (let n = 1; n < order.length; n++) {
    at += SHOTS[order[n - 1]].length - DISSOLVE
    chain.push(`${prev}[${n}:v]xfade=transition=fade:duration=${DISSOLVE}:offset=${at.toFixed(3)}[x${n}]`)
    prev = `[x${n}]`
  }
  chain.push(`${prev}trim=start=${DISSOLVE}:end=${(at + DISSOLVE).toFixed(3)},setpts=PTS-STARTPTS,hqdn3d=1.5:1.5:4:4[out]`)
  await ffmpeg([
    ...order.flatMap((i) => ['-i', piece(i, format)]),
    '-filter_complex', chain.join(';'), '-map', '[out]', '-r', FPS, '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', maxrate, '-bufsize', '4M',
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-movflags', '+faststart', file,
  ])
}

// Four shots at a time: decoding 4K uses several cores per clip.
const queue = [...SHOTS.entries()]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await renderShot(next[1], next[0])
  }),
)
await Promise.all([join_('wide'), join_('square')])
