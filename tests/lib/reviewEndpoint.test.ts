import { describe, expect, it } from 'vitest'
import { resolveReviewEndpoint } from '@/lib/reviewEndpoint'

const base = 'https://notes.example.org'
const good = 'abcdefghij_ABCD-1234'

describe('resolveReviewEndpoint', () => {
  it('stores a valid token from the query and asks to strip it', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: `?review=${good}`, storedToken: null })).toEqual({
      endpoint: `${base}/r/${good}`,
      tokenToStore: good,
      stripQuery: true,
    })
  })

  it('reuses the stored token when the query has none', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: '', storedToken: good })).toEqual({
      endpoint: `${base}/r/${good}`,
      tokenToStore: null,
      stripQuery: false,
    })
  })

  it('replaces a stored token with a different one from the query', () => {
    const next = 'zyxwvutsrq_0987-ZYXW'
    const r = resolveReviewEndpoint({ baseUrl: `${base}/`, search: `?x=1&review=${next}`, storedToken: good })
    expect(r.endpoint).toBe(`${base}/r/${next}`)
    expect(r.tokenToStore).toBe(next)
  })

  it('returns no endpoint without a base URL, but still strips the token from the address bar', () => {
    const r = resolveReviewEndpoint({ baseUrl: undefined, search: `?review=${good}`, storedToken: null })
    expect(r.endpoint).toBeNull()
    expect(r.stripQuery).toBe(true)
  })

  it('returns no endpoint without any token', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: '', storedToken: null }).endpoint).toBeNull()
  })

  const hostile: [string, string][] = [
    ['..', '..'],
    ['.', '.'],
    ['encoded dots', '%2e%2e'],
    ['slash', `${good}/x`],
    ['question mark', `${good}?x`],
    ['hash', `${good}%23x`],
    ['CRLF', `${good}%0d%0a`],
    ['15 characters', 'a'.repeat(15)],
    ['129 characters', 'a'.repeat(129)],
  ]

  it.each(hostile)('rejects a %s token from the query: no endpoint, stripped, not stored', (_n, bad) => {
    const r = resolveReviewEndpoint({ baseUrl: base, search: `?review=${bad}`, storedToken: null })
    expect(r).toEqual({ endpoint: null, tokenToStore: null, stripQuery: true })
  })

  it.each(hostile)('ignores a stored %s token', (_n, bad) => {
    const decoded = decodeURIComponent(bad)
    expect(resolveReviewEndpoint({ baseUrl: base, search: '', storedToken: decoded }).endpoint).toBeNull()
  })

  it('falls back to a valid stored token when the query token is invalid', () => {
    const r = resolveReviewEndpoint({ baseUrl: base, search: '?review=..', storedToken: good })
    expect(r).toEqual({ endpoint: `${base}/r/${good}`, tokenToStore: null, stripQuery: true })
  })

  it('accepts a 16 and a 128 character token', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: `?review=${'a'.repeat(16)}`, storedToken: null }).endpoint).not.toBeNull()
    expect(resolveReviewEndpoint({ baseUrl: base, search: `?review=${'a'.repeat(128)}`, storedToken: null }).endpoint).not.toBeNull()
  })
})
