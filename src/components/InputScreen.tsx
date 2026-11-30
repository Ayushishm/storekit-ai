'use client'

import { Check, RotateCw, Sparkles, AlertCircle } from 'lucide-react'
import { InstagramIcon } from '@/components/InstagramIcon'
import { BrandHeader } from '@/components/BrandHeader'
import { StorefrontRenderer } from '@/components/StorefrontRenderer'
import { EXAMPLE_STOREFRONT } from '@/lib/sampleStore'
import {
  LANGUAGES,
  NICHES,
  cleanInstagramHandle,
  type StoreLanguage,
} from '@/lib/schema'
import { cn } from '@/lib/utils'

interface InputScreenProps {
  description: string
  handle: string
  niches: string[]
  language: StoreLanguage
  highlightNiches?: boolean
  nudgeMessage?: string | null
  errorMessage?: string | null
  onChangeDescription: (val: string) => void
  onChangeHandle: (val: string) => void
  onToggleNiche: (niche: string) => void
  onChangeLanguage: (lang: StoreLanguage) => void
  onSubmit: () => void
}

const VALUE_POINTS = [
  'Ready in under a minute',
  'Prices suited to Indian buyers',
  'Edit everything before publishing',
]

export function InputScreen({
  description,
  handle,
  niches,
  language,
  highlightNiches = false,
  nudgeMessage = null,
  errorMessage = null,
  onChangeDescription,
  onChangeHandle,
  onToggleNiche,
  onChangeLanguage,
  onSubmit,
}: InputScreenProps) {
  const handleCheck = cleanInstagramHandle(handle)

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <div className="min-h-[100dvh] bg-app-bg flex flex-col">
      <div className="w-full max-w-xl lg:max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-8 flex-1 flex flex-col justify-center">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-6 lg:max-w-lg w-full mx-auto">
            <div className="md:bg-white md:border md:border-app-border md:rounded-2xl md:p-6 md:shadow-card lg:bg-transparent lg:border-0 lg:p-0 lg:shadow-none">
              <BrandHeader />

              <div className="mt-6">
                <h1 className="fluid-h1 font-bold text-app-ink tracking-tight">
                  Tell us what you sell
                </h1>
                <p className="text-[15px] text-app-muted mt-1.5 leading-relaxed">
                  Write it like you&apos;d explain it to a friend. We&apos;ll turn it into a store
                  you can share.
                </p>
              </div>

              {nudgeMessage && (
                <div
                  role="status"
                  className="mt-4 rounded-xl bg-app-primary-soft border border-app-primary/30 px-4 py-3 text-[14px] text-app-primary font-medium flex items-start gap-2.5"
                >
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{nudgeMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[14px] text-amber-900 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span className="font-medium">{errorMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onSubmit}
                    className="min-h-[44px] px-3 rounded-lg bg-white border border-amber-300 text-amber-900 text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="mt-5 space-y-5">
                {/* Description textarea */}
                <div>
                  <label
                    htmlFor="creator-description"
                    className="block text-[14px] font-semibold text-app-ink mb-2"
                  >
                    What do you create or sell?
                  </label>
                  <textarea
                    id="creator-description"
                    rows={5}
                    maxLength={500}
                    value={description}
                    onChange={(e) => onChangeDescription(e.target.value.slice(0, 500))}
                    placeholder="e.g. I share UPSC prep tips. I make study planners, a Notion revision dashboard, an answer-writing course, and 1:1 strategy calls."
                    className="w-full rounded-2xl border border-app-border bg-white p-4 text-[16px] leading-relaxed text-app-ink placeholder:text-app-subtle focus:border-app-primary focus:outline-none shadow-card resize-y"
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[12.5px] text-app-muted">
                    <span>Mention products, prices if you know them</span>
                    <span className="tabular-nums shrink-0">{description.length}/500</span>
                  </div>
                </div>

                {/* Instagram handle */}
                <div>
                  <label
                    htmlFor="instagram-handle"
                    className="block text-[14px] font-semibold text-app-ink mb-2"
                  >
                    Instagram handle <span className="font-normal text-app-muted">(optional)</span>
                  </label>
                  <div
                    className={cn(
                      'flex items-center rounded-2xl border bg-white px-4 min-h-[48px] shadow-card',
                      !handleCheck.valid ? 'border-red-400' : 'border-app-border focus-within:border-app-primary'
                    )}
                  >
                    <InstagramIcon className="w-[18px] h-[18px] text-app-muted shrink-0 mr-2.5" />
                    <span className="text-app-muted text-[16px] mr-1">@</span>
                    <input
                      id="instagram-handle"
                      type="text"
                      value={handle}
                      onChange={(e) => onChangeHandle(e.target.value.replace(/^@+/, ''))}
                      placeholder="ankita.plans"
                      className="w-full bg-transparent text-[16px] text-app-ink placeholder:text-app-subtle focus:outline-none py-2.5"
                    />
                  </div>
                  {!handleCheck.valid ? (
                    <p className="mt-1.5 text-[12.5px] text-red-600 font-medium">
                      {handleCheck.error}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[12.5px] text-app-muted">
                      Optional. Shown on your store as a link.
                    </p>
                  )}
                </div>

                {/* Niche chips */}
                <div
                  className={cn(
                    'rounded-2xl transition-colors',
                    highlightNiches && 'p-3 -mx-3 bg-app-primary-soft/60 ring-1 ring-app-primary/40'
                  )}
                >
                  <div className="flex items-baseline justify-between mb-2.5">
                    <span className="text-[14px] font-semibold text-app-ink">
                      Your niche <span className="font-normal text-app-muted">· pick up to 2</span>
                    </span>
                    {highlightNiches && (
                      <span className="text-[12px] font-semibold text-app-primary">
                        Pick 1–2 niches
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {NICHES.map((niche) => {
                      const selected = niches.includes(niche)
                      const disabled = !selected && niches.length >= 2
                      return (
                        <button
                          key={niche}
                          type="button"
                          disabled={disabled}
                          onClick={() => onToggleNiche(niche)}
                          className={cn(
                            'min-h-[44px] px-4 rounded-full text-[14px] font-medium border inline-flex items-center gap-1.5 transition-colors',
                            selected
                              ? 'bg-app-primary-soft border-[1.5px] border-app-primary text-app-primary font-semibold'
                              : 'bg-white border-app-border text-app-ink hover:bg-app-sand/50 disabled:opacity-45'
                          )}
                        >
                          {selected && <Check className="w-4 h-4 shrink-0" />}
                          <span>{niche}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Store language */}
                <div>
                  <div className="text-[14px] font-semibold text-app-ink mb-2.5">
                    Store language
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.map((lang) => {
                      const selected = language === lang
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => onChangeLanguage(lang)}
                          className={cn(
                            'min-h-[44px] px-4 rounded-full text-[14px] font-medium border inline-flex items-center gap-1.5 transition-colors',
                            selected
                              ? 'bg-app-primary-soft border-[1.5px] border-app-primary text-app-primary font-semibold'
                              : 'bg-white border-app-border text-app-ink hover:bg-app-sand/50'
                          )}
                        >
                          {selected && <Check className="w-4 h-4 shrink-0" />}
                          <span>{lang}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Submit CTA */}
                <div className="pt-2 safe-bottom-bar">
                  <button
                    type="submit"
                    disabled={!handleCheck.valid}
                    className="w-full min-h-[52px] rounded-2xl bg-app-primary hover:bg-app-primary-hover text-white text-[16px] font-semibold inline-flex items-center justify-center gap-2 shadow-card transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-[18px] h-[18px]" />
                    <span>Generate my store</span>
                  </button>
                  <p className="text-center text-[13px] text-app-muted mt-2.5">
                    You can edit everything before publishing
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column (lg+ only): Static Non-Interactive Sample Storefront Preview + 3 Value Points */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-center">
            <div className="w-full max-w-[390px]">
              {/* 3 short value points */}
              <div className="mb-4 flex flex-wrap justify-center gap-2">
                {VALUE_POINTS.map((point) => (
                  <span
                    key={point}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-app-border text-[12.5px] font-medium text-app-ink shadow-card"
                  >
                    <Check className="w-3.5 h-3.5 text-app-primary shrink-0" />
                    {point}
                  </span>
                ))}
              </div>

              {/* Phone Frame */}
              <div
                aria-label="Example storefront preview"
                className="rounded-[2.25rem] border-[8px] border-[#1C1917] bg-warm-bg shadow-xl overflow-hidden pointer-events-none select-none"
              >
                <div className="max-h-[680px] overflow-hidden">
                  <StorefrontRenderer
                    store={EXAMPLE_STOREFRONT}
                    theme="warm"
                    handle="ankita.plans"
                    mode="public"
                    forceMobileLayout
                    exampleLabel
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
