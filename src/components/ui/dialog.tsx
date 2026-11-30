'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ResponsiveModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  fullScreenOnMobile?: boolean
  maxWidthClass?: string
}

export function ResponsiveModal({
  open,
  onClose,
  title,
  children,
  fullScreenOnMobile = false,
  maxWidthClass = 'md:max-w-md',
}: ResponsiveModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full bg-white text-app-ink shadow-sheet overflow-y-auto',
          fullScreenOnMobile
            ? 'h-[100dvh] md:h-auto md:max-h-[90dvh] md:rounded-2xl md:border md:border-app-border'
            : 'rounded-t-2xl md:rounded-2xl border border-app-border max-h-[85dvh] safe-bottom-bar',
          maxWidthClass
        )}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          {title ? (
            <h2 className="text-[17px] font-bold text-app-ink">{title}</h2>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-app-muted hover:text-app-ink hover:bg-app-sand/70 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 pb-6">{children}</div>
      </div>
    </div>
  )
}
