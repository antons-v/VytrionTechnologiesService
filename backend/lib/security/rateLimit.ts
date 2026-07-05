import { NextRequest } from 'next/server'

/**
 * Advanced rate limiting for sensitive auth endpoints
 * Uses stricter limits than general API endpoints
 */

interface RateLimitEntry {
    count: number
    resetTime: number
    blocked: boolean
    blockUntil?: number
}

interface RateLimitStore {
    [key: string]: RateLimitEntry
}

// Separate stores for different endpoint types
const loginStore: RateLimitStore = {}
const passwordResetStore: RateLimitStore = {}
const emailChangeStore: RateLimitStore = {}
const otpVerifyStore: RateLimitStore = {}

/**
 * Get client identifier from request (IP + partial user agent)
 */
function getClientIdentifier(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    const ip = forwarded?.split(',')[0] || realIp || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    return `${ip}:${userAgent.slice(0, 30)}`
}

/**
 * Clean up expired entries from store
 */
function cleanupStore(store: RateLimitStore) {
    const now = Date.now()
    const keys = Object.keys(store)

    // Only clean if store has > 1000 entries
    if (keys.length > 1000) {
        keys.forEach(key => {
            const entry = store[key]
            // Remove if reset time has passed and not blocked
            if (entry.resetTime < now && (!entry.blocked || (entry.blockUntil && entry.blockUntil < now))) {
                delete store[key]
            }
        })
    }
}

/**
 * Check rate limit for a given store and options
 */
function checkRateLimit(
    identifier: string,
    store: RateLimitStore,
    options: {
        windowMs: number
        maxRequests: number
        blockDurationMs?: number // How long to block after exceeding limit
    }
): {
    allowed: boolean
    remaining: number
    resetTime: number
    retryAfter?: number
} {
    const now = Date.now()
    const { windowMs, maxRequests, blockDurationMs = 15 * 60 * 1000 } = options // Default 15 min block

    cleanupStore(store)

    let entry = store[identifier]

    // Check if currently blocked
    if (entry?.blocked && entry.blockUntil && entry.blockUntil > now) {
        const retryAfter = Math.ceil((entry.blockUntil - now) / 1000)
        return {
            allowed: false,
            remaining: 0,
            resetTime: entry.blockUntil,
            retryAfter,
        }
    }

    // Block has expired → start completely fresh. Without this, a stale blocked
    // entry whose window (resetTime) hasn't elapsed would fall through, get its
    // count incremented past the limit again, and re-block on every retry —
    // keeping the client locked out far longer than blockDurationMs.
    if (entry?.blocked) {
        delete store[identifier]
        entry = undefined as unknown as RateLimitEntry
    }

    // Create new window or reset if expired
    if (!entry || entry.resetTime < now) {
        entry = {
            count: 1,
            resetTime: now + windowMs,
            blocked: false,
        }
        store[identifier] = entry

        return {
            allowed: true,
            remaining: maxRequests - 1,
            resetTime: entry.resetTime,
        }
    }

    // Increment count
    entry.count++

    // Check if exceeded
    if (entry.count > maxRequests) {
        // Block the identifier
        entry.blocked = true
        entry.blockUntil = now + blockDurationMs

        const retryAfter = Math.ceil(blockDurationMs / 1000)

        return {
            allowed: false,
            remaining: 0,
            resetTime: entry.blockUntil,
            retryAfter,
        }
    }

    return {
        allowed: true,
        remaining: maxRequests - entry.count,
        resetTime: entry.resetTime,
    }
}

// Per-IP login limit options. Generous on purpose: the real brute-force
// protection is the per-ACCOUNT lockout (5 wrong passwords → 30-min lock). This
// per-IP cap only exists to blunt abusive bursts, and keeping it loose avoids
// locking out legitimate users who share an IP/identifier behind a proxy.
function loginRateLimitOptions() {
    const isDevelopment = process.env.NODE_ENV === 'development'
    return {
        windowMs: isDevelopment ? 60 * 1000 : 15 * 60 * 1000,
        maxRequests: isDevelopment ? 200 : 50,
        blockDurationMs: isDevelopment ? 30 * 1000 : 15 * 60 * 1000,
    }
}

/**
 * Gate a login request: returns blocked only if this client has already racked
 * up too many FAILED attempts. This is READ-ONLY — it never increments the
 * counter — so a genuine login (even the first in hours) is never penalised.
 * Only registerFailedLogin() advances the counter.
 */
export function peekLoginRateLimit(request: NextRequest): {
    allowed: boolean
    retryAfter?: number
} {
    const identifier = getClientIdentifier(request)
    const entry = loginStore[identifier]
    const now = Date.now()

    if (entry?.blocked && entry.blockUntil && entry.blockUntil > now) {
        return { allowed: false, retryAfter: Math.ceil((entry.blockUntil - now) / 1000) }
    }
    return { allowed: true }
}

/**
 * Record a FAILED login attempt and block the client if too many pile up.
 * Call this only after a password check fails — successful logins must not
 * count toward the limit. resetLoginRateLimit() clears it on success.
 */
export function registerFailedLogin(request: NextRequest) {
    const identifier = getClientIdentifier(request)
    return checkRateLimit(identifier, loginStore, loginRateLimitOptions())
}

/**
 * Clear the login rate-limit counter for this client. Call after a SUCCESSFUL
 * login so genuine sign-ins don't accumulate toward the limit; only failed
 * attempts (brute force) keep counting.
 */
export function resetLoginRateLimit(request: NextRequest) {
    const identifier = getClientIdentifier(request)
    delete loginStore[identifier]
}

/**
 * Rate limit password reset requests
 * Limit: 3 requests per hour, block for 1 hour if exceeded
 */
export function rateLimitPasswordReset(request: NextRequest) {
    const identifier = getClientIdentifier(request)

    return checkRateLimit(identifier, passwordResetStore, {
        windowMs: 60 * 60 * 1000, // 1 hour
        maxRequests: 3,
        blockDurationMs: 60 * 60 * 1000, // Block for 1 hour
    })
}

/**
 * Rate limit email change requests
 * Limit: 3 requests per day, block for 24 hours if exceeded
 */
export function rateLimitEmailChange(request: NextRequest) {
    const identifier = getClientIdentifier(request)

    return checkRateLimit(identifier, emailChangeStore, {
        windowMs: 24 * 60 * 60 * 1000, // 24 hours
        maxRequests: 3,
        blockDurationMs: 24 * 60 * 60 * 1000, // Block for 24 hours
    })
}

/**
 * Rate limit OTP verification attempts
 * Limit: 5 attempts per 10 minutes, block for 30 minutes if exceeded
 */
export function rateLimitOTPVerify(request: NextRequest) {
    const identifier = getClientIdentifier(request)

    return checkRateLimit(identifier, otpVerifyStore, {
        windowMs: 10 * 60 * 1000, // 10 minutes
        maxRequests: 5,
        blockDurationMs: 30 * 60 * 1000, // Block for 30 minutes
    })
}

/**
 * Reset rate limit for a specific identifier (use with caution)
 */
export function resetRateLimit(identifier: string, type: 'login' | 'password-reset' | 'email-change' | 'otp-verify') {
    const stores = {
        'login': loginStore,
        'password-reset': passwordResetStore,
        'email-change': emailChangeStore,
        'otp-verify': otpVerifyStore,
    }

    const store = stores[type]
    if (store && store[identifier]) {
        delete store[identifier]
        console.log(`[RateLimit] Reset ${type} rate limit for ${identifier}`)
    }
}
