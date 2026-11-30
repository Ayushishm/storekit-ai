'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { BrandHeader } from '@/components/BrandHeader'
import type { StoreLanguage } from '@/lib/schema'
import { cn } from '@/lib/utils'

interface GeneratingScreenProps {
  language: StoreLanguage
  niches: string[]
  isComplete: boolean
  onCancel: () => void
}

export function GeneratingScreen({
  language,
  niches,
  isComplete,
  onCancel,
}: GeneratingScreenProps) {
  const [activeStep, setActiveStep] = useState(1)

  useEffect(() => {
    const t1 = setTimeout(() => setActiveStep((s) => Math.max(s, 2)), 1100)
    const t2 = setTimeout(() => setActiveStep((s) => Math.max(s, 3)), 2300)
    const t3 = setTimeout(() => setActiveStep((s) => Math.max(s, 4)), 4000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [])

  const languageSubtitle =
    language === 'Hinglish'
      ? 'Hinglish mein likh rahe hain…'
      : language === 'Hindi'
      ? 'Hindi mein likh rahe hain…'
      : 'Writing in clean, warm English…'

  const steps = [
    {
      num: 1,
      title: 'Reading your description',
      sub: niches.length > 0 ? `Niche: ${niches.join(', ')}` : 'Finding your core offers',
    },
    {
      num: 2,
      title: 'Matching your tone',
      sub: 'Friendly, creator-first voice',
    },
    {
      num: 3,
      title: 'Writing bio & product cards',
      sub: languageSubtitle,
    },
    {
      num: 4,
      title: 'Suggesting prices & design',
      sub: 'In INR, based on your niche',
    },
  ]

  const progressPct = isComplete
    ? 100
    : activeStep === 1
    ? 22
    : activeStep === 2
    ? 48
    : activeStep === 3
    ? 72
    : 88

  const skeletonPreview = (
    <div className="rounded-2xl border border-app-border bg-white overflow-hidden shadow-card">
      <div className="h-16 bg-warm-hero/75" />
      <div className="px-5 pb-5">
        <div className="w-16 h-16 -mt-8 rounded-full bg-[#E5DDD0] border-4 border-white" />
        <div className="mt-3 h-3.5 w-40 rounded-full bg-[#E5DDD0] animate-pulse" />
        <div className="mt-2 h-3 w-56 rounded-full bg-[#EFEAE0] animate-pulse" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="h-16 rounded-xl bg-[#F4EFE6] animate-pulse" />
          <div className="h-16 rounded-xl bg-[#F4EFE6] animate-pulse" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-[100dvh] bg-app-bg flex flex-col justify-center px-4 py-6">
      <div className="w-full max-w-lg lg:max-w-4xl mx-auto">
        <BrandHeader
          rightSlot={
            <span className="text-[13px] font-medium text-app-muted tabular-nums">
              Step {activeStep} of 4
            </span>
          }
        />

        <div className="mt-6 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
          {/* Skeleton Preview (top on mobile/tablet, left on desktop) */}
          <div className="lg:col-span-5 mb-6 lg:mb-0">{skeletonPreview}</div>

          {/* Progress + 4 Steps */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="fluid-h1 font-bold text-app-ink tracking-tight">
                Building your store…
              </h1>
              <p className="text-[15px] text-app-muted mt-1">
                Usually done in under a minute. Keep this screen open.
              </p>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full rounded-full bg-[#E5DFD5] overflow-hidden">
              <div
                className="h-full bg-app-primary rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-3">
              {steps.map((step) => {
                const done = isComplete || step.num < activeStep
                const active = !isComplete && step.num === activeStep

                return (
                  <div
                    key={step.num}
                    className={cn(
                      'flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-colors',
                      active
                        ? 'bg-white border-[1.5px] border-app-primary shadow-card'
                        : 'border border-transparent'
                    )}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold',
                        done
                          ? 'bg-app-primary text-white'
                          : active
                          ? 'bg-app-primary-soft text-app-primary'
                          : 'bg-app-sand text-app-muted border border-app-border'
                      )}
                    >
                      {done ? (
                        <Check className="w-4 h-4" />
                      ) : active ? (
                        <span className="w-4 h-4 rounded-full border-2 border-app-primary border-t-transparent animate-spin" />
                      ) : (
                        step.num
                      )}
                    </div>

                    <div className="min-w-0">
                      <div
                        className={cn(
                          'text-[15px] font-semibold',
                          done || active ? 'text-app-ink' : 'text-app-muted'
                        )}
                      >
                        {step.title}
                      </div>
                      <div
                        className={cn(
                          'text-[13px] mt-0.5',
                          active ? 'text-app-primary font-medium' : 'text-app-muted'
                        )}
                      >
                        {step.sub}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="pt-2 text-center lg:text-left">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-6 rounded-xl text-[14.5px] font-semibold text-app-muted hover:text-app-ink"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
