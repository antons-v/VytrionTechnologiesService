
import { prisma } from '@/lib/prisma';

/**
 * Calculate security score for a user (0-100)
 */
export async function calculateSecurityScore(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            twoFactorEnabled: true,
            passwordChangedAt: true,
            sessions: { where: { revoked: false } },
            failedLoginCount: true,
        }
    });

    if (!user) return 0;

    let score = 30; // Base score for having an account

    // 2FA Bonus
    if (user.twoFactorEnabled) score += 40;

    // Password Recency (Up to 20 points)
    if (user.passwordChangedAt) {
        const monthsOld = (Date.now() - user.passwordChangedAt.getTime()) / (1000 * 60 * 60 * 24 * 30);
        if (monthsOld < 3) score += 20;
        else if (monthsOld < 6) score += 10;
    } else {
        score += 5; // Default some points if not recently forced
    }

    // Active Sessions Penalty (too many can be risky)
    if (user.sessions.length > 5) score -= 10;

    // Recent Failures Penalty
    if (user.failedLoginCount > 0) score -= (user.failedLoginCount * 2);

    return Math.min(100, Math.max(0, score));
}

/**
 * Trigger score update for a user
 */
export async function updateUserDetailsWithScore(userId: string) {
    const score = await calculateSecurityScore(userId);
    await prisma.user.update({
        where: { id: userId },
        data: { securityScore: score }
    });
    return score;
}
