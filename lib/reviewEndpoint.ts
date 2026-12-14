export const REVIEW_TOKEN_KEY = 'agentation-review-token'

export type ReviewEndpointInput = {
  baseUrl: string | undefined
  search: string
  storedToken: string | null
}

export type ReviewEndpointResult = {
  endpoint: string | null
  /** Token to write to localStorage, or null when nothing changes. */
  tokenToStore: string | null
  /** True when the address bar still carries ?review=. */
  stripQuery: boolean
}

// Decides where a review preview sends its notes. A ?review=<token> link
// wins over a stored token and replaces it.
export function resolveReviewEndpoint({
  baseUrl,
  search,
  storedToken,
}: ReviewEndpointInput): ReviewEndpointResult {
  const queryToken = new URLSearchParams(search).get('review')?.trim() || null
  const token = queryToken ?? storedToken
  const base = baseUrl?.trim().replace(/\/+$/, '')
  return {
    endpoint: base && token ? `${base}/r/${encodeURIComponent(token)}` : null,
    tokenToStore: queryToken && queryToken !== storedToken ? queryToken : null,
    stripQuery: queryToken !== null,
  }
}
