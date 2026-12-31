import { PURITIES } from '@/lib/constants'

/** Storefront browse purities — 14k is omitted from the nav chooser. */
export const BROWSE_PURITIES = PURITIES.filter((purity) => purity !== '14k')

export function normalizePurityValue(value) {
  const purity = String(value || '').trim().toLowerCase()
  return PURITIES.includes(purity) ? purity : null
}

export function normalizePurityParam(value) {
  const purity = normalizePurityValue(value)
  if (!purity) return null
  return BROWSE_PURITIES.includes(purity) ? purity : null
}

/** True when product or any of its variants matches one of the selected purities. */
export function productMatchesPurities(product, purities = []) {
  if (!purities?.length) return true
  const wanted = new Set(purities.map(normalizePurityValue).filter(Boolean))
  if (!wanted.size) return true
  const productPurity = normalizePurityValue(product?.purity)
  if (productPurity && wanted.has(productPurity)) return true
  const variants = product?.product_variants || product?.variants || []
  return variants.some((variant) => {
    const variantPurity = normalizePurityValue(variant?.purity)
    return variantPurity && wanted.has(variantPurity)
  })
}

/** Build Shop All URL with an optional purity filter applied. */
export function shopAllWithPurity(purity) {
  const normalized = normalizePurityParam(purity)
  if (!normalized) return '/search'
  return `/search?purity=${encodeURIComponent(normalized)}`
}
