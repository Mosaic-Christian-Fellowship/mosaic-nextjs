'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { REVIEW_TOKEN_KEY, resolveReviewEndpoint } from '@/lib/reviewEndpoint'

// next.config.ts sets this flag only for local dev and `review` builds. In other builds the
// import() below is dead code, so the agentation chunk is never emitted.
const Agentation =
  process.env.NEXT_PUBLIC_REVIEW_TOOLBAR === '1'
    ? dynamic(() => import('agentation').then((m) => m.Agentation), { ssr: false })
    : () => null

const LOCAL_ENDPOINT = 'http://localhost:4747'

type Props = {
  mode: 'local' | 'review'
  baseUrl?: string
}

export default function ReviewToolbar({ mode, baseUrl }: Props) {
  const [endpoint, setEndpoint] = useState<string | null>(mode === 'local' ? LOCAL_ENDPOINT : null)

  useEffect(() => {
    if (mode !== 'review') return
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(REVIEW_TOKEN_KEY)
    } catch {}
    const result = resolveReviewEndpoint({ baseUrl, search: window.location.search, storedToken: stored })
    if (result.tokenToStore) {
      try {
        window.localStorage.setItem(REVIEW_TOKEN_KEY, result.tokenToStore)
      } catch {}
    }
    if (result.stripQuery) {
      const url = new URL(window.location.href)
      url.searchParams.delete('review')
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
    }
    // localStorage and the address bar exist only in the browser, so the endpoint can't be derived during render without a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEndpoint(result.endpoint)
  }, [mode, baseUrl])

  if (!endpoint) return null
  return <Agentation endpoint={endpoint} />
}
