import { z } from 'zod'

export const PRODUCT_FORMATS = [
  'pdf_guide',
  'template',
  'video_course',
  'one_on_one_call',
  'cohort_course',
  'community',
  'workshop',
] as const

export const ProductFormatEnum = z.enum(PRODUCT_FORMATS)
export type ProductFormat = z.infer<typeof ProductFormatEnum>

export const ProductSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().min(3).max(70),
  format: ProductFormatEnum,
  formatLabel: z.string().min(2).max(28),
  priceINR: z.number().int().min(49).max(25000),
  priceRationale: z.string().min(5).max(160),
  description: z.string().min(40).max(300),
  ctaLabel: z.string().min(2).max(16),
})

export type Product = z.infer<typeof ProductSchema>

export const InputQualityEnum = z.enum(['ok', 'too_vague', 'gibberish'])
export type InputQuality = z.infer<typeof InputQualityEnum>

export const StorefrontSchema = z.object({
  inputQuality: InputQualityEnum,
  clarifyingQuestion: z.string().nullable(),
  displayName: z.string().min(2).max(48),
  tagline: z.string().min(4).max(60),
  bio: z.string().min(60).max(200),
  niche: z.string().min(2).max(40),
  products: z.array(ProductSchema).min(2).max(4),
})

export type Storefront = z.infer<typeof StorefrontSchema>

export const RegenerateBioSchema = z.object({
  bio: z.string().min(60).max(200),
})

export const RegenerateTaglineSchema = z.object({
  tagline: z.string().min(4).max(60),
})

export const RegenerateProductSchema = z.object({
  product: ProductSchema,
})

export const NICHES = [
  'Education',
  'Fitness',
  'Food',
  'Fashion',
  'Finance',
  'Art & craft',
  'Tech',
  'Beauty',
  'Travel',
] as const

export type Niche = (typeof NICHES)[number]

export const LANGUAGES = ['English', 'Hinglish', 'Hindi'] as const
export type StoreLanguage = (typeof LANGUAGES)[number]

export const THEMES = ['minimal', 'bold', 'warm'] as const
export type ThemeId = (typeof THEMES)[number]

export interface PublishedStoreRecord {
  slug: string
  theme: ThemeId
  store: Storefront
  handle?: string
  language: StoreLanguage
  editTokenHash: string
  publishedAt: string
  updatedAt: string
}

export function cleanInstagramHandle(raw: string): {
  clean: string
  valid: boolean
  error?: string
} {
  const trimmed = raw.trim().replace(/^@+/, '')
  if (!trimmed) return { clean: '', valid: true }
  if (trimmed.length > 30) {
    return { clean: trimmed, valid: false, error: 'Handle must be 30 characters or fewer.' }
  }
  if (!/^[a-zA-Z0-9._]+$/.test(trimmed)) {
    return {
      clean: trimmed,
      valid: false,
      error: 'Use only letters, numbers, dots (.), and underscores (_).',
    }
  }
  return { clean: trimmed, valid: true }
}
