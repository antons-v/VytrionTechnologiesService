// ── Currency display helpers (storefront) ────────────────────────────────────
// Mirrors backend/lib/currency.ts. The base currency is USD: every product
// price coming from the API is a USD number. We convert for display using the
// live rates from /api/exchange-rates and format with the currency's metadata.

export const BASE_CURRENCY = 'USD'

export interface CurrencyMeta {
  code: string
  name: string
  symbol: string
  symbolPosition: 'before' | 'after'
  decimals: number
  locale: string
}

// Local fallback catalogue, used before the API responds (and as a safety net).
// The /api/exchange-rates response provides the authoritative list at runtime.
export const FALLBACK_CURRENCIES: Record<string, CurrencyMeta> = {
  USD: { code: 'USD', name: 'US Dollar',          symbol: '$',   symbolPosition: 'before', decimals: 2, locale: 'en-US' },
  EUR: { code: 'EUR', name: 'Euro',               symbol: '€',   symbolPosition: 'before', decimals: 2, locale: 'de-DE' },
  GBP: { code: 'GBP', name: 'British Pound',      symbol: '£',   symbolPosition: 'before', decimals: 2, locale: 'en-GB' },
}

export function metaFor(
  code: string,
  catalogue?: Record<string, CurrencyMeta>,
): CurrencyMeta {
  const up = (code || BASE_CURRENCY).toUpperCase()
  return (
    catalogue?.[up] ??
    FALLBACK_CURRENCIES[up] ??
    FALLBACK_CURRENCIES[BASE_CURRENCY]
  )
}

/**
 * Format an amount that is ALREADY in the target currency.
 * Uses Intl with the currency's own locale; falls back to a manual
 * symbol+number layout if Intl can't handle the currency.
 */
export function formatInCurrency(amount: number, meta: CurrencyMeta): string {
  const value = Number.isFinite(amount) ? amount : 0
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(value)
  } catch {
    const num = value.toLocaleString(undefined, {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    })
    return meta.symbolPosition === 'before'
      ? `${meta.symbol}${num}`
      : `${num} ${meta.symbol}`
  }
}
