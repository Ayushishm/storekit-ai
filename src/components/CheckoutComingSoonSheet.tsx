'use client'

import { ResponsiveModal } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Product } from '@/lib/schema'
import { formatINR } from '@/lib/pricing'

export function CheckoutComingSoonSheet({
  product,
  onClose,
}: {
  product: Product | null
  onClose: () => void
}) {
  return (
    <ResponsiveModal
      open={Boolean(product)}
      onClose={onClose}
      title={product ? product.title : 'Interest recorded'}
      maxWidthClass="md:max-w-md"
    >
      {product && (
        <div className="space-y-4">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-app-primary-soft text-app-primary text-[13px] font-semibold">
            {formatINR(product.priceINR)} · {product.formatLabel}
          </div>
          <p className="text-[15px] text-app-ink leading-relaxed">
            Checkout is coming soon. The creator will be notified you&apos;re interested.
          </p>
          <Button onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      )}
    </ResponsiveModal>
  )
}
