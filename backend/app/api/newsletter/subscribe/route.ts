/**
 * POST /api/newsletter/subscribe — public newsletter signup for visitors
 * WITHOUT an account. Registered users opt in via their profile / registration
 * (User.marketingOptIn) instead. Idempotent: re-subscribing just re-activates.
 *
 * Body: { email }
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { addCorsHeaders } from '@/lib/utils'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 })
}

const schema = z.object({ email: z.string().email() })

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return addCorsHeaders(NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }), request)
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return addCorsHeaders(
      NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 }),
      request,
    )
  }

  const email = parsed.data.email.trim().toLowerCase()

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, active: true },
      update: { active: true },
    })
  } catch (err) {
    console.error('[newsletter/subscribe] error:', (err as Error).message)
    return addCorsHeaders(
      NextResponse.json({ error: 'Could not subscribe right now. Please try again.' }, { status: 500 }),
      request,
    )
  }

  return addCorsHeaders(NextResponse.json({ message: 'Subscribed' }), request)
}
