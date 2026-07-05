import axios, { AxiosError, AxiosInstance } from 'axios'

// ========================
// BROWSER-SIDE CACHE
// ========================
const apiCache = new Map<string, { data: any; expiry: number }>()

function getCached<T>(key: string): T | null {
  const entry = apiCache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiry) { apiCache.delete(key); return null }
  return entry.data as T
}

function setCache(key: string, data: any, ttlMs = 30_000) {
  apiCache.set(key, { data, expiry: Date.now() + ttlMs })
}

// Drop a cached entry so the next read re-fetches. Call after mutations that
// change a cached collection (e.g. creating/deleting a poster) so admin lists
// reflect the change immediately instead of waiting for the TTL to expire.
function invalidateCache(key: string) {
  apiCache.delete(key)
}

/**
 * IMPORTANT:
 * Frontend ENV (Vercel):
 * NEXT_PUBLIC_API_URL = https://api.vytriontechnologies.com
 *
 * Note: Make sure there's NO trailing slash in the URL
 * (Routes are called as /products, /auth/login, etc. — backend base doesn't need /api)
 */
const getApiBaseUrl = () => {
  // Always use a relative /api path in the browser.
  // The Next.js rewrite in next.config.ts (which reads NEXT_PUBLIC_API_URL) proxies
  // /api/* to the real backend server-side, so CORS and cookie issues are avoided.
  // NEXT_PUBLIC_API_URL must NOT be used here — it belongs only in next.config.ts.
  if (typeof window !== 'undefined') return '/api'

  // Server-side (e.g. SSR or server actions): call the backend directly.
  const rawEnvUrl = process.env.NEXT_PUBLIC_API_URL
  const normalized = rawEnvUrl ? rawEnvUrl.trim().replace(/^['"]|['"]$/g, '').replace(/\/$/, '') : ''
  return normalized || 'https://api.vytriontechnologies.com/api'
}

const API_BASE_URL = getApiBaseUrl()

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Required for HttpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
})

// Secondary fallback used only when primary returns 404 (e.g. route not yet deployed).
const FALLBACK_API_BASE_URL = 'https://vytriontechnologies.vercel.app/api'

async function getWith404Fallback<T>(path: string, params?: any): Promise<T> {
  try {
    const response = await api.get(path, { params })
    return response.data as T
  } catch (error: any) {
    const status = error?.response?.status
    const alreadyUsingFallback = API_BASE_URL === FALLBACK_API_BASE_URL

    // Only retry with the fallback URL if we're not already using it
    if (status !== 404 || alreadyUsingFallback) {
      // Attach the URL that failed so it shows up in the error message
      if (status === 404) {
        error.message = `Backend returned 404 for ${API_BASE_URL}${path} — set NEXT_PUBLIC_API_URL to your backend URL in Vercel environment variables`
      }
      throw error
    }

    try {
      const fallbackResponse = await axios.get(`${FALLBACK_API_BASE_URL}${path}`, {
        params,
        withCredentials: true,
      })
      return fallbackResponse.data as T
    } catch (fallbackError: any) {
      if (fallbackError?.response?.status === 404) {
        fallbackError.message = `Backend returned 404 for ${FALLBACK_API_BASE_URL}${path} — ensure the backend is deployed and NEXT_PUBLIC_API_URL is set correctly in Vercel`
      }
      throw fallbackError
    }
  }
}

// Helper to get cookie by name
const getCookie = (name: string): string | undefined => {
  if (typeof document === 'undefined') return undefined
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift()
  return undefined
}

// Headers for streaming fetch calls (includes CSRF token)
function streamHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const csrf = getCookie('csrf-token')
  if (csrf) headers['X-CSRF-Token'] = csrf
  return headers
}

// =======================
// REQUEST INTERCEPTOR
// =======================
api.interceptors.request.use(
  (config) => {
    // ✅ Add CSRF Protection
    const csrfToken = getCookie('csrf-token')
    if (csrfToken && config.method && !['get', 'head', 'options'].includes(config.method)) {
      config.headers['X-CSRF-Token'] = csrfToken
    }
    return config
  },
  (error) => Promise.reject(error)
)

// =======================
// RESPONSE INTERCEPTOR
// =======================
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (typeof window === 'undefined') return Promise.reject(error)

    const originalRequest: any = error.config

    if (originalRequest?.url?.includes('/auth/me')) {
      return Promise.reject(error)
    }

    // Handle session expiry / token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // Refresh token endpoint now relies on HttpOnly cookies
        await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })

        // Retry original request
        return api(originalRequest)
      } catch (refreshError) {
        // If refresh fails, clear UI state and redirect
        localStorage.removeItem('user')
        window.location.href = '/login?expired=true'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

// =======================
// AUTH API
// =======================
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data).then(r => r.data),
  login: (data: any) => api.post('/auth/login', data).then(r => r.data),
  logout: () => api.post('/auth/logout').then(r => r.data),
  getProfile: () => api.get('/auth/me').then(r => r.data),
  updateProfile: (data: any) => api.put('/auth/profile', data).then(r => r.data),
  forgotPassword: (data: any) => api.post('/auth/forgot-password', data).then(r => r.data),
  resetPassword: (data: any) => api.post('/auth/reset-password', data).then(r => r.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data).then(r => r.data),
  verifyEmail: (data: { token: string }) => api.post('/auth/verify-email', data).then(r => r.data),
  resendVerification: (data: { email: string }) => api.post('/auth/resend-verification', data).then(r => r.data),
  verify2FA: (data: { userId: string; otpCode: string }) => api.post('/auth/verify-2fa', data).then(r => r.data),
}

// =======================
// ADMIN API
// =======================
export const adminAPI = {
  getStats: (params?: any) =>
    api.get('/admin/stats', { params }).then(r => r.data),
  getAnalytics: (days: number = 30) =>
    api.get('/admin/analytics', { params: { days } }).then(r => r.data),
  getSecurityDashboard: () =>
    api.get('/admin/security/dashboard').then(r => r.data),
  getUsers: (params?: any) =>
    api.get('/admin/security/events', { params }).then(r => r.data),
  // Direct password reset for a user — no email token needed
  setUserPassword: (userId: string, newPassword: string) =>
    api.post('/admin/security/set-password', { userId, newPassword }).then(r => r.data),
  lockUser: (userId: string) =>
    api.post('/admin/security/lock-user', { userId }).then(r => r.data),
  unlockUser: (userId: string) =>
    api.post('/admin/security/unlock-user', { userId }).then(r => r.data),
  forcePasswordReset: (userId: string) =>
    api.post('/admin/security/force-password-reset', { userId }).then(r => r.data),
  // Auto-translate EN content fields to Spanish for the *Es columns.
  // Pass an object of { field: value } (values may be string or string[]).
  // Returns { translations: { field: translatedValue } }.
  translate: (fields: Record<string, string | string[] | null | undefined>) =>
    api.post('/admin/translate', { fields }).then(r => r.data as { translations: Record<string, string | string[]> }),
}

// =======================
// PRODUCTS API
// =======================
export const productsAPI = {
  getAll: async (params?: any) => {
    const cacheKey = `products_${JSON.stringify(params || {})}`
    const cached = getCached<any>(cacheKey)
    if (cached) return cached
    const data = await api.get('/products', { params }).then(r => r.data)
    setCache(cacheKey, data, 30_000) // cache 30 seconds
    return data
  },
  getById: (id: string) =>
    api.get(`/products/${id}`).then(r => r.data),
  // "Frequently bought together" / "You may also like" for a product.
  recommendations: (id: string) =>
    api.get(`/products/${id}/recommendations`).then(r => r.data),
  create: (data: any) =>
    api.post('/products', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/products/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/products/${id}`).then(r => r.data),
}

// =======================
// AI EMAIL API
// =======================
// Streams SSE from the backend. Caller iterates events with a ReadableStream reader.
// Current site language (ES/EN toggle), read outside React for the streaming
// AI calls. The AI apps always reply in this language. Defaults to English.
function siteLang(): 'es' | 'en' {
  if (typeof window === 'undefined') return 'en'
  return localStorage.getItem('site_lang') === 'es' ? 'es' : 'en'
}

export const emailAI = {
  stream: (data: {
    task: 'generate' | 'reply' | 'improve' | 'tone'
    [key: string]: unknown
  }) =>
    fetch(`${API_BASE_URL}/apps/ai-email`, {
      method: 'POST',
      credentials: 'include',
      headers: streamHeaders(),
      body: JSON.stringify({ lang: siteLang(), ...data }),
    }),
}

// =======================
// AI APPS API
// =======================
export const appsAPI = {
  getAll: (params?: { featured?: boolean }) =>
    getWith404Fallback<{ apps: any[] }>('/apps', params),
  getUsage: (appId: string) => api.get(`/apps/${appId}/usage`).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/apps/${id}`, data).then(r => r.data),
}

// =======================
// IMPACT API
// =======================
export interface ImpactData {
  currency: string;
  donationRate: number;
  monthDonation: number;
  monthGoal: number;
  totalDonated: number;
}
export const impactAPI = {
  get: () => api.get<ImpactData>('/impact').then(r => r.data),
}

// =======================
// SHIPPING API
// =======================
export const shippingAPI = {
  calculate: (country: string, subtotal: number) =>
    api.get('/shipping', { params: { country, subtotal: subtotal.toFixed(2) } }).then(r => r.data),
  // Per-product Normal/Fast prices for a region
  options: (country: string, productIds: string[]) =>
    api.get('/shipping/options', { params: { country, productIds: productIds.join(',') } }).then(r => r.data),
  // Best-effort real delivery-time estimate (days) from the supplier (e.g. CJ).
  // `lines` are "productId:variantId" entries (variantId optional). Returns
  // { items: { [`productId:variantId`]: { standardDays?, expressDays? } } }.
  estimate: (country: string, lines: string[], zip?: string) =>
    api.get('/shipping/estimate', {
      params: { country, lines: lines.join(','), ...(zip ? { zip } : {}) },
    }).then(r => r.data),
  // List of shipping zones — used by the admin product form to render a
  // Normal/Fast price row per zone.
  zones: () => api.get('/shipping/zones').then(r => r.data),
}

// =======================
// AI WRITING API
// =======================
export const writingAI = {
  stream: (data: object) =>
    fetch(`${API_BASE_URL}/apps/ai-writing`, {
      method: 'POST',
      credentials: 'include',
      headers: streamHeaders(),
      body: JSON.stringify({ lang: siteLang(), ...data }),
    }),
}

// =======================
// AI CODE API
// =======================
export const codeAI = {
  stream: (data: object) =>
    fetch(`${API_BASE_URL}/apps/ai-code`, {
      method: 'POST',
      credentials: 'include',
      headers: streamHeaders(),
      body: JSON.stringify({ lang: siteLang(), ...data }),
    }),
}

// =======================
// AI CHAT API
// =======================
export const chatAI = {
  stream: (data: object) =>
    fetch(`${API_BASE_URL}/apps/ai-chat`, {
      method: 'POST',
      credentials: 'include',
      headers: streamHeaders(),
      body: JSON.stringify({ lang: siteLang(), ...data }),
    }),
}

// =======================
// SUPPORT CHATBOT API (help widget)
// =======================
// Streams an AI support reply (SSE). `credentials: 'include'` so the backend can
// identify the logged-in user and answer about their own orders.
export const supportAI = {
  stream: (data: object) =>
    fetch(`${API_BASE_URL}/support-chat`, {
      method: 'POST',
      credentials: 'include',
      headers: streamHeaders(),
      body: JSON.stringify({ lang: siteLang(), ...data }),
    }),
}

// =======================
// AI IMAGE API
// =======================
export const imageAI = {
  generate: (data: object) => api.post('/apps/ai-image', data).then(r => r.data),
}

export const plansAPI = {
  getAll: (params?: { appId?: string }) =>
    getWith404Fallback<{ plans: any[] }>('/plans', params),
}

export const subscriptionsAPI = {
  getAll: () => api.get('/subscriptions').then(r => r.data),
  create: (planId: string) =>
    api.post('/subscriptions', { planId }).then(r => r.data),
  cancel: (id: string) =>
    api.delete(`/subscriptions/${id}`).then(r => r.data),
}

// =======================
// REVIEWS API
// =======================
export const reviewsAPI = {
  getForProduct: (productId: string, params?: { cursor?: string; limit?: number }) => {
    const qs = new URLSearchParams()
    if (params?.cursor) qs.set('cursor', params.cursor)
    if (params?.limit) qs.set('limit', String(params.limit))
    const query = qs.toString() ? `?${qs}` : ''
    return api.get(`/products/${productId}/reviews${query}`).then(r => r.data)
  },
  create: (productId: string, data: { rating: number; title?: string; body?: string; images?: string[] }) =>
    api.post(`/products/${productId}/reviews`, data).then(r => r.data),
  delete: (productId: string, reviewId: string) =>
    api.delete(`/products/${productId}/reviews/${reviewId}`).then(r => r.data),
}

// =======================
// VARIANTS API
// =======================
export const variantsAPI = {
  getAll: (productId: string) =>
    api.get(`/products/${productId}/variants`).then(r => r.data),
  create: (productId: string, data: any) =>
    api.post(`/products/${productId}/variants`, data).then(r => r.data),
  update: (productId: string, variantId: string, data: any) =>
    api.put(`/products/${productId}/variants/${variantId}`, data).then(r => r.data),
  delete: (productId: string, variantId: string) =>
    api.delete(`/products/${productId}/variants/${variantId}`).then(r => r.data),
}

// =======================
// ORDERS API
// =======================
export const ordersAPI = {
  getAll: (params?: any) =>
    api.get('/orders', { params }).then(r => r.data),
  getById: (id: string, guestToken?: string) =>
    api.get(`/orders/${id}`, guestToken ? { params: { token: guestToken } } : undefined).then(r => r.data),
  create: (data: any) =>
    api.post('/orders', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/orders/${id}`, data).then(r => r.data),
  updateStatus: (id: string, guestToken?: string) =>
    api.post(`/orders/${id}/update-status`, undefined, guestToken ? { params: { token: guestToken } } : undefined).then(r => r.data),
}

// =======================
// PAYMENT INTENT API (for Stripe Elements)
// =======================
export const paymentIntentAPI = {
  create: (orderId: string, guestToken?: string) =>
    api.post('/payment-intent', { orderId, ...(guestToken && { guestToken }) }).then(r => r.data),
}

// =======================
// CART API (abandoned-cart recovery)
// =======================
export const cartAPI = {
  // Persist (or clear, with empty items) the cart for recovery.
  sync: (payload: { email?: string; currency?: string; items: any[] }) =>
    api.post('/cart/sync', payload).then(r => r.data),
  // Fetch a saved cart by recovery token (for the recovery link).
  recover: (token: string) =>
    api.get(`/cart/recover/${token}`).then(r => r.data),
}

// =======================
// COUPONS API (discount codes)
// =======================
export const couponsAPI = {
  // Public: preview a coupon against the current subtotal/shipping (USD).
  validate: (payload: { code: string; subtotal?: number; shipping?: number }) =>
    api.post('/coupons/validate', payload).then(r => r.data),
  // Admin:
  getAll: () => api.get('/coupons').then(r => r.data),
  create: (data: any) => api.post('/coupons', data).then(r => r.data),
  update: (id: string, data: any) => api.patch(`/coupons/${id}`, data).then(r => r.data),
  remove: (id: string) => api.delete(`/coupons/${id}`).then(r => r.data),
}

// =======================
// PROMOTERS API (affiliates, admin)
// =======================
export const promotersAPI = {
  // Promoter-facing dashboard (matched by the logged-in user's email).
  me: () => api.get('/promoter/me').then(r => r.data),
  // Self-service application to join the promoter programme.
  apply: (data: { name: string; channels?: string | null; message?: string | null; leaderboardOptIn?: boolean; leaderboardAlias?: string | null }) =>
    api.post('/promoter/apply', data).then(r => r.data),
  list: () => api.get('/admin/promoters').then(r => r.data),
  create: (data: any) => api.post('/admin/promoters', data).then(r => r.data),
  update: (id: string, data: any) => api.patch(`/admin/promoters/${id}`, data).then(r => r.data),
  remove: (id: string) => api.delete(`/admin/promoters/${id}`).then(r => r.data),
  payout: (id: string) => api.post(`/admin/promoters/${id}/payout`).then(r => r.data),
  // Admin: review join requests.
  applications: (status = 'PENDING') =>
    api.get('/admin/promoter-applications', { params: { status } }).then(r => r.data),
  approveApplication: (id: string, data: any) =>
    api.post(`/admin/promoter-applications/${id}/approve`, data).then(r => r.data),
  rejectApplication: (id: string) =>
    api.post(`/admin/promoter-applications/${id}/reject`).then(r => r.data),
}

// =======================
// RAFFLE API (giveaway)
// =======================
export const raffleAPI = {
  get: () => api.get('/raffle').then(r => r.data),
  // Admin:
  list: () => api.get('/admin/raffles').then(r => r.data),
  create: (data: any) => api.post('/admin/raffles', data).then(r => r.data),
  update: (id: string, data: any) => api.patch(`/admin/raffles/${id}`, data).then(r => r.data),
  draw: (id: string) => api.post(`/admin/raffles/${id}/draw`).then(r => r.data),
}

// =======================
// LOYALTY API (points)
// =======================
export const loyaltyAPI = {
  get: () => api.get('/loyalty').then(r => r.data),
  getConfig: () => api.get('/admin/loyalty/config').then(r => r.data),
  updateConfig: (data: any) => api.put('/admin/loyalty/config', data).then(r => r.data),
}

// =======================
// RANKINGS API (public leaderboards + opt-in)
// =======================
export const rankingsAPI = {
  // Public leaderboards (loyalty + promoters) and earn-rate config.
  get: () => api.get('/rankings').then(r => r.data),
  // The signed-in user's opt-in + alias.
  getMe: () => api.get('/rankings/me').then(r => r.data),
  updateMe: (data: { optIn?: boolean; alias?: string | null }) =>
    api.put('/rankings/me', data).then(r => r.data),
}

// =======================
// NEWSLETTER API (admin)
// =======================
export const newsletterAPI = {
  // Public: subscribe a visitor without an account.
  subscribe: (email: string) =>
    api.post('/newsletter/subscribe', { email }).then(r => r.data),
  // Admin: how many recipients a send would reach (registered opt-ins + anonymous).
  getCount: () => api.get('/admin/newsletter').then(r => r.data as { recipients: number }),
  // Admin: send a newsletter to the whole audience.
  send: (data: { subject: string; body: string }) =>
    api.post('/admin/newsletter', data).then(r => r.data as { sent: number; failed: number; total: number }),
}

// =======================
// REWARDS API (tiers, achievements, referrals)
// =======================
export const rewardsAPI = {
  getMe: () => api.get('/rewards/me').then(r => r.data),
}

// =======================
// CURRENCY API (multi-currency display + charge)
// =======================
export const currencyAPI = {
  // Effective USD-based rates (margin applied) + supported currency catalogue.
  getRates: () => api.get('/exchange-rates').then(r => r.data),
  // Suggested currency for the caller, by IP geolocation.
  getGeoCurrency: () => api.get('/geo/currency').then(r => r.data),
}

// =======================
// BLOG API
// =======================
export const blogAPI = {
  getAll: (params?: any) =>
    api.get('/blog', { params }).then(r => r.data),
  getById: (id: string) =>
    api.get(`/blog/${id}`).then(r => r.data),
  create: (data: any) =>
    api.post('/blog', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/blog/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/blog/${id}`).then(r => r.data),
}

// =======================
// SERVICES API
// =======================
export const servicesAPI = {
  getAll: (params?: any) =>
    api.get('/services', { params }).then(r => r.data),
  getById: (id: string) =>
    api.get(`/services/${id}`).then(r => r.data),
  create: (data: any) =>
    api.post('/services', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/services/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/services/${id}`).then(r => r.data),
}

// =======================
// PROJECTS API
// =======================
export const projectsAPI = {
  getAll: (params?: any) =>
    api.get('/projects', { params }).then(r => r.data),
  getById: (id: string) =>
    api.get(`/projects/${id}`).then(r => r.data),
  create: (data: any) =>
    api.post('/projects', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/projects/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/projects/${id}`).then(r => r.data),
}

// =======================
// CONTACT API
// =======================
export const contactAPI = {
  create: (data: any) =>
    api.post('/contact', data).then(r => r.data),
  getAll: (params?: any) =>
    api.get('/contact', { params }).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/contact/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/contact/${id}`).then(r => r.data),
  reply: (id: string, data: any) =>
    api.post(`/contact/${id}/reply`, data).then(r => r.data),
  getConversation: (id: string) =>
    api.get(`/contact/${id}/conversation`).then(r => r.data),
}

// =======================
// PORTFOLIO / AUTOMATIONS API (public)
// =======================
export type PortfolioItem = { id: string; title: string; imageUrl: string; link: string | null; description: string };
export type AutomationItem = { id: string; title: string; mediaUrl: string; mediaType: string; description: string };

export const portfolioAPI = {
  getAll: (): Promise<{ items: PortfolioItem[] }> => api.get('/portfolio').then(r => r.data),
}
export const automationsAPI = {
  getAll: (): Promise<{ items: AutomationItem[] }> => api.get('/automations').then(r => r.data),
}

// =======================
// MESSAGES API
// =======================
export const messagesAPI = {
  getAll: (params?: any) =>
    api.get('/messages', { params }).then(r => r.data),
  create: (data: any) =>
    api.post('/messages', data).then(r => r.data),
  update: (id: string, data: any) =>
    api.put(`/messages/${id}`, data).then(r => r.data),
  markAsSeen: (id: string) =>
    api.post(`/messages/${id}/seen`).then(r => r.data),
  delete: (id: string, forEveryone: boolean = false) =>
    api.delete(`/messages/${id}?forEveryone=${forEveryone}`).then(r => r.data),
}

// =======================
// WISHLIST API
// =======================
export const wishlistAPI = {
  getAll: () => api.get('/wishlist').then(r => r.data),
  add: (productId: string) =>
    api.post('/wishlist', { productId }).then(r => r.data),
  remove: (productId: string) =>
    api.delete(`/wishlist/${productId}`).then(r => r.data),
}

// =======================
// SUPPLIER ADMIN API
// =======================
export const supplierAPI = {
  // Suppliers
  getAll: () =>
    api.get('/supplier/suppliers').then(r => r.data),
  getById: (id: string) =>
    api.get(`/supplier/suppliers/${id}`).then(r => r.data),
  create: (data: { name: string; isActive?: boolean }) =>
    api.post('/supplier/suppliers', data).then(r => r.data),
  update: (id: string, data: {
    name?: string
    isActive?: boolean
    adapterType?: 'generic' | 'cj' | 'aliexpress'
    apiBaseUrl?: string | null
    apiKey?: string | null
    hmacSecret?: string | null
    credentials?: Record<string, string> | null
    timeoutMs?: number
    maxRetries?: number
    webhookFormat?: 'generic' | 'aliexpress' | 'cj'
  }) => api.put(`/supplier/suppliers/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/supplier/suppliers/${id}`).then(r => r.data),

  // Mappings (product → supplier SKU)
  getMappings: (params?: { supplierId?: string; productId?: string; variantId?: string; page?: number; limit?: number }) =>
    api.get('/supplier/mappings', { params }).then(r => r.data),
  createMapping: (data: {
    supplierId: string
    supplierSku: string
    localProductId?: string
    localVariantId?: string
    supplierProductId?: string
  }) => api.post('/supplier/mappings', data).then(r => r.data),
  updateMapping: (id: string, data: { supplierSku?: string; supplierProductId?: string | null }) =>
    api.put(`/supplier/mappings/${id}`, data).then(r => r.data),
  deleteMapping: (id: string) =>
    api.delete(`/supplier/mappings/${id}`).then(r => r.data),

  // CJ variant lookup by product URL or PID
  getCJVariants: (supplierId: string, pid: string) =>
    api.get('/supplier/cj-variants', { params: { supplierId, pid } }).then(r => r.data),

  // Register our webhook URL with CJ (POST /webhook/set) in one click.
  registerCjWebhook: (supplierId: string, callbackUrl: string) =>
    api.post(`/supplier/suppliers/${supplierId}/register-webhook`, { callbackUrl }).then(r => r.data),
}


// =======================
// CATEGORIES API
// =======================
export const categoriesAPI = {
  getAll: async () => {
    const cached = getCached<any>('categories_all')
    if (cached) return cached
    const data = await api.get('/categories').then(r => r.data)
    setCache('categories_all', data, 60_000) // cache 60s (shared by header + products)
    return data
  },
  create: (data: any) => api.post('/categories', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/categories/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/categories/${id}`).then(r => r.data),
  // Public: categories flagged showOnHome, each with its products, for the
  // automatic "Our <category>" rows on the home page.
  getHomeSections: async () => {
    const cached = getCached<any>('categories_home_sections')
    if (cached) return cached
    const data = await api.get('/categories/home').then(r => r.data)
    setCache('categories_home_sections', data, 30_000) // cache 30s
    return data
  },
}

// =======================
// POSTERS API (home promotional banners)
// =======================
export const postersAPI = {
  getAll: async () => {
    const cached = getCached<any>('posters_all')
    if (cached) return cached
    const data = await api.get('/posters').then(r => r.data)
    setCache('posters_all', data, 30_000) // cache 30s
    return data
  },
  create: (data: any) =>
    api.post('/posters', data).then(r => { invalidateCache('posters_all'); return r.data }),
  update: (id: string, data: any) =>
    api.put(`/posters/${id}`, data).then(r => { invalidateCache('posters_all'); return r.data }),
  delete: (id: string) =>
    api.delete(`/posters/${id}`).then(r => { invalidateCache('posters_all'); return r.data }),
}

export default api
