import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getStoreRecord, incrementMetric } from '@/lib/redis'

export const maxDuration = 60

const TrackBodySchema = z.object({
  slug: z.string().min(1).max(80),
  type: z.enum(['view', 'click']),
  productId: z.string().max(60).optional(),
})

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null)
    const parsed = TrackBodySchema.safeParse(raw)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid tracking payload' }, { status: 400 })
    }

    const { slug, type, productId } = parsed.data
    const existing = await getStoreRecord(slug)
    if (!existing) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    if (type === 'view') {
      const views = await incrementMetric(`stats:${slug}:views`)
      return NextResponse.json({ ok: true, views })
    }

    if (type === 'click' && productId) {
      const clicks = await incrementMetric(`stats:${slug}:click:${productId}`)
      return NextResponse.json({ ok: true, productId, clicks })
    }

    return NextResponse.json({ error: 'Missing productId for click' }, { status: 400 })
  } catch (err) {
    console.error('/api/track error:', err)
    return NextResponse.json({ error: 'Tracking failed' }, { status: 500 })
  }
}
