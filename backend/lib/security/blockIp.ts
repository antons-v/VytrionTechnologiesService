import { prisma } from '@/lib/prisma'

/**
 * Check if an IP is in the blacklist
 * Highly recommended to use a cache (Redis) for this in production
 */
export async function isIpBlocked(ip: string): Promise<boolean> {
    try {
        const blocked = await prisma.blockedIp.findUnique({
            where: { ip }
        })
        return !!blocked
    } catch (error) {
        // Fail-safe: allow if DB check fails
        return false
    }
}
