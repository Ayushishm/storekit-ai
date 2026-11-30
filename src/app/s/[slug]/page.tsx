import type { Metadata } from 'next'
import { getStoreRecord } from '@/lib/redis'
import { PublicStoreClient } from '@/components/PublicStoreClient'
import { LocalFallbackOrNotFound } from '@/components/LocalFallbackOrNotFound'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const record = await getStoreRecord(slug)

  if (!record) {
    return {
      title: 'Store not found — StoreKit AI',
      description: 'Create your own creator storefront in seconds with StoreKit AI.',
    }
  }

  return {
    title: `${record.store.displayName} — ${record.store.tagline}`,
    description: record.store.bio,
    openGraph: {
      title: record.store.displayName,
      description: record.store.tagline,
      type: 'website',
    },
  }
}

export default async function PublicStorePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const record = await getStoreRecord(slug)

  if (!record) {
    return <LocalFallbackOrNotFound slug={slug} />
  }

  return (
    <PublicStoreClient
      slug={record.slug}
      store={record.store}
      theme={record.theme}
      handle={record.handle}
      language={record.language}
    />
  )
}
