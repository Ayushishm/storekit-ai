'use client'

import { useEffect, useRef, useState } from 'react'
import { InputScreen } from '@/components/InputScreen'
import { GeneratingScreen } from '@/components/GeneratingScreen'
import { EditStoreScreen } from '@/components/EditStoreScreen'
import { PublishedSuccessModal } from '@/components/PublishedSuccessModal'
import type { Product, StoreLanguage, Storefront, ThemeId } from '@/lib/schema'

const DRAFT_STORAGE_KEY = 'storekit_draft_v1'

interface PersistedDraft {
  phase: 'input' | 'edit'
  description: string
  handle: string
  niches: string[]
  language: StoreLanguage
  theme: ThemeId
  store: Storefront | null
  publishedSlug: string | null
  editToken: string | null
}

function loadDraft(): PersistedDraft | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PersistedDraft
  } catch {
    return null
  }
}

export function StoreBuilderApp() {
  const [hydrated, setHydrated] = useState(false)
  const [phase, setPhase] = useState<'input' | 'generating' | 'edit'>('input')

  const [description, setDescription] = useState('')
  const [handle, setHandle] = useState('')
  const [niches, setNiches] = useState<string[]>([])
  const [language, setLanguage] = useState<StoreLanguage>('English')

  const [theme, setTheme] = useState<ThemeId>('warm')
  const [store, setStore] = useState<Storefront | null>(null)
  const [history, setHistory] = useState<Array<{ store: Storefront; theme: ThemeId }>>([])

  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved')
  const [highlightNiches, setHighlightNiches] = useState(false)
  const [nudgeMessage, setNudgeMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [aiEditError, setAiEditError] = useState<string | null>(null)

  const [genComplete, setGenComplete] = useState(false)
  const [regeneratingTarget, setRegeneratingTarget] = useState<string | null>(null)

  const [publishedSlug, setPublishedSlug] = useState<string | null>(null)
  const [editToken, setEditToken] = useState<string | null>(null)
  const [publishedPersisted, setPublishedPersisted] = useState<boolean>(true)
  const [publishing, setPublishing] = useState(false)
  const [successModalOpen, setSuccessModalOpen] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restore draft on mount
  useEffect(() => {
    const saved = loadDraft()
    if (saved) {
      setDescription(saved.description || '')
      setHandle(saved.handle || '')
      setNiches(Array.isArray(saved.niches) ? saved.niches.slice(0, 2) : [])
      setLanguage(saved.language || 'English')
      setTheme(saved.theme || 'warm')
      setStore(saved.store || null)
      setPublishedSlug(saved.publishedSlug || null)
      setEditToken(saved.editToken || null)
      if (saved.phase === 'edit' && saved.store) {
        setPhase('edit')
      }
    }
    setHydrated(true)
  }, [])

  // Autosave draft to localStorage
  useEffect(() => {
    if (!hydrated) return
    setSaveState('saving')
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      try {
        const payload: PersistedDraft = {
          phase: phase === 'edit' && store ? 'edit' : 'input',
          description,
          handle,
          niches,
          language,
          theme,
          store,
          publishedSlug,
          editToken,
        }
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload))
      } catch {
        // Ignore storage quota errors
      }
      setSaveState('saved')
    }, 250)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [hydrated, phase, description, handle, niches, language, theme, store, publishedSlug, editToken])

  const pushHistory = (prevStore: Storefront, prevTheme: ThemeId) => {
    setHistory((h) => [...h.slice(-9), { store: prevStore, theme: prevTheme }])
  }

  const handleToggleNiche = (niche: string) => {
    setHighlightNiches(false)
    setNudgeMessage(null)
    setNiches((prev) =>
      prev.includes(niche)
        ? prev.filter((n) => n !== niche)
        : prev.length < 2
        ? [...prev, niche]
        : prev
    )
  }

  const handleGenerate = async () => {
    setHighlightNiches(false)
    setNudgeMessage(null)
    setErrorMessage(null)

    // Client pre-check mirrors server pre-check so obvious empty/short input responds instantly
    const trimmed = description.trim()
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : []
    if (!trimmed || (words.length < 3 && niches.length === 0)) {
      setHighlightNiches(true)
      setNudgeMessage(
        'Tell us a bit more — add at least 3 words about what you sell or pick a niche below.'
      )
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setGenComplete(false)
    setPhase('generating')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          description: trimmed.slice(0, 500),
          handle,
          niches,
          language,
        }),
      })

      const data = await res.json().catch(() => ({
        status: 'error',
        message: 'Our AI is busy, your details are saved',
      }))

      if (controller.signal.aborted) return

      if (data.status === 'need_more_info') {
        setPhase('input')
        setHighlightNiches(Boolean(data.highlightNiches))
        setNudgeMessage(data.message)
        return
      }

      if (data.status === 'clarify') {
        setPhase('input')
        setNudgeMessage(data.question)
        return
      }

      if (data.status === 'invalid_handle') {
        setPhase('input')
        setNudgeMessage(data.message)
        return
      }

      if (!res.ok || data.status !== 'ok' || !data.store) {
        setPhase('input')
        setErrorMessage(data.message || 'Our AI is busy, your details are saved')
        return
      }

      setGenComplete(true)
      setTimeout(() => {
        setStore(data.store as Storefront)
        setHistory([])
        setPublishedSlug(null)
        setEditToken(null)
        setPhase('edit')
      }, 350)
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setPhase('input')
        return
      }
      setPhase('input')
      setErrorMessage('Our AI is busy, your details are saved')
    }
  }

  const handleCancelGenerate = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setPhase('input')
  }

  const handleChangeStore = (nextStore: Storefront) => {
    if (store) pushHistory(store, theme)
    setStore(nextStore)
  }

  const handleChangeTheme = (nextTheme: ThemeId) => {
    if (store) pushHistory(store, theme)
    setTheme(nextTheme)
  }

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev
      const last = prev[prev.length - 1]
      setStore(last.store)
      setTheme(last.theme)
      return prev.slice(0, -1)
    })
  }

  const handleRegenerateTarget = async (target: string, hint?: string) => {
    if (!store) return
    setAiEditError(null)
    setRegeneratingTarget(target)

    try {
      const res = await fetch('/api/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store,
          target,
          hint,
          language,
        }),
      })
      const data = await res.json().catch(() => ({
        status: 'error',
        message: 'Our AI is busy, your details are saved',
      }))

      if (!res.ok || data.status !== 'ok' || !data.patch) {
        setAiEditError(data.message || 'Our AI is busy, your details are saved')
        return
      }

      pushHistory(store, theme)

      if (target === 'all') {
        setStore(data.patch as Storefront)
      } else if (target === 'bio' && data.patch.bio) {
        setStore({ ...store, bio: data.patch.bio })
      } else if (target === 'tagline' && data.patch.tagline) {
        setStore({ ...store, tagline: data.patch.tagline })
      } else if (target.startsWith('product:') && data.patch.product) {
        const updatedProduct = data.patch.product as Product
        setStore({
          ...store,
          products: store.products.map((p) =>
            p.id === updatedProduct.id ? updatedProduct : p
          ),
        })
      }
    } catch {
      setAiEditError('Our AI is busy, your details are saved')
    } finally {
      setRegeneratingTarget(null)
    }
  }

  const handlePublish = async () => {
    if (!store || publishing) return
    setPublishing(true)
    setAiEditError(null)
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store,
          theme,
          handle,
          language,
          slug: publishedSlug || undefined,
          editToken: editToken || undefined,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.slug) {
        setAiEditError(data?.error || 'Could not publish right now. Please try again.')
        return
      }
      setPublishedSlug(data.slug)
      setEditToken(data.editToken)
      setPublishedPersisted(Boolean(data.persisted))
      try {
        window.localStorage.setItem(
          `storekit_published_${data.slug}`,
          JSON.stringify({ slug: data.slug, theme, store, handle, language })
        )
      } catch {
        // Ignore storage errors
      }
      setSuccessModalOpen(true)
    } catch {
      setAiEditError('Could not publish right now. Please try again.')
    } finally {
      setPublishing(false)
    }
  }

  if (phase === 'generating') {
    return (
      <GeneratingScreen
        language={language}
        niches={niches}
        isComplete={genComplete}
        onCancel={handleCancelGenerate}
      />
    )
  }

  if (phase === 'edit' && store) {
    return (
      <>
        <EditStoreScreen
          store={store}
          theme={theme}
          handle={handle}
          language={language}
          saveState={saveState}
          canUndo={history.length > 0}
          publishedSlug={publishedSlug}
          publishing={publishing}
          regeneratingTarget={regeneratingTarget}
          aiError={aiEditError}
          onBack={() => setPhase('input')}
          onUndo={handleUndo}
          onChangeTheme={handleChangeTheme}
          onChangeStore={handleChangeStore}
          onRegenerateTarget={handleRegenerateTarget}
          onPublish={handlePublish}
          onDismissError={() => setAiEditError(null)}
        />
        <PublishedSuccessModal
          open={successModalOpen}
          slug={publishedSlug}
          persisted={publishedPersisted}
          onClose={() => setSuccessModalOpen(false)}
        />
      </>
    )
  }

  return (
    <InputScreen
      description={description}
      handle={handle}
      niches={niches}
      language={language}
      highlightNiches={highlightNiches}
      nudgeMessage={nudgeMessage}
      errorMessage={errorMessage}
      onChangeDescription={(val) => {
        setDescription(val)
        setHighlightNiches(false)
        setNudgeMessage(null)
        setErrorMessage(null)
      }}
      onChangeHandle={(val) => setHandle(val)}
      onToggleNiche={handleToggleNiche}
      onChangeLanguage={(lang) => setLanguage(lang)}
      onSubmit={handleGenerate}
    />
  )
}
