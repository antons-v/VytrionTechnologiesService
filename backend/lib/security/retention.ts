import { prisma } from '@/lib/prisma'

/**
 * Compliance-driven log retention policy helper
 * 
 * Retention Rules:
 * - LoginAttempt: 90 days (Audit trail for access control)
 * - SecurityLog: 180 days (Investigation window for incidents)
 * - IpActivity: 30 days (Ephemeral threat tracking)
 * - SecurityMetric: 365 days (Long-term security posture reporting)
 */
export async function runRetentionCleanup() {
    console.log('[SecurityRetention] Starting cleanup task...')
    const now = new Date()

    try {
        const rules = [
            { model: 'loginAttempt', days: 90 },
            { model: 'securityLog', days: 180 },
            { model: 'ipActivity', days: 30 },
            { model: 'securityMetric', days: 365 }
        ]

        const report: Record<string, number> = {}

        for (const rule of rules) {
            const expiryDate = new Date(now.getTime() - rule.days * 24 * 60 * 60 * 1000)

            // Dyna-calling prisma models
            const result = await (prisma as any)[rule.model].deleteMany({
                where: {
                    createdAt: { lt: expiryDate }
                }
            })

            report[rule.model] = result.count
            console.log(`[SecurityRetention] Cleaned up ${result.count} stale records from ${rule.model}`)
        }

        return {
            success: true,
            report,
            timestamp: now.toISOString()
        }
    } catch (error) {
        console.error('[SecurityRetention] Cleanup error:', error)
        return { success: false, error }
    }
}
