import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { customAlphabet } from 'nanoid'
import { z } from 'zod'
import {
  LANGUAGES,
  StorefrontSchema,
  THEMES,
  cleanInstagramHandle,
  type PublishedStoreRecord,
} from '@/lib/schema'
import { getStoreRecord, isPersistentStoreConfigured, saveStoreRecord } from '@/lib/redis'

export const maxDuration = 60

const nanoSlugSuffix = customAlphabet('abcdefghjkmnpqrstuvwxyz23456789', 4)
const nanoToken = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 28)

const PublishBodySchema = z.object({
  store: StorefrontSchema,
  theme: z.enum(THEMES),
  handle: z.string().max(60).optional().default(''),
  language: z.enum(LANGUAGES).optional().default('English'),
  slug: z.string().max(80).optional(),
  editToken: z.string().max(120).optional(),
})

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  return base || 'creator'
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function tokensMatch(token: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashToken(token))
  const expected = Buffer.from(expectedHash)
  if (actual.length !== expected.length) return false
  return crypto.timingSafeEqual(actual, expected)
}

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null)
    const parsed = PublishBodySchema.safeParse(raw)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Store details need a quick check before publishing.',
          issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
        },
        { status: 400 }
      )
    }

    const { store, theme, handle, language, slug: requestedSlug, editToken } = parsed.data
    const handleRes = cleanInstagramHandle(handle || '')
    const now = new Date().toISOString()

    // Update existing store when slug + valid editToken match
    if (requestedSlug && editToken) {
      const existing = await getStoreRecord(requestedSlug)
      if (existing && tokensMatch(editToken, existing.editTokenHash)) {
        const updated: PublishedStoreRecord = {
          ...existing,
          theme,
          store,
          handle: handleRes.valid ? handleRes.clean : existing.handle,
          language,
          updatedAt: now,
        }
        await saveStoreRecord(updated)
        return NextResponse.json({
          slug: updated.slug,
          url: `/s/${updated.slug}`,
          editToken,
          persisted: isPersistentStoreConfigured(),
        })
      }
    }

    // Create a new published slug
    let slug = `${slugifyName(store.displayName)}-${nanoSlugSuffix()}`
    for (let attempt = 0; attempt < 3; attempt++) {
      const collision = await getStoreRecord(slug)
      if (!collision) break
      slug = `${slugifyName(store.displayName)}-${nanoSlugSuffix()}`
    }

    const newEditToken = nanoToken()
    const record: PublishedStoreRecord = {
      slug,
      theme,
      store,
      handle: handleRes.valid ? handleRes.clean : undefined,
      language,
      editTokenHash: hashToken(newEditToken),
      publishedAt: now,
      updatedAt: now,
    }

    await saveStoreRecord(record)

    return NextResponse.json({
      slug,
      url: `/s/${slug}`,
      editToken: newEditToken,
      persisted: isPersistentStoreConfigured(),
    })
  } catch (err) {
    console.error('/api/publish error:', err)
    return NextResponse.json(
      { error: 'Unable to publish right now. Please try again.' },
      { status: 500 }
    )
  }
}
