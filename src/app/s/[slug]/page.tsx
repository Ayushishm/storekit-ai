import Link from 'next/link'
import type { Metadata } from 'next'
import { Sparkles } from 'lucide-react'
import { getStoreRecord } from '@/lib/redis'
import { PublicStoreClient } from '@/components/PublicStoreClient'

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
    return (
      <main className="min-h-[100dvh] bg-app-bg flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-app-border bg-white p-7 text-center shadow-card space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-app-primary-soft text-app-primary flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-[22px] font-bold text-app-ink">Store not found</h1>
          <p className="text-[14.5px] text-app-muted leading-relaxed">
            This storefront link doesn&apos;t exist or hasn&apos;t been published yet.
          </p>
          <Link
            href="/"
            className="w-full min-h-[48px] rounded-2xl bg-app-primary hover:bg-app-primary-hover text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Create your own store
          </Link>
        </div>
      </main>
    )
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
