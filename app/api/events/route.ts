import { NextRequest, NextResponse } from 'next/server'
import { getUpcomingEvents } from '@/lib/events-store'

export async function GET(req: NextRequest) {
  try {
    const filtered = await getUpcomingEvents()

    // Optional limit (for homepage "What's Happening" — next 5)
    const limit = parseInt(req.nextUrl.searchParams.get('limit') ?? '') || filtered.length
    const limited = filtered.slice(0, limit)

    return NextResponse.json({
      data: limited,
      meta: { total: filtered.length },
    }, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  } catch (err) {
    console.error('GET /api/events error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
