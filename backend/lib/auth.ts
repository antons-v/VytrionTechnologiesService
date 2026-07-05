import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { prisma } from './prisma'

/**
 * Gets JWT_SECRET from environment variables and validates it exists.
 * Throws error only when called (not at module initialization).
 */
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set in environment variables. Please set JWT_SECRET before starting the application.')
  }
  return secret
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

/**
 * Hashes a refresh token for secure database storage.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function generateToken(userId: string, tokenVersion: number = 0, sessionId?: string): string {
  const JWT_SECRET = getJwtSecret()
  return jwt.sign({ userId, tokenVersion, sessionId }, JWT_SECRET, { expiresIn: '15m' }) // Shorter access token
}

export function generateRefreshToken(userId: string, tokenVersion: number = 0, sessionId?: string): string {
  const JWT_SECRET = getJwtSecret()
  // Include a random jti for unique identification of this specific refresh token
  const jti = crypto.randomUUID()
  return jwt.sign({ userId, tokenVersion, sessionId, jti, type: 'refresh' }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): { userId: string; tokenVersion: number; sessionId?: string; jti?: string } | null {
  try {
    const JWT_SECRET = getJwtSecret()
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; tokenVersion: number; sessionId?: string; jti?: string }
    return decoded
  } catch (error) {
    return null
  }
}

export function verifyRefreshToken(token: string): { userId: string; tokenVersion: number; sessionId?: string; jti?: string } | null {
  try {
    const JWT_SECRET = getJwtSecret()
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; tokenVersion: number; sessionId?: string; jti?: string; type?: string }
    if (decoded.type === 'refresh') {
      return { userId: decoded.userId, tokenVersion: decoded.tokenVersion, sessionId: decoded.sessionId, jti: decoded.jti }
    }
    return null
  } catch (error) {
    return null
  }
}


export function generateResetToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export async function getCurrentUser(token: string | null) {
  if (!token) return null

  const decoded = verifyToken(token)
  if (!decoded) return null

  const dbUser = await prisma.user.findUnique({
    where: { id: decoded.userId },
  })

  if (!dbUser) return null

  // Security check: Verify token version matches database
  if (dbUser.tokenVersion > decoded.tokenVersion) {
    console.log(`[Auth] Rejected stale token for user ${dbUser.email}`)
    return null
  }

  // Session check: If sessionId exists in token, verify it's not revoked
  if (decoded.sessionId) {
    const session = await prisma.userSession.findUnique({
      where: { id: decoded.sessionId }
    })

    if (!session || session.revoked) {
      console.log(`[Auth] Rejected revoked session ${decoded.sessionId} for user ${dbUser.email}`)
      return null
    }

    // Proactively update lastSeen (could be throttled for performance)
    await prisma.userSession.update({
      where: { id: session.id },
      data: { lastSeen: new Date() }
    })
  }

  // Return user data (without password and sensitive fields)
  const user = {
    id: dbUser.id,
    firstName: dbUser.firstName,
    lastName: dbUser.lastName,
    email: dbUser.email,
    phone: dbUser.phone,
    profilePicture: (dbUser as any).profilePicture || null,
    isAdmin: dbUser.isAdmin,
    marketingOptIn: dbUser.marketingOptIn,
    walletBalance: dbUser.walletBalance,
    createdAt: dbUser.createdAt,
    tokenVersion: dbUser.tokenVersion,
  }

  return user
}

