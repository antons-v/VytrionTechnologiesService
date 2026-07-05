import { NextRequest, NextResponse } from 'next/server'


/**
 * CSRF Protection - Double Submit Cookie Pattern
 * 
 * Flow:
 * 1. Server generates a random CSRF token and sets it as an HttpOnly cookie.
 * 2. Client reads the token and sends it back in a custom header (e.g., X-CSRF-Token).
 * 3. Server compares the cookie value with the header value.
 */

const CSRF_COOKIE_NAME = 'csrf-token'
const CSRF_HEADER_NAME = 'X-CSRF-Token'

/**
 * Generate a new CSRF token and set it in the response cookie
 */
export function setCsrfToken(response: NextResponse): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    const token = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')

    response.cookies.set(CSRF_COOKIE_NAME, token, {
        httpOnly: false, // Must be accessible by JS for Double Submit pattern
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
    })

    return token
}

/**
 * Verify CSRF token from request
 */
export function verifyCsrfToken(request: NextRequest): boolean {
    // Safe methods don't need CSRF protection
    const safeMethods = ['GET', 'HEAD', 'OPTIONS']
    if (safeMethods.includes(request.method)) {
        return true
    }

    const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value
    const headerToken = request.headers.get(CSRF_HEADER_NAME)

    if (!cookieToken || !headerToken) {
        return false
    }

    return cookieToken === headerToken
}

/**
 * Middleware-like function to validate CSRF
 */
export async function validateCsrf(request: NextRequest) {
    if (!verifyCsrfToken(request)) {
        return NextResponse.json(
            { error: 'Invalid or missing CSRF token' },
            { status: 403 }
        )
    }
    return null
}
