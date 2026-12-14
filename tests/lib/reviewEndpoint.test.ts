import { describe, expect, it } from 'vitest'
import { resolveReviewEndpoint } from '@/lib/reviewEndpoint'

const base = 'https://notes.example.org'

describe('resolveReviewEndpoint', () => {
  it('stores a token from the query and asks to strip it', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: '?review=abc', storedToken: null })).toEqual({
      endpoint: `${base}/r/abc`,
      tokenToStore: 'abc',
      stripQuery: true,
    })
  })

  it('reuses the stored token when the query has none', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: '', storedToken: 'abc' })).toEqual({
      endpoint: `${base}/r/abc`,
      tokenToStore: null,
      stripQuery: false,
    })
  })

  it('replaces a stored token with a different one from the query', () => {
    const r = resolveReviewEndpoint({ baseUrl: `${base}/`, search: '?x=1&review=new', storedToken: 'old' })
    expect(r.endpoint).toBe(`${base}/r/new`)
    expect(r.tokenToStore).toBe('new')
  })

  it('returns no endpoint without a base URL, but still strips the token from the address bar', () => {
    const r = resolveReviewEndpoint({ baseUrl: undefined, search: '?review=abc', storedToken: null })
    expect(r.endpoint).toBeNull()
    expect(r.stripQuery).toBe(true)
  })

  it('returns no endpoint without any token', () => {
    expect(resolveReviewEndpoint({ baseUrl: base, search: '', storedToken: null }).endpoint).toBeNull()
  })
})
