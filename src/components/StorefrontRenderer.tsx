'use client'

import { useState } from 'react'
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { InstagramIcon } from '@/components/InstagramIcon'
import { FormatBadge } from '@/components/FormatBadge'
import { formatINR, getSuggestedRange, FORMAT_PRICE_BANDS } from '@/lib/pricing'
import {
  PRODUCT_FORMATS,
  type Product,
  type ProductFormat,
  type StoreLanguage,
  type Storefront,
  type ThemeId,
} from '@/lib/schema'
import { cn } from '@/lib/utils'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SK'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

interface StorefrontRendererProps {
  store: Storefront
  theme: ThemeId
  handle?: string
  shareUrl?: string
  isDraftPreview?: boolean
  mode?: 'public' | 'inline-edit'
  forceMobileLayout?: boolean
  exampleLabel?: boolean
  regeneratingTarget?: string | null
  language?: StoreLanguage
  onProductClick?: (product: Product) => void
  onChangeStore?: (next: Storefront) => void
  onRegenerateTarget?: (target: string, hint?: string) => Promise<void>
}

export function StorefrontRenderer({
  store,
  theme,
  handle,
  shareUrl,
  isDraftPreview = false,
  mode = 'public',
  forceMobileLayout = false,
  exampleLabel = false,
  regeneratingTarget = null,
  onProductClick,
  onChangeStore,
  onRegenerateTarget,
}: StorefrontRendererProps) {
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [profileDraft, setProfileDraft] = useState({
    displayName: store.displayName,
    tagline: store.tagline,
  })
  const [bioDraft, setBioDraft] = useState(store.bio)
  const [productDraft, setProductDraft] = useState<Product | null>(null)
  const [shareToast, setShareToast] = useState('')
  const [shareFallbackOpen, setShareFallbackOpen] = useState(false)

  const cleanHandle = (handle || '').trim().replace(/^@+/, '')
  const isInlineEdit = mode === 'inline-edit'

  // Theme palette lookup
  const palette =
    theme === 'warm'
      ? {
          pageBg: 'bg-warm-bg text-app-ink',
          heroBg: 'bg-warm-hero',
          orbA: 'bg-warm-hero-orb/55',
          orbB: 'bg-warm-hero-orb/70',
          avatarBg: 'bg-warm-primary text-white border-warm-bg',
          headingFont: 'font-serif',
          taglineText: 'text-app-ink',
          mutedText: 'text-app-muted',
          card: 'bg-white border-warm-border shadow-card',
          secBtn: 'bg-white border-warm-border text-app-ink hover:bg-warm-badge/40',
          ctaBtn: 'bg-warm-primary hover:bg-warm-primary-hover text-white',
          aboutLabel: 'text-app-muted',
          footerText: 'text-app-muted',
        }
      : theme === 'bold'
      ? {
          pageBg: 'bg-bold-bg text-white',
          heroBg: 'bg-bold-hero',
          orbA: 'bg-bold-hero-orb/90',
          orbB: 'bg-bold-hero-orb',
          avatarBg: 'bg-bold-primary text-bold-bg border-bold-bg',
          headingFont: 'font-sans',
          taglineText: 'text-white/95',
          mutedText: 'text-bold-muted',
          card: 'bg-bold-card border-bold-border text-white shadow-card',
          secBtn: 'bg-bold-card border-[#3C3978] text-white hover:bg-[#292660]',
          ctaBtn: 'bg-bold-primary hover:bg-bold-primary-hover text-bold-bg font-bold',
          aboutLabel: 'text-bold-muted',
          footerText: 'text-bold-muted',
        }
      : {
          pageBg: 'bg-minimal-bg text-minimal-primary',
          heroBg: 'bg-minimal-hero',
          orbA: 'bg-minimal-orb/70',
          orbB: 'bg-minimal-orb/90',
          avatarBg: 'bg-minimal-primary text-white border-minimal-bg',
          headingFont: 'font-sans',
          taglineText: 'text-minimal-primary',
          mutedText: 'text-[#666666]',
          card: 'bg-white border-minimal-border shadow-card',
          secBtn: 'bg-white border-[#E2E2E2] text-minimal-primary hover:bg-[#F1F1EF]',
          ctaBtn: 'bg-minimal-primary hover:bg-minimal-primary-hover text-white',
          aboutLabel: 'text-[#666666]',
          footerText: 'text-[#666666]',
        }

  const handleShare = async () => {
    if (isDraftPreview && !shareUrl) {
      setShareToast('Publish your store first to get a shareable link.')
      setTimeout(() => setShareToast(''), 3000)
      return
    }
    const targetUrl =
      shareUrl || (typeof window !== 'undefined' ? window.location.href : 'https://storekit.ai')
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: store.displayName,
          text: `${store.displayName} — ${store.tagline}`,
          url: targetUrl,
        })
        return
      } catch {
        // User cancelled or share unsupported; fall back to copy + WhatsApp
      }
    }
    try {
      await navigator.clipboard.writeText(targetUrl)
    } catch {
      // Ignore clipboard failures
    }
    setShareToast('Link copied to clipboard')
    setShareFallbackOpen(true)
    setTimeout(() => setShareToast(''), 3000)
  }

  const startEditProfile = () => {
    setProfileDraft({ displayName: store.displayName, tagline: store.tagline })
    setEditingBlock('profile')
  }

  const saveProfile = () => {
    if (!onChangeStore) return
    onChangeStore({
      ...store,
      displayName: profileDraft.displayName.trim() || store.displayName,
      tagline: profileDraft.tagline.trim().slice(0, 60) || store.tagline,
    })
    setEditingBlock(null)
  }

  const startEditBio = () => {
    setBioDraft(store.bio)
    setEditingBlock('bio')
  }

  const saveBio = () => {
    if (!onChangeStore) return
    const nextBio = bioDraft.trim().slice(0, 200)
    if (nextBio.length < 10) return
    onChangeStore({ ...store, bio: nextBio })
    setEditingBlock(null)
  }

  const startEditProduct = (product: Product) => {
    setProductDraft({ ...product })
    setEditingBlock(`product:${product.id}`)
  }

  const saveProduct = () => {
    if (!onChangeStore || !productDraft) return
    const cleanPrice = Math.max(49, Math.min(25000, Math.round(Number(productDraft.priceINR) || 199)))
    const nextProducts = store.products.map((p) =>
      p.id === productDraft.id
        ? {
            ...productDraft,
            title: productDraft.title.trim().slice(0, 70) || p.title,
            description: productDraft.description.trim().slice(0, 300) || p.description,
            ctaLabel: productDraft.ctaLabel.trim().slice(0, 16) || 'Buy now',
            priceINR: cleanPrice,
          }
        : p
    )
    onChangeStore({ ...store, products: nextProducts })
    setEditingBlock(null)
    setProductDraft(null)
  }

  const deleteProduct = (id: string) => {
    if (!onChangeStore || store.products.length <= 2) return
    onChangeStore({
      ...store,
      products: store.products.filter((p) => p.id !== id),
    })
    setEditingBlock(null)
  }

  const addProduct = () => {
    if (!onChangeStore || store.products.length >= 4) return
    const newId = `prod-${Date.now().toString().slice(-4)}`
    const newProd: Product = {
      id: newId,
      title: 'New Digital Guide',
      format: 'pdf_guide',
      formatLabel: 'PDF',
      priceINR: 199,
      priceRationale: 'Accessible entry product for your followers.',
      description: 'Practical checklist and step-by-step notes ready to download instantly.',
      ctaLabel: 'Buy now',
    }
    onChangeStore({
      ...store,
      products: [...store.products, newProd],
    })
    setProductDraft(newProd)
    setEditingBlock(`product:${newId}`)
  }

  const handleRegenerateBioHint = async (hint: string) => {
    if (!onRegenerateTarget) return
    await onRegenerateTarget('bio', hint)
    setEditingBlock(null)
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Check out ${store.displayName}'s storefront: ${
      shareUrl || (typeof window !== 'undefined' ? window.location.href : '')
    }`
  )}`

  const gridColsClass = forceMobileLayout
    ? 'grid-cols-1'
    : store.products.length === 3
    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
    : 'grid-cols-1 md:grid-cols-2'

  return (
    <div
      className={cn(
        'w-full min-h-full flex flex-col justify-between transition-colors',
        palette.pageBg
      )}
    >
      <div>
        {/* Full-bleed decorative hero banner */}
        <div
          className={cn(
            'relative overflow-hidden',
            forceMobileLayout ? 'h-24' : 'h-24 md:h-28 lg:h-36',
            palette.heroBg
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              'absolute -bottom-10 left-[12%] w-32 h-32 rounded-full',
              palette.orbA
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              'absolute -top-6 right-[8%] w-40 h-40 rounded-full',
              palette.orbB
            )}
          />
          {exampleLabel && (
            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/85 text-app-ink text-[11px] font-semibold shadow-xs">
              Example
            </span>
          )}
        </div>

        {/* Main Content Container */}
        <div
          className={cn(
            'mx-auto w-full px-4 pb-10',
            forceMobileLayout ? 'max-w-[440px]' : 'max-w-[480px] md:max-w-3xl lg:max-w-5xl md:px-6'
          )}
        >
          {/* HERO PROFILE BLOCK */}
          {isInlineEdit && editingBlock === 'profile' ? (
            <div className="-mt-8 mb-5 rounded-2xl border-[1.5px] border-app-primary bg-white p-4 text-app-ink shadow-card space-y-3 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-app-primary">
                  EDITING PROFILE
                </span>
                <span className="text-[11px] text-app-muted">
                  {profileDraft.tagline.length}/60
                </span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[12px] font-medium text-app-muted mb-1">
                    Display name
                  </label>
                  <input
                    type="text"
                    maxLength={48}
                    value={profileDraft.displayName}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, displayName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-app-border px-3 py-2 text-[15px] text-app-ink bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-app-muted mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={profileDraft.tagline}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, tagline: e.target.value }))
                    }
                    className="w-full rounded-xl border border-app-border px-3 py-2 text-[15px] text-app-ink bg-white"
                  />
                </div>
              </div>
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingBlock(null)}
                  className="flex-1 min-h-[44px] rounded-xl border border-app-border bg-white text-app-ink text-[14px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveProfile}
                  className="flex-1 min-h-[44px] rounded-xl bg-app-primary text-white text-[14px] font-semibold"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'relative -mt-11 mb-5',
                isInlineEdit &&
                  'rounded-2xl border border-dashed border-[#C7BFB3] p-4 bg-white/30',
                !forceMobileLayout &&
                  !isInlineEdit &&
                  'lg:flex lg:items-end lg:justify-between lg:gap-6 lg:-mt-12 lg:mb-8'
              )}
            >
              {isInlineEdit && (
                <button
                  type="button"
                  onClick={startEditProfile}
                  aria-label="Edit profile"
                  className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white border border-app-border text-app-ink flex items-center justify-center shadow-xs hover:bg-app-sand/50"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              )}

              <div
                className={cn(
                  'flex flex-col items-center text-center',
                  !forceMobileLayout &&
                    !isInlineEdit &&
                    'lg:flex-row lg:items-end lg:text-left lg:gap-5'
                )}
              >
                {/* Avatar Circle */}
                <div
                  className={cn(
                    'w-[84px] h-[84px] rounded-full border-4 flex items-center justify-center text-[24px] font-bold shrink-0 shadow-xs',
                    palette.avatarBg,
                    palette.headingFont
                  )}
                >
                  {getInitials(store.displayName)}
                </div>

                <div className="mt-3 lg:mt-0 lg:pt-14 lg:pb-1 min-w-0">
                  <h1
                    className={cn(
                      'fluid-store-name font-bold tracking-tight break-words',
                      palette.headingFont
                    )}
                  >
                    {store.displayName}
                  </h1>
                  <p className={cn('text-[14.5px] font-semibold mt-0.5', palette.taglineText)}>
                    {store.tagline}
                  </p>
                  {cleanHandle && (
                    <p className={cn('text-[13px] mt-0.5', palette.mutedText)}>
                      @{cleanHandle}
                    </p>
                  )}
                </div>
              </div>

              {/* Instagram + Share buttons (hidden in inline-edit header to match 03-edit-inline) */}
              {!isInlineEdit && (
                <div
                  className={cn(
                    'mt-4 flex items-center justify-center gap-2.5',
                    !forceMobileLayout && 'lg:mt-0 lg:pt-14 lg:shrink-0 lg:pb-1'
                  )}
                >
                  {cleanHandle && (
                    <a
                      href={`https://instagram.com/${cleanHandle}`}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        'flex-1 lg:flex-none min-h-[44px] px-4 rounded-xl border text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors',
                        palette.secBtn
                      )}
                    >
                      <InstagramIcon className="w-4 h-4 shrink-0" />
                      <span>Instagram</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleShare}
                    className={cn(
                      'flex-1 lg:flex-none min-h-[44px] px-4 rounded-xl border text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors',
                      palette.secBtn
                    )}
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>Share</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Share Toast / WhatsApp quick share */}
          {(shareToast || shareFallbackOpen) && !isInlineEdit && (
            <div className="mb-4 rounded-xl bg-white border border-app-border text-app-ink px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] shadow-card">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-app-primary" />
                {shareToast || 'Link copied to clipboard'}
              </span>
              {shareFallbackOpen && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-app-primary font-semibold hover:underline min-h-[44px] inline-flex items-center"
                >
                  Share on WhatsApp →
                </a>
              )}
            </div>
          )}

          {/* ABOUT ME + PRODUCTS LAYOUT (lg+: side-by-side or stacked cleanly) */}
          <div
            className={cn(
              'space-y-6',
              !forceMobileLayout && !isInlineEdit && 'lg:grid lg:grid-cols-12 lg:gap-8 lg:space-y-0 lg:items-start'
            )}
          >
            {/* ABOUT ME CARD */}
            <div className={cn(!forceMobileLayout && !isInlineEdit && 'lg:col-span-4')}>
              {isInlineEdit && editingBlock === 'bio' ? (
                <div className="rounded-2xl border-[1.5px] border-app-primary bg-white p-4 text-app-ink shadow-card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-app-primary">
                      EDITING BIO
                    </span>
                    <span className="text-[11px] text-app-muted tabular-nums">
                      {bioDraft.length}/200
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={200}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    aria-label="Edit bio"
                    className="w-full rounded-xl border border-app-border p-3 text-[15px] text-app-ink leading-relaxed bg-white"
                  />
                  <div className="flex flex-wrap gap-2">
                    {['Shorter', 'Friendlier', 'More Hindi'].map((hint) => (
                      <button
                        key={hint}
                        type="button"
                        disabled={regeneratingTarget === 'bio'}
                        onClick={() => handleRegenerateBioHint(hint)}
                        className="min-h-[44px] px-3.5 rounded-full border border-app-border bg-app-bg hover:bg-app-sand text-[13px] font-medium text-app-ink inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {hint === 'Shorter' && <Sparkles className="w-3.5 h-3.5 text-app-accent" />}
                        <span>{hint}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingBlock(null)}
                      className="flex-1 min-h-[44px] rounded-xl border border-app-border bg-white text-app-ink text-[14px] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveBio}
                      className="flex-1 min-h-[44px] rounded-xl bg-app-primary text-white text-[14px] font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    'relative rounded-2xl border p-4 sm:p-5',
                    palette.card,
                    isInlineEdit && 'border-dashed border-[#C7BFB3]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div
                      className={cn(
                        'text-[11px] font-bold uppercase tracking-wider',
                        palette.aboutLabel
                      )}
                    >
                      ABOUT ME
                    </div>
                    {isInlineEdit && (
                      <div className="flex items-center gap-1 -my-2 -mr-2">
                        <button
                          type="button"
                          onClick={startEditBio}
                          aria-label="Edit bio"
                          className="w-11 h-11 rounded-full flex items-center justify-center text-app-muted hover:text-app-ink"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={regeneratingTarget === 'bio'}
                          onClick={() => onRegenerateTarget?.('bio')}
                          aria-label="Regenerate bio"
                          className="w-11 h-11 rounded-full flex items-center justify-center text-app-primary hover:bg-app-primary-soft disabled:opacity-50"
                        >
                          {regeneratingTarget === 'bio' ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-[14.5px] leading-relaxed">{store.bio}</p>
                </div>
              )}
            </div>

            {/* MY PRODUCTS SECTION */}
            <div className={cn(!forceMobileLayout && !isInlineEdit && 'lg:col-span-8')}>
              <h2
                className={cn(
                  'text-[22px] font-bold tracking-tight mb-3.5',
                  palette.headingFont
                )}
              >
                My products
              </h2>

              <div className={cn('grid gap-4', gridColsClass)}>
                {store.products.map((product) => {
                  const isEditingThis =
                    isInlineEdit && editingBlock === `product:${product.id}` && productDraft

                  if (isEditingThis && productDraft) {
                    const range = getSuggestedRange(productDraft.format)
                    return (
                      <div
                        key={product.id}
                        className="rounded-2xl border-[1.5px] border-app-primary bg-white p-4 text-app-ink shadow-card space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-app-primary">
                            EDITING PRODUCT
                          </span>
                          {store.products.length > 2 && (
                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              aria-label="Delete product"
                              className="min-h-[44px] px-2.5 text-[12px] font-medium text-red-600 inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-app-muted mb-1.5">
                            Format
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {PRODUCT_FORMATS.map((fmt) => {
                              const active = productDraft.format === fmt
                              return (
                                <button
                                  key={fmt}
                                  type="button"
                                  onClick={() =>
                                    setProductDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            format: fmt as ProductFormat,
                                            formatLabel: FORMAT_PRICE_BANDS[fmt].label,
                                          }
                                        : d
                                    )
                                  }
                                  className={cn(
                                    'min-h-[36px] px-3 rounded-full text-[12.5px] font-medium border',
                                    active
                                      ? 'bg-app-primary-soft border-app-primary text-app-primary'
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
                          <label className="block text-[12px] font-medium text-app-muted mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            maxLength={70}
                            value={productDraft.title}
                            onChange={(e) =>
                              setProductDraft((d) => (d ? { ...d, title: e.target.value } : d))
                            }
                            className="w-full rounded-xl border border-app-border px-3 py-2 text-[15px] bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[12px] font-medium text-app-muted mb-1">
                              Price
                            </label>
                            <div className="flex items-center rounded-xl border border-app-border px-3 bg-white">
                              <span className="text-app-muted mr-1.5">₹</span>
                              <input
                                type="number"
                                min={49}
                                max={25000}
                                value={productDraft.priceINR}
                                onChange={(e) =>
                                  setProductDraft((d) =>
                                    d ? { ...d, priceINR: Number(e.target.value) } : d
                                  )
                                }
                                className="w-full py-2 text-[15px] bg-transparent focus:outline-none"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[12px] font-medium text-app-muted mb-1">
                              Button text
                            </label>
                            <input
                              type="text"
                              maxLength={16}
                              value={productDraft.ctaLabel}
                              onChange={(e) =>
                                setProductDraft((d) =>
                                  d ? { ...d, ctaLabel: e.target.value } : d
                                )
                              }
                              className="w-full rounded-xl border border-app-border px-3 py-2 text-[15px] bg-white"
                            />
                          </div>
                        </div>
                        <p className="text-[12px] text-app-muted">
                          AI-suggested range for this format: {range.label}
                        </p>

                        <div>
                          <label className="block text-[12px] font-medium text-app-muted mb-1">
                            Description
                          </label>
                          <textarea
                            rows={3}
                            maxLength={300}
                            value={productDraft.description}
                            onChange={(e) =>
                              setProductDraft((d) =>
                                d ? { ...d, description: e.target.value } : d
                              )
                            }
                            className="w-full rounded-xl border border-app-border p-3 text-[15px] bg-white"
                          />
                        </div>

                        <div className="flex gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBlock(null)
                              setProductDraft(null)
                            }}
                            className="flex-1 min-h-[44px] rounded-xl border border-app-border bg-white text-app-ink text-[14px] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveProduct}
                            className="flex-1 min-h-[44px] rounded-xl bg-app-primary text-white text-[14px] font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )
                  }

                  const isRegenThis = regeneratingTarget === `product:${product.id}`
                  return (
                    <article
                      key={product.id}
                      className={cn(
                        'rounded-2xl border p-4 sm:p-5 flex flex-col justify-between h-full transition-transform hover-lift',
                        palette.card,
                        isInlineEdit && 'border-dashed border-[#C7BFB3]'
                      )}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <FormatBadge
                            format={product.format}
                            label={product.formatLabel}
                            theme={theme}
                          />

                          {isInlineEdit && (
                            <div className="flex items-center gap-1 -my-2 -mr-2">
                              <button
                                type="button"
                                onClick={() => startEditProduct(product)}
                                aria-label={`Edit ${product.title}`}
                                className="w-11 h-11 rounded-full flex items-center justify-center text-app-muted hover:text-app-ink"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={isRegenThis}
                                onClick={() => onRegenerateTarget?.(`product:${product.id}`)}
                                aria-label={`Regenerate ${product.title}`}
                                className="w-11 h-11 rounded-full flex items-center justify-center text-app-primary hover:bg-app-primary-soft disabled:opacity-50"
                              >
                                {isRegenThis ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <RefreshCw className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        <h3 className="text-[18px] font-bold leading-snug line-clamp-2 break-words">
                          {product.title}
                        </h3>
                        <p
                          className={cn(
                            'text-[13.5px] leading-relaxed mt-1.5 line-clamp-4 break-words',
                            palette.mutedText
                          )}
                        >
                          {product.description}
                        </p>
                      </div>

                      <div className="pt-5 flex items-center justify-between gap-3">
                        <div className="text-[20px] font-bold tabular-nums">
                          {formatINR(product.priceINR)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onProductClick?.(product)}
                          className={cn(
                            'min-h-[44px] px-5 rounded-xl text-[14px] font-semibold transition-colors shrink-0',
                            palette.ctaBtn
                          )}
                        >
                          {product.ctaLabel}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>

              {isInlineEdit && store.products.length < 4 && (
                <button
                  type="button"
                  onClick={addProduct}
                  className="mt-4 w-full min-h-[44px] rounded-2xl border border-dashed border-[#C7BFB3] bg-white/70 hover:bg-white text-app-primary text-[14px] font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add product
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer (NO "Secure checkout · UPI, cards & netbanking") */}
      <footer className="border-t border-black/5 py-5 text-center">
        <p className={cn('text-[12.5px]', palette.footerText)}>
          Made with <span className="font-semibold">StoreKit AI</span>
        </p>
      </footer>
    </div>
  )
}
