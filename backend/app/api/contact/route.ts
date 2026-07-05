import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, addCorsHeaders } from '@/lib/utils'
import { z } from 'zod'
import { rateLimit, getClientIdentifier } from '@/lib/rateLimit'
import { isDisposableEmail } from '@/lib/security/disposableEmailDomains'

const contactMessageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(200),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(1).max(5000),
  // Honeypot: hidden field on the form. Real users never fill it; bots do.
  company: z.string().max(200).optional(),
})

const updateContactMessageSchema = z.object({
  isRead: z.boolean().optional(),
  archived: z.boolean().optional(),
})

// Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 200 })
}

// POST /api/contact - Create contact message (public, rate limited)
export async function POST(request: NextRequest) {
  try {
    // Rate limit contact form submissions
    const identifier = getClientIdentifier(request)
    const rateLimitResult = rateLimit(identifier, {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 5, // 5 requests per window
    })

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    // Reject oversized bodies before parsing (cheap DoS guard).
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > 20_000) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }

    let body
    try {
      body = await request.json()
    } catch (parseError) {
      console.error('JSON parsing error:', parseError)
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    const data = contactMessageSchema.parse(body)

    // Honeypot tripped → almost certainly a bot. Pretend it worked and drop it
    // silently (never saved), so bots don't learn to adapt.
    if (data.company && data.company.trim() !== '') {
      return NextResponse.json(
        { message: 'Contact message submitted successfully' },
        { status: 201 }
      )
    }

    // Block throwaway / temporary email addresses so we can actually reply.
    // `code` lets the client show a localized message.
    if (isDisposableEmail(data.email)) {
      return NextResponse.json(
        { error: 'Please use a permanent email address so we can get back to you.', code: 'disposable_email' },
        { status: 400 }
      )
    }

    const message = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject || null,
        message: data.message,
      },
    })

    const response = NextResponse.json(
      {
        message: 'Contact message submitted successfully',
        contactMessage: message,
      },
      { status: 201 }
    )

    return response
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create contact message error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while submitting the contact message'
      },
      { status: 500 }
    )
  }
}

// GET /api/contact - List contact messages (Admin only)
export async function GET(request: NextRequest) {
  try {
    const adminCheck = await requireAdmin(request)
    if (adminCheck.error) return adminCheck.error

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit
    const archived = searchParams.get('archived')
    const isRead = searchParams.get('isRead')

    const where: any = {}
    if (archived === 'true') {
      where.archived = true
    } else if (archived === 'false') {
      where.archived = false
    }
    if (isRead === 'true') {
      where.isRead = true
    } else if (isRead === 'false') {
      where.isRead = false
    }

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.contactMessage.count({ where }),
    ])

    const response = NextResponse.json(
      {
        messages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    )

    return response
  } catch (error: any) {
    console.error('Get contact messages error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
      },
      { status: 500 }
    )
  }
}
