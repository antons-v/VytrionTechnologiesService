import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { rateLimit, getClientIdentifier } from './lib/rateLimit'

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  // Vercel preview/production deployments
  'https://vytriontechnologies-j56x.vercel.app',
  'https://vytriontechnologies.vercel.app',
  'https://frontend-next-js-gamma.vercel.app',
  // Production domains
  'https://vytriontechnologies.com',
  'https://www.vytriontechnologies.com',
]

if (process.env.FRONTEND_URL) {
  ALLOWED_ORIGINS.push(process.env.FRONTEND_URL)
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const origin = request.headers.get('origin') || ''
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    'unknown'

  // ✅ 1. IP Blacklist Check (Simplified for Middleware / Edge compatibility)
  // For production with Edge, consider using Vercel Edge Config or a global cache.
  // Here we provide the pattern for blocking.
  /*
  const isBlocked = await checkIsIpBlocked(ip) 
  if (isBlocked) {
     return new NextResponse(JSON.stringify({ error: 'Access denied from this IP' }), { 
       status: 403,
       headers: { 'Content-Type': 'application/json' }
     })
  }
  */

  // ✅ Handle CORS preflight
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 })
    setSecurityHeaders(response, origin)
    return response
  }

  // Skip rate limit for health and webhook endpoints
  if (pathname === '/api/health' || pathname === '/api/webhooks/stripe') {
    const response = NextResponse.next()
    setSecurityHeaders(response, origin)
    return response
  }

  // Rate limit. NOTE: this is a blunt per-IP+UA cap across ALL endpoints of a
  // group. The OLD auth cap of 10/min was far too low — a single page load fires
  // several /api/auth/* calls (/auth/me, /auth/refresh) so a user could hit the
  // limit before even submitting the login form, getting a 429 on their first
  // attempt (made worse by dynamic/shared home IPs). Real brute-force protection
  // lives elsewhere (per-failed-attempt gate in the login route + per-account DB
  // lockout), so keep this generous to avoid locking out legitimate users.
  const isAuthEndpoint = pathname.startsWith('/api/auth')
  const rateLimitOptions = isAuthEndpoint
    ? { windowMs: 60000, maxRequests: 100 }
    : { windowMs: 60000, maxRequests: 100 }

  const clientId = getClientIdentifier(request)
  const rateLimitResult = rateLimit(clientId, rateLimitOptions)

  if (!rateLimitResult.allowed) {
    const response = NextResponse.json(
      {
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
      },
      { status: 429 }
    )
    setSecurityHeaders(response, origin)
    response.headers.set('X-RateLimit-Limit', rateLimitOptions.maxRequests.toString())
    response.headers.set('X-RateLimit-Remaining', '0')
    response.headers.set('X-RateLimit-Reset', new Date(rateLimitResult.resetTime).toISOString())
    return response
  }

  // ✅ 1. CSRF Protection
  // Excluded: webhooks (external callers), auth entry points (no session yet)
  const csrfExcluded = [
    '/api/webhooks',
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/auth/verify-email',
    '/api/auth/resend-verification',
    '/api/auth/verify-2fa',
    '/api/auth/refresh',
  ]
  const needsCsrf = !csrfExcluded.some(p => pathname.startsWith(p))

  if (needsCsrf) {
    const { verifyCsrfToken } = await import('./lib/security/csrf')
    if (!verifyCsrfToken(request)) {
      return NextResponse.json({ error: 'CSRF token mismatch or missing' }, { status: 403 })
    }
  }

  const response = NextResponse.next()
  setSecurityHeaders(response, origin)

  // Set CSRF token on GET requests if not present
  if (request.method === 'GET' && !request.cookies.get('csrf-token')) {
    const { setCsrfToken } = await import('./lib/security/csrf')
    setCsrfToken(response)
  }

  response.headers.set('X-RateLimit-Limit', rateLimitOptions.maxRequests.toString())
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
  response.headers.set('X-RateLimit-Reset', new Date(rateLimitResult.resetTime).toISOString())

  return response
}

function setSecurityHeaders(response: NextResponse, origin: string) {
  const isDevelopment = process.env.NODE_ENV === 'development'

  // ✅ CORS - Security first
  if (isDevelopment) {
    response.headers.set('Access-Control-Allow-Origin', origin || '*')
  } else {
    const normalizedOrigin = origin.replace(/\/$/, '')
    const isAllowedOrigin = ALLOWED_ORIGINS.some(allowed => {
      const normalizedAllowed = allowed.replace(/\/$/, '')
      return normalizedOrigin === normalizedAllowed
    })

    if (isAllowedOrigin) {
      response.headers.set('Access-Control-Allow-Origin', origin)
    } else if (origin) {
      console.warn(`[CORS] Blocked request from non-whitelisted origin: ${origin}`)
      // We don't set the header, effectively blocking it in the browser
    }
  }

  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  )

  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-CSRF-Token'
  )

  const corsOrigin = response.headers.get('Access-Control-Allow-Origin')
  if (corsOrigin && corsOrigin !== '*') {
    response.headers.set('Access-Control-Allow-Credentials', 'true')
  }

  response.headers.set('Access-Control-Max-Age', '86400')

  // ✅ SECURITY HEADERS
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-XSS-Protection', '1; mode=block')

  if (!isDevelopment) {
    // HSTS - 1 year
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }

  // CONTENT SECURITY POLICY (CSP)
  // Very restrictive policy for an API to prevent injection and data exfiltration
  const cspHeader = [
    "default-src 'none'",
    "script-src 'none'", // No scripts should run in an API environment
    "connect-src 'self'", // Only allow connections back to our own API
    "img-src 'self' data:", // Allow images from self and data URIs
    "font-src 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'", // Prevent framing of your API endpoints
    "form-action 'none'", // Prevent form submissions from API responses
    "base-uri 'none'",
  ].join('; ')
  response.headers.set('Content-Security-Policy', cspHeader)

  response.headers.delete('X-Powered-By')
  return response
}

export const config = {
  matcher: '/api/:path*',
}
