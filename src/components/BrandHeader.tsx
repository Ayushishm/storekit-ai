'use client'

import { useState } from 'react'
import { HelpCircle, Sparkles, X } from 'lucide-react'

export function BrandHeader({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const [helpOpen, setHelpOpen] = useState(false)

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-app-primary text-white flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </div>
          <div className="text-[19px] font-bold tracking-tight">
            <span className="text-app-ink">StoreKit</span>{' '}
            <span className="text-app-accent">AI</span>
          </div>
        </div>

        {rightSlot ?? (
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="How StoreKit AI works"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-app-muted hover:text-app-ink hover:bg-app-sand/70 transition-colors"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        )}
      </header>

      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="About StoreKit AI"
          onClick={() => setHelpOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-md bg-white rounded-t-2xl md:rounded-2xl border border-app-border p-5 space-y-3 safe-bottom-bar"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-app-ink">How StoreKit AI works</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help"
                className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-app-muted hover:text-app-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-2 text-[14px] text-app-muted leading-relaxed list-decimal pl-5">
              <li>Describe what you make or teach in plain English, Hinglish, or Hindi.</li>
              <li>AI structures 2–4 products with realistic INR pricing for Indian buyers.</li>
              <li>Edit anything inline or in the form, choose a theme, and publish a shareable link.</li>
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
