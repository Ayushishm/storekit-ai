'use client'

import { useEffect, useState } from 'react'
import { StorefrontRenderer } from '@/components/StorefrontRenderer'
import { CheckoutComingSoonSheet } from '@/components/CheckoutComingSoonSheet'
import type { Product, StoreLanguage, Storefront, ThemeId } from '@/lib/schema'

export function PublicStoreClient({
  slug,
  store,
  theme,
  handle,
  language,
}: {
  slug: string
  store: Storefront
  theme: ThemeId
  handle?: string
  language: StoreLanguage
}) {
  const [clickedProduct, setClickedProduct] = useState<Product | null>(null)

  useEffect(() => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, type: 'view' }),
    }).catch(() => {})
  }, [slug])

  const handleProductClick = (product: Product) => {
    setClickedProduct(product)
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, type: 'click', productId: product.id }),
    }).catch(() => {})
  }

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/s/${slug}` : undefined

  return (
    <main className="min-h-[100dvh] flex flex-col">
      <StorefrontRenderer
        store={store}
        theme={theme}
        handle={handle}
        shareUrl={shareUrl}
        language={language}
        mode="public"
        onProductClick={handleProductClick}
      />
      <CheckoutComingSoonSheet
        product={clickedProduct}
        onClose={() => setClickedProduct(null)}
      />
    </main>
  )
}
