import type { Product, ProductFormat, Storefront } from './schema'

export const FORMAT_PRICE_BANDS: Record<
  ProductFormat,
  { min: number; max: number; suffix?: string; label: string }
> = {
  pdf_guide: { min: 99, max: 499, label: 'PDF' },
  template: { min: 199, max: 999, label: 'Template' },
  video_course: { min: 499, max: 2999, label: 'Video course' },
  workshop: { min: 299, max: 1499, label: 'Workshop' },
  one_on_one_call: { min: 499, max: 2999, label: '1:1 call' },
  cohort_course: { min: 1999, max: 9999, label: 'Cohort' },
  community: { min: 199, max: 999, suffix: '/month', label: 'Community' },
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`
}

export function getSuggestedRange(format: ProductFormat): {
  min: number
  max: number
  label: string
} {
  const band = FORMAT_PRICE_BANDS[format] ?? FORMAT_PRICE_BANDS.pdf_guide
  return {
    min: band.min,
    max: band.max,
    label: `${formatINR(band.min)}–${formatINR(band.max)}${band.suffix || ''}`,
  }
}

/**
 * Round a price to end in 9 (common Indian creator price psychology) while staying in [min, max].
 */
export function roundToNine(price: number, min = 49, max = 25000): number {
  const clamped = Math.max(min, Math.min(max, Math.round(price)))
  const base = Math.floor(clamped / 10) * 10 + 9
  if (base >= min && base <= max) return base
  const lower = base - 10
  if (lower >= min && lower <= max) return lower
  return clamped
}

/**
 * Extract explicit rupee numbers mentioned by the creator (e.g. "₹500", "Rs 1500", "rs. 299").
 */
function extractMentionedPrices(description: string): number[] {
  const matches = description.matchAll(/(?:₹|rs\.?|inr)\s*([\d,]{2,6})/gi)
  const nums: number[] = []
  for (const m of matches) {
    const val = Number(m[1].replace(/,/g, ''))
    if (Number.isFinite(val) && val >= 49 && val <= 25000) {
      nums.push(val)
    }
  }
  return nums
}

export function clampProductPrice(
  product: Product,
  mentionedPrices: number[] = []
): Product {
  const band = FORMAT_PRICE_BANDS[product.format] ?? FORMAT_PRICE_BANDS.pdf_guide
  // If the creator explicitly named this price, respect it within overall [49, 25000]
  if (mentionedPrices.includes(product.priceINR)) {
    return {
      ...product,
      priceINR: Math.max(49, Math.min(25000, Math.round(product.priceINR))),
    }
  }
  const clamped = Math.max(band.min, Math.min(band.max, product.priceINR))
  return {
    ...product,
    priceINR: roundToNine(clamped, band.min, band.max),
  }
}

export function normalizeStorePricing(
  store: Storefront,
  description = ''
): Storefront {
  const mentioned = extractMentionedPrices(description)
  return {
    ...store,
    products: store.products.map((p) => clampProductPrice(p, mentioned)),
  }
}
