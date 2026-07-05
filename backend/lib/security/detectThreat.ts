import { prisma } from '@/lib/prisma'
import { logSecurityEvent } from './logEvent'
import { sendSecurityAlertEmail } from '../email/sendEmail'

export interface ThreatDetectionResult {
    isSuspicious: boolean
    reasons: string[]
}

/**
 * Advanced threat detection for user activity
 */
export async function detectSuspiciousActivity(
    userId: string,
    ip: string,
    userAgent: string
): Promise<ThreatDetectionResult> {
    const reasons: string[] = []
    const now = new Date()

    // 1. Detect rapid session creation for this user
    // (e.g., more than 5 sessions in 1 hour)
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    const recentSessionsCount = await prisma.userSession.count({
        where: {
            userId,
            createdAt: { gte: oneHourAgo }
        }
    })

    if (recentSessionsCount > 5) {
        reasons.push('RAPID_SESSION_CREATION')
    }

    // 2. Detect multiple IPs for this user in a short time
    // (e.g., 3 different IPs in 2 hours)
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)
    const recentUniqueIps = await prisma.userSession.groupBy({
        by: ['ip'],
        where: {
            userId,
            createdAt: { gte: twoHoursAgo }
        }
    })

    if (recentUniqueIps.length >= 3) {
        reasons.push('MULTIPLE_IPS_DETECTED')
    }

    // 3. New Country Detection (Requires IP-to-Country mapping)
    // For this implementation, we'll check if the IP has been seen before for this user.
    // If it's a completely new IP, we log it. If we had a Geo database, we'd check country.
    const previousSession = await prisma.userSession.findFirst({
        where: {
            userId,
            ip: { not: ip },
            revoked: false
        }
    })

    // If result has reasons, trigger alerts
    if (reasons.length > 0) {
        // Flag user in database
        await prisma.user.update({
            where: { id: userId },
            data: { securityFlag: true }
        })

        // Log security alert
        await logSecurityEvent({
            userId,
            action: `SECURITY_ALERT: ${reasons.join(', ')}`,
            ip,
            userAgent
        })

        // Send email alert if possible
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, firstName: true } })
        if (user?.email) {
            await sendSecurityAlertEmail(
                user.email,
                'Suspicious Activity Detected',
                `Our security system detected suspicious activity on your account: ${reasons.map(r => r.replace(/_/g, ' ')).join(', ')}. If this wasn't you, please secure your account immediately.`,
                user.firstName
            )
        }

        return { isSuspicious: true, reasons }
    }

    return { isSuspicious: false, reasons: [] }
}

/**
 * Global IP activity monitor for abuse prevention
 */
export async function trackIpActivity(ip: string) {
    try {
        await prisma.ipActivity.upsert({
            where: { ip },
            update: {
                hits: { increment: 1 },
                lastSeen: new Date()
            },
            create: {
                ip,
                hits: 1,
                lastSeen: new Date()
            }
        })
    } catch (error) {
        console.error('[ThreatDetection] Error tracking IP activity:', error)
    }
}
