'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { PublicStoreClient } from '@/components/PublicStoreClient'
import type { StoreLanguage, Storefront, ThemeId } from '@/lib/schema'

interface LocalPublishedStore {
  slug: string
  theme: ThemeId
  store: Storefront
  handle?: string
  language: StoreLanguage
}

export function LocalFallbackOrNotFound({ slug }: { slug: string }) {
  const [checked, setChecked] = useState(false)
  const [localRecord, setLocalRecord] = useState<LocalPublishedStore | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`storekit_published_${slug}`)
      if (raw) {
        setLocalRecord(JSON.parse(raw) as LocalPublishedStore)
        return
      }
      const draftRaw = window.localStorage.getItem('storekit_draft_v1')
      if (draftRaw) {
        const draft = JSON.parse(draftRaw) as {
          publishedSlug?: string | null
          store?: Storefront | null
          theme?: ThemeId
          handle?: string
          language?: StoreLanguage
        }
        if (draft.publishedSlug === slug && draft.store) {
          setLocalRecord({
            slug,
            store: draft.store,
            theme: draft.theme || 'warm',
            handle: draft.handle,
            language: draft.language || 'English',
          })
        }
      }
    } catch {
      // Ignore parse/storage errors
    } finally {
      setChecked(true)
    }
  }, [slug])

  if (!checked) {
    return (
      <main className="min-h-[100dvh] bg-app-bg flex items-center justify-center px-4">
        <div className="text-[14px] text-app-muted">Loading store…</div>
      </main>
    )
  }

  if (localRecord) {
    return (
      <PublicStoreClient
        slug={localRecord.slug}
        store={localRecord.store}
        theme={localRecord.theme}
        handle={localRecord.handle}
        language={localRecord.language}
      />
    )
  }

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
