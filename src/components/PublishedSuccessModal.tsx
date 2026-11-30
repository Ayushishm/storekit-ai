'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, ExternalLink, RefreshCw, Share2 } from 'lucide-react'
import { ResponsiveModal } from '@/components/ui/dialog'

interface StatsPayload {
  views: number
  totalClicks: number
  products: Array<{ id: string; title: string; clicks: number }>
}

export function PublishedSuccessModal({
  open,
  slug,
  persisted = true,
  onClose,
}: {
  open: boolean
  slug: string | null
  persisted?: boolean
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [stats, setStats] = useState<StatsPayload | null>(null)
  const [loadingStats, setLoadingStats] = useState(false)

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://storekit.ai'
  const publicPath = slug ? `/s/${slug}` : '/'
  const fullUrl = `${origin}${publicPath}`

  const fetchStats = async () => {
    if (!slug) return
    setLoadingStats(true)
    try {
      const res = await fetch(`/api/stats/${slug}`)
      if (res.ok) {
        const data = (await res.json()) as StatsPayload
        setStats(data)
      }
    } catch {
      // Ignore stats fetch failure
    } finally {
      setLoadingStats(false)
    }
  }

  useEffect(() => {
    if (open && slug) {
      fetchStats()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, slug])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Ignore clipboard failure
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Check out my new storefront: ${fullUrl}`
  )}`

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Your store is live!"
      fullScreenOnMobile
      maxWidthClass="md:max-w-md"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-app-primary-soft text-app-primary flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" />
          </div>
          <p className="text-[14.5px] text-app-muted leading-relaxed">
            Anyone with this link can view your products and click to register interest.
          </p>
        </div>

        {!persisted && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[12.5px] text-amber-900 leading-relaxed">
            <strong>Preview mode:</strong> Connect Upstash Redis (
            <code className="font-mono">UPSTASH_REDIS_REST_URL</code> &amp;{' '}
            <code className="font-mono">UPSTASH_REDIS_REST_TOKEN</code>) on Vercel so this link
            works across all devices and browsers.
          </div>
        )}

        {/* Public URL Box */}
        <div className="rounded-2xl border border-app-border bg-app-bg p-3.5 space-y-2.5">
          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-app-muted">
            Public store URL
          </div>
          <div className="text-[14px] font-bold text-app-ink break-all">{fullUrl}</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-h-[44px] rounded-xl border border-app-border bg-white text-app-ink text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-app-primary" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
            <a
              href={publicPath}
              target="_blank"
              rel="noreferrer"
              className="flex-1 min-h-[44px] rounded-xl bg-app-primary hover:bg-app-primary-hover text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <span>Open store</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full min-h-[44px] rounded-xl border border-app-border bg-white hover:bg-app-sand/50 text-app-ink text-[14px] font-semibold inline-flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4 text-app-primary" />
          Share on WhatsApp
        </a>

        {/* Live Store Stats */}
        <div className="rounded-2xl border border-app-border bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-bold uppercase tracking-wider text-app-muted">
              Live store activity
            </span>
            <button
              type="button"
              onClick={fetchStats}
              disabled={loadingStats}
              aria-label="Refresh stats"
              className="min-h-[36px] px-2.5 rounded-lg text-[12px] font-semibold text-app-primary inline-flex items-center gap-1 hover:bg-app-primary-soft"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-app-bg p-3">
              <div className="text-[12px] text-app-muted">Page views</div>
              <div className="text-[22px] font-bold text-app-ink tabular-nums mt-0.5">
                {stats?.views ?? 0}
              </div>
            </div>
            <div className="rounded-xl bg-app-bg p-3">
              <div className="text-[12px] text-app-muted">Product clicks</div>
              <div className="text-[22px] font-bold text-app-ink tabular-nums mt-0.5">
                {stats?.totalClicks ?? 0}
              </div>
            </div>
          </div>

          {stats?.products && stats.products.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-app-border/60">
              {stats.products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-[13px] text-app-ink"
                >
                  <span className="truncate pr-2">{p.title}</span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {p.clicks} clicks
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl text-[14px] font-semibold text-app-muted hover:text-app-ink"
        >
          Back to editor
        </button>
      </div>
    </ResponsiveModal>
  )
}
