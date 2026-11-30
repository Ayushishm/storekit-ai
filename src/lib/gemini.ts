import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import {
  RegenerateBioSchema,
  RegenerateProductSchema,
  RegenerateTaglineSchema,
  StorefrontSchema,
  type Product,
  type StoreLanguage,
  type Storefront,
} from './schema'
import {
  STORE_SYSTEM_PROMPT,
  buildGenerateUserPrompt,
  buildRegenerateSystemPrompt,
  buildRegenerateUserPrompt,
} from './prompts'
import { clampProductPrice, normalizeStorePricing } from './pricing'

const PRIMARY_FLASH_MODEL = 'gemini-3.8-flash'
const FALLBACK_LITE_MODEL = 'gemini-3.5-flash-lite'
const REQUEST_TIMEOUT_MS = 20000

export type GenerateOutcome =
  | { status: 'ok'; store: Storefront; modelUsed: string }
  | { status: 'need_more_info'; message: string; highlightNiches: boolean }
  | { status: 'clarify'; question: string; quality: 'too_vague' | 'gibberish' }
  | { status: 'error'; message: string; detail?: string }

export type RegenerateOutcome =
  | { status: 'ok'; patch: Partial<Storefront> & { product?: Product }; modelUsed: string }
  | { status: 'error'; message: string; detail?: string }

/**
 * Heuristic check for empty / too-short inputs before calling Gemini.
 */
export function precheckGenerateInput(description: string, niches: string[]): GenerateOutcome | null {
  const trimmed = description.trim()
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : []

  if (!trimmed || (words.length < 3 && niches.length === 0)) {
    return {
      status: 'need_more_info',
      highlightNiches: true,
      message:
        'Tell us a bit more — add at least 3 words about what you create or pick a niche below.',
    }
  }

  return null
}

function isModelRejectedError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message || err || '').toLowerCase()
  const status = (err as { status?: number })?.status
  return (
    status === 404 ||
    msg.includes('404') ||
    msg.includes('not found') ||
    msg.includes('is not supported for generatecontent')
  )
}

async function resolveAvailableFlashModels(ai: GoogleGenAI): Promise<string[]> {
  try {
    const pager = await ai.models.list()
    const names: string[] = []
    for await (const m of pager) {
      if (m.name) {
        names.push(m.name.replace(/^models\//, ''))
      }
    }
    const flashModels = names.filter(
      (n) => n.includes('gemini') && n.includes('flash') && !n.includes('lite') && !n.includes('8b')
    )
    const liteModels = names.filter(
      (n) => n.includes('gemini') && n.includes('flash-lite')
    )
    const picked: string[] = []
    if (flashModels.length > 0) picked.push(flashModels[flashModels.length - 1])
    if (liteModels.length > 0) picked.push(liteModels[liteModels.length - 1])
    return picked.length > 0 ? picked : [FALLBACK_LITE_MODEL]
  } catch {
    return [FALLBACK_LITE_MODEL]
  }
}

async function callModelWithValidation<T extends z.ZodTypeAny>(params: {
  ai: GoogleGenAI
  model: string
  systemInstruction: string
  userPrompt: string
  schema: T
}): Promise<{ ok: true; data: z.infer<T>; modelUsed: string } | { ok: false; error: unknown; rejectedModel: boolean }> {
  const { ai, model, systemInstruction, userPrompt, schema } = params
  const jsonSchema = z.toJSONSchema(schema)

  const runOnce = async (promptText: string) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const response = await ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseJsonSchema: jsonSchema,
          abortSignal: controller.signal,
        },
      })
      return response.text ?? ''
    } finally {
      clearTimeout(timer)
    }
  }

  try {
    const firstRaw = await runOnce(userPrompt)
    let firstParsed: unknown
    try {
      firstParsed = JSON.parse(firstRaw)
    } catch {
      firstParsed = null
    }
    const firstValidation = schema.safeParse(firstParsed)
    if (firstValidation.success) {
      return { ok: true, data: firstValidation.data, modelUsed: model }
    }

    // Retry once on the same model, passing the exact Zod validation issues back
    const zodIssues = firstValidation.error.issues
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ')
    const retryPrompt = `${userPrompt}\n\nYour previous JSON failed schema validation with these errors:\n${zodIssues}\n\nFix ONLY those validation issues and return valid JSON matching the schema.`
    const retryRaw = await runOnce(retryPrompt)
    const retryParsed = JSON.parse(retryRaw)
    const retryValidation = schema.safeParse(retryParsed)
    if (retryValidation.success) {
      return { ok: true, data: retryValidation.data, modelUsed: model }
    }
    return {
      ok: false,
      error: new Error(`Schema validation failed: ${zodIssues}`),
      rejectedModel: false,
    }
  } catch (err) {
    return {
      ok: false,
      error: err,
      rejectedModel: isModelRejectedError(err),
    }
  }
}

async function runGeminiPipeline<T extends z.ZodTypeAny>(params: {
  systemInstruction: string
  userPrompt: string
  schema: T
}): Promise<{ ok: true; data: z.infer<T>; modelUsed: string } | { ok: false; detail: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    return { ok: false, detail: 'GEMINI_API_KEY is not configured.' }
  }

  const ai = new GoogleGenAI({ apiKey })
  let modelsToTry = [PRIMARY_FLASH_MODEL, FALLBACK_LITE_MODEL]

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i]
    const attempt = await callModelWithValidation({
      ai,
      model,
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt,
      schema: params.schema,
    })

    if (attempt.ok) {
      return attempt
    }

    if (attempt.rejectedModel && i === 0) {
      const discovered = await resolveAvailableFlashModels(ai)
      modelsToTry = Array.from(new Set([...discovered, FALLBACK_LITE_MODEL]))
      i = -1 // restart loop with discovered models
      continue
    }
  }

  return { ok: false, detail: 'All Gemini model attempts failed.' }
}

export async function generateStorefrontWithAI(params: {
  description: string
  handle?: string
  niches: string[]
  language: StoreLanguage
}): Promise<GenerateOutcome> {
  const precheck = precheckGenerateInput(params.description, params.niches)
  if (precheck) return precheck

  const result = await runGeminiPipeline({
    systemInstruction: STORE_SYSTEM_PROMPT,
    userPrompt: buildGenerateUserPrompt(params),
    schema: StorefrontSchema,
  })

  if (!result.ok) {
    return {
      status: 'error',
      message: 'Our AI is busy, your details are saved',
      detail: result.detail,
    }
  }

  const parsed = result.data
  if (parsed.inputQuality !== 'ok') {
    return {
      status: 'clarify',
      quality: parsed.inputQuality,
      question:
        parsed.clarifyingQuestion ||
        'What specific guides, templates, courses, or sessions would you like to sell?',
    }
  }

  return {
    status: 'ok',
    store: normalizeStorePricing(parsed, params.description),
    modelUsed: result.modelUsed,
  }
}

export async function regenerateStoreTargetWithAI(params: {
  store: Storefront
  target: string
  hint?: string
  language: StoreLanguage
}): Promise<RegenerateOutcome> {
  const { store, target, hint, language } = params
  const systemInstruction = buildRegenerateSystemPrompt(language)
  const userPrompt = buildRegenerateUserPrompt({ store, target, hint, language })

  if (target === 'all') {
    const res = await runGeminiPipeline({
      systemInstruction: STORE_SYSTEM_PROMPT,
      userPrompt,
      schema: StorefrontSchema,
    })
    if (!res.ok) {
      return { status: 'error', message: 'Our AI is busy, your details are saved', detail: res.detail }
    }
    return { status: 'ok', patch: normalizeStorePricing(res.data), modelUsed: res.modelUsed }
  }

  if (target === 'bio') {
    const res = await runGeminiPipeline({
      systemInstruction,
      userPrompt,
      schema: RegenerateBioSchema,
    })
    if (!res.ok) {
      return { status: 'error', message: 'Our AI is busy, your details are saved', detail: res.detail }
    }
    return { status: 'ok', patch: { bio: res.data.bio }, modelUsed: res.modelUsed }
  }

  if (target === 'tagline') {
    const res = await runGeminiPipeline({
      systemInstruction,
      userPrompt,
      schema: RegenerateTaglineSchema,
    })
    if (!res.ok) {
      return { status: 'error', message: 'Our AI is busy, your details are saved', detail: res.detail }
    }
    return { status: 'ok', patch: { tagline: res.data.tagline }, modelUsed: res.modelUsed }
  }

  if (target.startsWith('product:')) {
    const productId = target.slice('product:'.length)
    const res = await runGeminiPipeline({
      systemInstruction,
      userPrompt,
      schema: RegenerateProductSchema,
    })
    if (!res.ok) {
      return { status: 'error', message: 'Our AI is busy, your details are saved', detail: res.detail }
    }
    const updatedProduct = clampProductPrice({
      ...res.data.product,
      id: productId,
    })
    return {
      status: 'ok',
      patch: { product: updatedProduct },
      modelUsed: res.modelUsed,
    }
  }

  return { status: 'error', message: 'Unsupported regeneration target.' }
}
