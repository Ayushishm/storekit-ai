import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateStorefrontWithAI } from '@/lib/gemini'
import { LANGUAGES, cleanInstagramHandle } from '@/lib/schema'

export const maxDuration = 60

const GenerateBodySchema = z.object({
  description: z.string().max(1500).default(''),
  handle: z.string().max(60).optional().default(''),
  niches: z.array(z.string().max(40)).max(2).optional().default([]),
  language: z.enum(LANGUAGES).optional().default('English'),
})

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null)
    const parsedBody = GenerateBodySchema.safeParse(raw)
    if (!parsedBody.success) {
      return NextResponse.json(
        { status: 'error', message: 'Invalid request payload.' },
        { status: 400 }
      )
    }

    const { description, handle, niches, language } = parsedBody.data
    const trimmedDescription = description.slice(0, 500)

    const handleCheck = cleanInstagramHandle(handle || '')
    if (!handleCheck.valid) {
      return NextResponse.json(
        { status: 'invalid_handle', message: handleCheck.error || 'Invalid Instagram handle.' },
        { status: 400 }
      )
    }

    const outcome = await generateStorefrontWithAI({
      description: trimmedDescription,
      handle: handleCheck.clean || undefined,
      niches,
      language,
    })

    if (outcome.status === 'error') {
      return NextResponse.json(outcome, { status: 502 })
    }

    return NextResponse.json(outcome)
  } catch (err) {
    console.error('/api/generate error:', err)
    return NextResponse.json(
      { status: 'error', message: 'Our AI is busy, your details are saved' },
      { status: 500 }
    )
  }
}
