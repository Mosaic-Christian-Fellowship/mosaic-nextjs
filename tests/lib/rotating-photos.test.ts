import { afterEach, describe, expect, it, vi } from 'vitest'
import { choosePhotos, type Photo, type Pool } from '@/lib/rotating-photos'

const photo = (original: string, src = `/${original}.webp`): Photo => ({
  original,
  src,
  alt: original,
  position: '50% 50%',
})

/** Every outcome the random function can produce. */
const outcomes = (sections: Record<string, Pool>, fixed: string[] = []) =>
  Array.from({ length: 100 }, (_, i) => choosePhotos(sections, fixed, () => i / 100))

afterEach(() => vi.restoreAllMocks())

describe('choosePhotos', () => {
  it('never shows one original twice, even as two different crops', () => {
    const sections: Record<string, Pool> = {
      a: [photo('x', '/a/x.webp'), photo('y')],
      b: [photo('x', '/b/x.webp'), photo('y')],
    }
    for (const chosen of outcomes(sections)) expect(chosen.a.original).not.toBe(chosen.b.original)
    expect(new Set(outcomes(sections).map((c) => c.a.original))).toEqual(new Set(['x', 'y']))
  })

  it('never picks a photo that is fixed elsewhere on the page', () => {
    for (const chosen of outcomes({ a: [photo('x'), photo('y')] }, ['x'])) {
      expect(chosen.a.original).toBe('y')
    }
  })

  it('finds the only valid choice when taking the first section first would fail', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const chosen of outcomes({ a: [photo('x'), photo('y')], b: [photo('x')] })) {
      expect([chosen.a.original, chosen.b.original]).toEqual(['y', 'x'])
    }
    expect(warn).not.toHaveBeenCalled()
  })

  it('still fills every section and logs when no choice avoids a repeat', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const chosen = choosePhotos({ a: [photo('x')], b: [photo('x')], c: [photo('x'), photo('y')] })
    expect([chosen.a.original, chosen.b.original, chosen.c.original]).toEqual(['x', 'x', 'y'])
    expect(warn).toHaveBeenCalled()
  })
})
