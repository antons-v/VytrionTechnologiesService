import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { addCorsHeaders } from '@/lib/utils'
import { rateLimit, getClientIdentifier } from '@/lib/rateLimit'

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 })
}

// GET /api/portfolio — public list of published portfolio items, ordered.
export async function GET(request: NextRequest) {
  try {
    const identifier = getClientIdentifier(request)
    const limit = rateLimit(identifier, { windowMs: 60 * 1000, maxRequests: 60 })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const items = await prisma.portfolioItem.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      select: { id: true, title: true, imageUrl: true, link: true, description: true },
    })

    const response = NextResponse.json({ items })
    response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=60')
    return addCorsHeaders(response, request)
  } catch (error: any) {
    console.error('Portfolio endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
