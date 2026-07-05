import { prisma } from '@/lib/prisma'

export type MetricType = 'failed_logins' | 'locked_accounts' | 'security_alerts' | 'new_devices' | 'flagged_users'

/**
 * Record a security metric event
 */
export async function trackSecurityMetric(type: MetricType, value: number = 1) {
    try {
        // Use hourly window for aggregation
        const now = new Date()
        const window = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} ${now.getHours()}:00`

        // We check if a metric for this window and type already exists
        const existing = await prisma.securityMetric.findFirst({
            where: {
                type,
                window,
            }
        })

        if (existing) {
            await prisma.securityMetric.update({
                where: { id: existing.id },
                data: { value: { increment: value } }
            })
        } else {
            await prisma.securityMetric.create({
                data: {
                    type,
                    value,
                    window,
                }
            })
        }
    } catch (error) {
        console.error('[SecurityMetrics] Error tracking metric:', error)
    }
}

/**
 * Task to aggregate metrics for the current hour
 * (Can be called by a cron job)
 */
export async function aggregateHourlyMetrics() {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

    // Failed logins
    const failedLogins = await prisma.loginAttempt.count({
        where: {
            success: false,
            createdAt: { gte: oneHourAgo }
        }
    })
    await trackSecurityMetric('failed_logins', failedLogins)

    // Security alerts logged
    const alerts = await prisma.securityLog.count({
        where: {
            action: { startsWith: 'SECURITY_ALERT' },
            createdAt: { gte: oneHourAgo }
        }
    })
    await trackSecurityMetric('security_alerts', alerts)

    // New device logins (new sessions)
    const newDevices = await prisma.userSession.count({
        where: {
            createdAt: { gte: oneHourAgo }
        }
    })
    await trackSecurityMetric('new_devices', newDevices)
}
