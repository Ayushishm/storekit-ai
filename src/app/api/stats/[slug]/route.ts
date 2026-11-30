import { NextResponse } from 'next/server'
import { getStoreRecord, getStoreStats } from '@/lib/redis'

export const maxDuration = 60

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params
    const record = await getStoreRecord(slug)
    if (!record) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const productIds = record.store.products.map((p) => p.id)
    const stats = await getStoreStats(slug, productIds)

    return NextResponse.json({
      slug,
      views: stats.views,
      totalClicks: stats.totalClicks,
      clicksByProduct: stats.clicksByProduct,
      products: record.store.products.map((p) => ({
        id: p.id,
        title: p.title,
        clicks: stats.clicksByProduct[p.id] ?? 0,
      })),
    })
  } catch (err) {
    console.error('/api/stats error:', err)
    return NextResponse.json({ error: 'Unable to fetch stats' }, { status: 500 })
  }
}
