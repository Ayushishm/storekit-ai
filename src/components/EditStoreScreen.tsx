'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Monitor,
  Plus,
  RefreshCw,
  Smartphone,
  Trash2,
  Undo2,
  AlertCircle,
} from 'lucide-react'
import { StorefrontRenderer } from '@/components/StorefrontRenderer'
import { CheckoutComingSoonSheet } from '@/components/CheckoutComingSoonSheet'
import { FORMAT_PRICE_BANDS, getSuggestedRange } from '@/lib/pricing'
import {
  PRODUCT_FORMATS,
  THEMES,
  type Product,
  type ProductFormat,
  type StoreLanguage,
  type Storefront,
  type ThemeId,
} from '@/lib/schema'
import { cn } from '@/lib/utils'

interface EditStoreScreenProps {
  store: Storefront
  theme: ThemeId
  handle: string
  language: StoreLanguage
  saveState: 'saved' | 'saving'
  canUndo: boolean
  publishedSlug: string | null
  publishing: boolean
  regeneratingTarget: string | null
  aiError: string | null
  onBack: () => void
  onUndo: () => void
  onChangeTheme: (theme: ThemeId) => void
  onChangeStore: (next: Storefront) => void
  onRegenerateTarget: (target: string, hint?: string) => Promise<void>
  onPublish: () => void
  onDismissError: () => void
}

const THEME_LABELS: Record<ThemeId, string> = {
  minimal: 'Minimal',
  bold: 'Bold',
  warm: 'Warm',
}

export function EditStoreScreen({
  store,
  theme,
  handle,
  language,
  saveState,
  canUndo,
  publishedSlug,
  publishing,
  regeneratingTarget,
  aiError,
  onBack,
  onUndo,
  onChangeTheme,
  onChangeStore,
  onRegenerateTarget,
  onPublish,
  onDismissError,
}: EditStoreScreenProps) {
  const [openProductId, setOpenProductId] = useState<string>(
    store.products[0]?.id || ''
  )
  const [desktopPreviewMode, setDesktopPreviewMode] = useState<'phone' | 'desktop'>('phone')
  const [previewClickedProduct, setPreviewClickedProduct] = useState<Product | null>(null)

  const linkSlug =
    publishedSlug ||
    store.displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) ||
    'your-store'

  const publicShareUrl =
    publishedSlug && typeof window !== 'undefined'
      ? `${window.location.origin}/s/${publishedSlug}`
      : undefined

  const updateProductField = (id: string, patch: Partial<Product>) => {
    onChangeStore({
      ...store,
      products: store.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })
  }

  const addProduct = () => {
    if (store.products.length >= 4) return
    const newId = `prod-${Date.now().toString().slice(-4)}`
    const newProd: Product = {
      id: newId,
      title: 'New Creator Offer',
      format: 'pdf_guide',
      formatLabel: 'PDF',
      priceINR: 199,
      priceRationale: 'Accessible entry guide for followers.',
      description: 'Practical checklist and step-by-step notes ready to download instantly.',
      ctaLabel: 'Buy now',
    }
    onChangeStore({
      ...store,
      products: [...store.products, newProd],
    })
    setOpenProductId(newId)
  }

  const deleteProduct = (id: string) => {
    if (store.products.length <= 2) return
    const next = store.products.filter((p) => p.id !== id)
    onChangeStore({ ...store, products: next })
    if (openProductId === id) {
      setOpenProductId(next[0]?.id || '')
    }
  }

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] bg-app-bg flex flex-col">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-app-border px-3 sm:px-5 py-2.5 shrink-0 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to input"
              className="w-11 h-11 -ml-1 rounded-full flex items-center justify-center text-app-ink hover:bg-app-sand/70 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[15.5px] font-bold text-app-ink leading-tight truncate">
                Your store
              </div>
              <div className="text-[12px] text-app-muted leading-tight mt-0.5">
                {publishedSlug ? 'Published' : 'Draft'} ·{' '}
                {saveState === 'saving' ? 'saving…' : 'saved just now'}
              </div>
            </div>
          </div>

          {/* Desktop Theme Chips + Undo + Link + Publish */}
          <div className="flex items-center gap-2">
            {/* Theme Chips on lg+ inside top bar */}
            <div className="hidden lg:flex items-center gap-1.5 mr-2">
              <span className="text-[13px] text-app-muted mr-1">Theme</span>
              {THEMES.map((t) => {
                const active = theme === t
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeTheme(t)}
                    className={cn(
                      'min-h-[38px] px-3.5 rounded-full text-[13px] font-medium border inline-flex items-center gap-1 transition-colors',
                      active
                        ? 'bg-app-primary-soft border-[1.5px] border-app-primary text-app-primary font-semibold'
                        : 'bg-white border-app-border text-app-ink hover:bg-app-sand/50'
                    )}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{THEME_LABELS[t]}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              aria-label="Undo last change"
              className="w-11 h-11 rounded-full flex items-center justify-center text-app-ink hover:bg-app-sand/70 disabled:opacity-35"
            >
              <Undo2 className="w-5 h-5" />
            </button>

            <div className="hidden lg:flex items-center gap-3 pl-2 border-l border-app-border">
              <div className="text-right">
                <div className="text-[11px] text-app-muted">Your link</div>
                <div className="text-[13px] font-semibold text-app-ink">
                  storekit.ai/{linkSlug}
                </div>
              </div>
              <button
                type="button"
                disabled={publishing}
                onClick={onPublish}
                className="min-h-[44px] px-5 rounded-btn bg-app-primary hover:bg-app-primary-hover text-white text-[14.5px] font-semibold inline-flex items-center gap-2 disabled:opacity-60"
              >
                {publishing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publishing…</span>
                  </>
                ) : (
                  <>
                    <span>{publishedSlug ? 'Update store' : 'Publish'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Theme Switcher Strip (< lg) */}
      <div className="lg:hidden bg-white border-b border-app-border px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
        <span className="text-[13.5px] font-medium text-app-muted shrink-0 mr-1">Theme</span>
        {THEMES.map((t) => {
          const active = theme === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => onChangeTheme(t)}
              className={cn(
                'min-h-[40px] px-4 rounded-full text-[13.5px] font-medium border inline-flex items-center gap-1.5 shrink-0 transition-colors',
                active
                  ? 'bg-app-primary-soft border-[1.5px] border-app-primary text-app-primary font-semibold'
                  : 'bg-white border-app-border text-app-ink'
              )}
            >
              {active && <Check className="w-3.5 h-3.5" />}
              <span>{THEME_LABELS[t]}</span>
            </button>
          )
        })}
      </div>

      {/* Inline AI error banner (if any regenerate failed) */}
      {aiError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-[13.5px] text-amber-900 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            {aiError}
          </span>
          <button
            type="button"
            onClick={onDismissError}
            className="text-[12.5px] font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* MOBILE + TABLET (< lg): Inline Editing Preview (03-edit-inline) */}
      <div className="lg:hidden flex-1 pb-24">
        <div className="md:max-w-2xl md:mx-auto md:my-6 md:rounded-2xl md:overflow-hidden md:border md:border-app-border md:shadow-card">
          <StorefrontRenderer
            store={store}
            theme={theme}
            handle={handle}
            shareUrl={publicShareUrl}
            isDraftPreview={!publishedSlug}
            mode="inline-edit"
            language={language}
            regeneratingTarget={regeneratingTarget}
            onChangeStore={onChangeStore}
            onRegenerateTarget={onRegenerateTarget}
            onProductClick={(p) => setPreviewClickedProduct(p)}
          />
        </div>
      </div>

      {/* Mobile + Tablet Sticky Bottom Bar (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-app-border px-4 pt-3 shadow-sheet safe-bottom-bar">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11.5px] text-app-muted">Your link</div>
            <div className="text-[14px] font-bold text-app-ink truncate">
              storekit.ai/{linkSlug}
            </div>
          </div>
          <button
            type="button"
            disabled={publishing}
            onClick={onPublish}
            className="min-h-[48px] px-6 rounded-2xl bg-app-primary hover:bg-app-primary-hover text-white text-[15px] font-semibold inline-flex items-center gap-2 shrink-0 disabled:opacity-60"
          >
            {publishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing…</span>
              </>
            ) : (
              <>
                <span>{publishedSlug ? 'Update' : 'Publish'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* DESKTOP (lg+): Split View — Left Form Editor (420px) + Right Live Preview */}
      <div className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        {/* Left Panel: Form Editor (05-edit-form) */}
        <aside className="w-[420px] shrink-0 border-r border-app-border bg-app-bg overflow-y-auto p-5 space-y-5">
          {/* PROFILE CARD */}
          <section className="rounded-2xl border border-app-border bg-white p-5 shadow-card space-y-4">
            <div className="text-[11.5px] font-bold uppercase tracking-wider text-app-muted">
              PROFILE
            </div>

            <div>
              <label
                htmlFor="edit-display-name"
                className="block text-[13.5px] font-semibold text-app-ink mb-1.5"
              >
                Display name
              </label>
              <input
                id="edit-display-name"
                type="text"
                maxLength={48}
                value={store.displayName}
                onChange={(e) => onChangeStore({ ...store, displayName: e.target.value })}
                className="w-full rounded-xl border border-app-border px-3.5 py-2.5 text-[15px] text-app-ink bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="edit-tagline"
                  className="text-[13.5px] font-semibold text-app-ink"
                >
                  Tagline
                </label>
                <button
                  type="button"
                  disabled={regeneratingTarget === 'tagline'}
                  onClick={() => onRegenerateTarget('tagline')}
                  className="px-2.5 py-1 rounded-full bg-app-primary-soft text-app-primary text-[12px] font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                >
                  {regeneratingTarget === 'tagline' ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3 h-3" />
                  )}
                  Rewrite
                </button>
              </div>
              <input
                id="edit-tagline"
                type="text"
                maxLength={60}
                value={store.tagline}
                onChange={(e) => onChangeStore({ ...store, tagline: e.target.value })}
                className="w-full rounded-xl border border-app-border px-3.5 py-2.5 text-[15px] text-app-ink bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="edit-bio" className="text-[13.5px] font-semibold text-app-ink">
                  Bio
                </label>
                <button
                  type="button"
                  disabled={regeneratingTarget === 'bio'}
                  onClick={() => onRegenerateTarget('bio')}
                  className="px-3 py-1 rounded-full bg-app-primary-soft text-app-primary text-[12.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {regeneratingTarget === 'bio' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Rewrite
                </button>
              </div>
              <textarea
                id="edit-bio"
                rows={4}
                maxLength={200}
                value={store.bio}
                onChange={(e) => onChangeStore({ ...store, bio: e.target.value })}
                className="w-full rounded-xl border border-app-border p-3.5 text-[15px] leading-relaxed text-app-ink bg-white"
              />
              <div className="mt-1 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {['Shorter', 'Friendlier', 'More Hindi'].map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      disabled={regeneratingTarget === 'bio'}
                      onClick={() => onRegenerateTarget('bio', hint)}
                      className="px-2.5 py-1 rounded-full border border-app-border bg-app-bg hover:bg-app-sand text-[11.5px] font-medium text-app-ink disabled:opacity-50"
                    >
                      {hint}
                    </button>
                  ))}
                </div>
                <span className="text-[11.5px] text-app-muted tabular-nums">
                  {store.bio.length}/200
                </span>
              </div>
            </div>
          </section>

          {/* PRODUCTS ACCORDION */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11.5px] font-bold uppercase tracking-wider text-app-muted">
                PRODUCTS · {store.products.length}
              </span>
              <button
                type="button"
                disabled={regeneratingTarget === 'all'}
                onClick={() => onRegenerateTarget('all')}
                className="text-[12px] font-semibold text-app-primary inline-flex items-center gap-1 hover:underline disabled:opacity-50"
              >
                {regeneratingTarget === 'all' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                Regenerate all
              </button>
            </div>

            {store.products.map((product) => {
              const isOpen = openProductId === product.id
              const range = getSuggestedRange(product.format)
              const isRegenThis = regeneratingTarget === `product:${product.id}`

              return (
                <div
                  key={product.id}
                  className={cn(
                    'rounded-2xl bg-white shadow-card overflow-hidden transition-colors',
                    isOpen ? 'border-[1.5px] border-app-primary' : 'border border-app-border'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenProductId(isOpen ? '' : product.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                  >
                    <span className="text-[15px] font-bold text-app-ink truncate">
                      {product.title}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-app-ink shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-app-muted shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 space-y-3.5 border-t border-app-border/60 pt-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[12.5px] font-semibold text-app-ink">Format</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isRegenThis}
                              onClick={() => onRegenerateTarget(`product:${product.id}`)}
                              className="px-2.5 py-1 rounded-full bg-app-primary-soft text-app-primary text-[11.5px] font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              {isRegenThis ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <RefreshCw className="w-3 h-3" />
                              )}
                              Rewrite
                            </button>
                            {store.products.length > 2 && (
                              <button
                                type="button"
                                onClick={() => deleteProduct(product.id)}
                                aria-label={`Delete ${product.title}`}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {PRODUCT_FORMATS.map((fmt) => {
                            const active = product.format === fmt
                            return (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() =>
                                  updateProductField(product.id, {
                                    format: fmt as ProductFormat,
                                    formatLabel: FORMAT_PRICE_BANDS[fmt].label,
                                  })
                                }
                                className={cn(
                                  'px-3 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors',
                                  active
                                    ? 'bg-app-primary-soft border-[1.5px] border-app-primary text-app-primary font-semibold'
                                    : 'bg-white border-app-border text-app-ink'
                                )}
                              >
                                {FORMAT_PRICE_BANDS[fmt].label}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold text-app-ink mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          maxLength={70}
                          value={product.title}
                          onChange={(e) =>
                            updateProductField(product.id, { title: e.target.value })
                          }
                          className="w-full rounded-xl border border-app-border px-3 py-2 text-[14.5px] bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[12.5px] font-semibold text-app-ink mb-1">
                            Price
                          </label>
                          <div className="flex items-center rounded-xl border border-app-border px-3 bg-white">
                            <span className="text-app-muted mr-1.5">₹</span>
                            <input
                              type="number"
                              min={49}
                              max={25000}
                              value={product.priceINR}
                              onChange={(e) =>
                                updateProductField(product.id, {
                                  priceINR: Number(e.target.value),
                                })
                              }
                              className="w-full py-2 text-[14.5px] bg-transparent focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[12.5px] font-semibold text-app-ink mb-1">
                            Button text
                          </label>
                          <input
                            type="text"
                            maxLength={16}
                            value={product.ctaLabel}
                            onChange={(e) =>
                              updateProductField(product.id, { ctaLabel: e.target.value })
                            }
                            className="w-full rounded-xl border border-app-border px-3 py-2 text-[14.5px] bg-white"
                          />
                        </div>
                      </div>
                      <p className="text-[12px] text-app-muted">
                        AI-suggested range for this format: {range.label}
                      </p>

                      <div>
                        <label className="block text-[12.5px] font-semibold text-app-ink mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          maxLength={300}
                          value={product.description}
                          onChange={(e) =>
                            updateProductField(product.id, { description: e.target.value })
                          }
                          className="w-full rounded-xl border border-app-border p-3 text-[14px] leading-relaxed bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            {store.products.length < 4 && (
              <button
                type="button"
                onClick={addProduct}
                className="w-full min-h-[44px] rounded-2xl border border-dashed border-[#C7BFB3] bg-white hover:bg-app-sand/40 text-app-primary text-[14px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add product
              </button>
            )}
          </section>
        </aside>

        {/* Right Panel: Live Preview with Phone / Desktop Toggle */}
        <main className="flex-1 min-w-0 bg-app-sand/55 overflow-y-auto p-6 flex flex-col items-center">
          {/* Phone / Desktop Toggle */}
          <div className="mb-5 inline-flex items-center rounded-full bg-white border border-app-border p-1 shadow-card">
            <button
              type="button"
              onClick={() => setDesktopPreviewMode('phone')}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors',
                desktopPreviewMode === 'phone'
                  ? 'bg-app-primary text-white'
                  : 'text-app-muted hover:text-app-ink'
              )}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Phone
            </button>
            <button
              type="button"
              onClick={() => setDesktopPreviewMode('desktop')}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors',
                desktopPreviewMode === 'desktop'
                  ? 'bg-app-primary text-white'
                  : 'text-app-muted hover:text-app-ink'
              )}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
          </div>

          {desktopPreviewMode === 'phone' ? (
            <div className="w-[390px] rounded-[2.25rem] border-[8px] border-[#1C1917] shadow-xl overflow-hidden bg-white">
              <StorefrontRenderer
                store={store}
                theme={theme}
                handle={handle}
                shareUrl={publicShareUrl}
                isDraftPreview={!publishedSlug}
                mode="public"
                forceMobileLayout
                onProductClick={(p) => setPreviewClickedProduct(p)}
              />
            </div>
          ) : (
            <div className="w-full max-w-5xl rounded-2xl border border-app-border shadow-lg overflow-hidden bg-white">
              <StorefrontRenderer
                store={store}
                theme={theme}
                handle={handle}
                shareUrl={publicShareUrl}
                isDraftPreview={!publishedSlug}
                mode="public"
                onProductClick={(p) => setPreviewClickedProduct(p)}
              />
            </div>
          )}
        </main>
      </div>

      <CheckoutComingSoonSheet
        product={previewClickedProduct}
        onClose={() => setPreviewClickedProduct(null)}
      />
    </div>
  )
}
