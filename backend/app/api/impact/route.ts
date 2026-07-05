import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { addCorsHeaders } from '@/lib/utils'
import { rateLimit, getClientIdentifier } from '@/lib/rateLimit'

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 })
}

// GET /api/impact — public impact figures, read straight from the database.
//
// The numbers live in the single `ImpactStat` row (id = "main"). Edit them
// directly in the DB (e.g. `npx prisma studio`) — no redeploy needed. The row is
// auto-created (all zeros) on first request so it's ready to edit.
export async function GET(request: NextRequest) {
  try {
    const identifier = getClientIdentifier(request)
    const limit = rateLimit(identifier, { windowMs: 60 * 1000, maxRequests: 60 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    let row = await prisma.impactStat.findUnique({ where: { id: 'main' } })
    if (!row) {
      row = await prisma.impactStat.create({ data: { id: 'main' } })
    }

    const response = NextResponse.json({
      currency: row.currency,
      donationRate: 0,
      monthDonation: row.monthDonation,
      monthGoal: row.monthGoal,
      totalDonated: row.totalDonated,
    })
    response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=60')
    return addCorsHeaders(response, request)
  } catch (error: any) {
    console.error('Impact endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
