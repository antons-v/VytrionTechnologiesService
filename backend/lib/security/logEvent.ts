import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getGeoFromIp } from './geo'

interface SecurityLogEvent {
    userId?: string
    adminId?: string
    action: string
    ip?: string
    userAgent?: string
}

/**
 * Log security events to the SecurityLog table
 */
export async function logSecurityEvent({
    userId,
    adminId,
    action,
    ip,
    userAgent,
}: SecurityLogEvent): Promise<void> {
    try {
        const geo = ip ? getGeoFromIp(ip) : { city: null, country: null };

        await prisma.securityLog.create({
            data: {
                userId: userId || null,
                adminId: adminId || null,
                action,
                ip: ip || null,
                userAgent: userAgent || null,
                city: geo.city,
                country: geo.country,
            },
        })

        if (action.includes('FAILED') || action.includes('LOCKOUT') || action.includes('ADMIN')) {
            await notifyHighRiskActivity(action, userId, ip, geo);
        }
    } catch (error) {
        console.error('[SecurityLog] Failed to log security event:', error)
    }
}

/**
 * Wrapper for admin actions to ensure they are always logged
 */
export async function logAdminAction(
    adminId: string,
    action: string,
    targetId?: string,
    request?: NextRequest
) {
    const ip = request?.headers.get('x-forwarded-for')?.split(',')[0] || request?.headers.get('x-real-ip') || 'unknown'
    const userAgent = request?.headers.get('user-agent') || 'unknown'

    await logSecurityEvent({
        adminId,
        userId: targetId,
        action: `ADMIN_ACTION: ${action}`,
        ip,
        userAgent
    })
}

/**
 * Send alerts to Discord/Slack webhooks (Placeholder)
 */
async function notifyHighRiskActivity(action: string, userId?: string, ip?: string, geo?: any) {
    // To be implemented with environment webhooks
    if (process.env.SECURITY_WEBHOOK_URL) {
        try {
            await fetch(process.env.SECURITY_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: `🚨 **High Risk Activity Detected**\n**Action:** ${action}\n**User:** ${userId || 'Unknown'}\n**IP:** ${ip || 'N/A'}\n**Location:** ${geo?.city || 'Unknown'}, ${geo?.country || 'Unknown'}`
                })
            });
        } catch (e) {
            console.warn('[SecurityAlert] Failed to send webhook alert');
        }
    }
}

/**
 * Get recent security events for a user
 */
export async function getUserSecurityLogs(
    userId: string,
    limit: number = 50
) {
    return prisma.securityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
    })
}

/**
 * Get all security events (admin only)
 */
export async function getAllSecurityLogs(
    limit: number = 100,
    action?: string
) {
    return prisma.securityLog.findMany({
        where: action ? { action } : undefined,
        orderBy: { createdAt: 'desc' },
        take: limit,
    })
}

// Common security event types for reference
export const SecurityEventTypes = {
    // Authentication
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGIN_FAILED: 'LOGIN_FAILED',
    LOGOUT: 'LOGOUT',
    LOGOUT_ALL_DEVICES: 'LOGOUT_ALL_DEVICES',

    // Password
    PASSWORD_RESET_REQUESTED: 'PASSWORD_RESET_REQUESTED',
    PASSWORD_RESET_REQUESTED_INVALID_EMAIL: 'PASSWORD_RESET_REQUESTED_INVALID_EMAIL',
    PASSWORD_RESET_SUCCESS: 'PASSWORD_RESET_SUCCESS',
    PASSWORD_RESET_FAILED_INVALID_TOKEN: 'PASSWORD_RESET_FAILED_INVALID_TOKEN',
    PASSWORD_CHANGED: 'PASSWORD_CHANGED',

    // Email
    EMAIL_CHANGE_REQUESTED: 'EMAIL_CHANGE_REQUESTED',
    EMAIL_CHANGE_SUCCESS: 'EMAIL_CHANGE_SUCCESS',
    EMAIL_CHANGE_FAILED: 'EMAIL_CHANGE_FAILED',

    // 2FA
    TWO_FACTOR_ENABLED: 'TWO_FACTOR_ENABLED',
    TWO_FACTOR_DISABLED: 'TWO_FACTOR_DISABLED',
    TWO_FACTOR_CODE_SENT: 'TWO_FACTOR_CODE_SENT',
    TWO_FACTOR_VERIFY_SUCCESS: 'TWO_FACTOR_VERIFY_SUCCESS',
    TWO_FACTOR_VERIFY_FAILED: 'TWO_FACTOR_VERIFY_FAILED',

    // Token
    TOKEN_REFRESH: 'TOKEN_REFRESH',
    TOKEN_INVALIDATED: 'TOKEN_INVALIDATED',
} as const
