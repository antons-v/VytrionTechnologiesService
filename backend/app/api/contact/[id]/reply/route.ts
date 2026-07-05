import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/utils'
import { z } from 'zod'
import { sendContactReplyEmail } from '@/lib/email/sendEmail'

const replyContactMessageSchema = z.object({
  subject: z.string().min(1),
  message: z.string().min(1),
})

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}

// POST /api/contact/[id]/reply - Reply to contact message (Admin only)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: messageId } = await params

    const adminCheck = await requireAdmin(request)
    if (adminCheck.error) return adminCheck.error

    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    const data = replyContactMessageSchema.parse(body)

    const contactMessage = await prisma.contactMessage.findUnique({
      where: { id: messageId },
    })

    if (!contactMessage) {
      return NextResponse.json({ error: 'Contact message not found' }, { status: 404 })
    }

    // If the contact is a registered user, create a UserMessage so they see it in their inbox
    const user = await prisma.user.findUnique({
      where: { email: contactMessage.email },
    })

    let userMessage = null

    if (user) {
      userMessage = await prisma.userMessage.create({
        data: {
          userId: user.id,
          sender: 'Admin',
          subject: data.subject,
          message: data.message,
          contactMessageId: messageId,
          status: 'SENT',
        },
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      })
    }

    await prisma.contactMessage.update({
      where: { id: messageId },
      data: { isRead: true },
    })

    // Always send an email — registered or not, the contact deserves a reply
    const emailResult = await sendContactReplyEmail(
      contactMessage.email,
      contactMessage.name,
      contactMessage.subject,
      contactMessage.message,
      data.message
    )

    if (!emailResult.success) {
      console.warn(`[Contact Reply] Email delivery failed for ${contactMessage.email}:`, emailResult.error)
    }

    return NextResponse.json(
      {
        message: 'Reply sent successfully.',
        emailSent: emailResult.success,
        userMessage: userMessage
          ? { ...userMessage, status: userMessage.status || 'SENT' }
          : null,
        userFound: !!user,
      },
      { status: 201 }
    )
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 })
    }

    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Contact message not found' }, { status: 404 })
    }

    console.error('Reply to contact message error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while sending the reply',
      },
      { status: 500 }
    )
  }
}
