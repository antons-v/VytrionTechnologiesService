import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { addCorsHeaders } from '@/lib/utils'
import { rateLimit, getClientIdentifier } from '@/lib/rateLimit'

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 })
}

// GET /api/automations — public list of published automations, ordered.
export async function GET(request: NextRequest) {
  try {
    const identifier = getClientIdentifier(request)
    const limit = rateLimit(identifier, { windowMs: 60 * 1000, maxRequests: 60 })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const items = await prisma.automation.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      select: { id: true, title: true, mediaUrl: true, mediaType: true, description: true },
    })

    const response = NextResponse.json({ items })
    response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=60')
    return addCorsHeaders(response, request)
  } catch (error: any) {
    console.error('Automations endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
