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

// 16 is the note server's minimum token length. The allowlist keeps dot segments,
// slashes and control characters out of the endpoint path.
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/

function validToken(token: string | null | undefined): string | null {
  return token && TOKEN_PATTERN.test(token) ? token : null
}

// Decides where a review preview sends its notes. A valid ?review=<token> link
// wins over a stored token and replaces it. Invalid tokens count as no token.
export function resolveReviewEndpoint({
  baseUrl,
  search,
  storedToken,
}: ReviewEndpointInput): ReviewEndpointResult {
  const params = new URLSearchParams(search)
  const queryToken = validToken(params.get('review'))
  const stored = validToken(storedToken)
  const token = queryToken ?? stored
  const base = baseUrl?.trim().replace(/\/+$/, '')
  return {
    endpoint: base && token ? `${base}/r/${token}` : null,
    tokenToStore: queryToken && queryToken !== storedToken ? queryToken : null,
    stripQuery: params.has('review'),
  }
}
