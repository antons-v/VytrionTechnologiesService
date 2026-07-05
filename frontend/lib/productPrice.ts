/**
 * Returns the effective display price for a product.
 * If the product has variants, returns the minimum variant price.
 * Falls back to product.price if no variants or displayPrice is missing.
 */
export function getDisplayPrice(product: {
  price: string | number
  displayPrice?: string | number
  hasVariants?: boolean
}): number {
  if (product.displayPrice !== undefined && product.displayPrice !== null) {
    const p = parseFloat(String(product.displayPrice))
    if (!isNaN(p) && p > 0) return p
  }
  return parseFloat(String(product.price)) || 0
}
