import { NextResponse } from 'next/server'
import { z } from 'zod'
import { regenerateStoreTargetWithAI } from '@/lib/gemini'
import { LANGUAGES, StorefrontSchema } from '@/lib/schema'

export const maxDuration = 60

const RegenerateBodySchema = z.object({
  store: StorefrontSchema,
  target: z.string().min(1).max(60),
  hint: z.string().max(160).optional(),
  language: z.enum(LANGUAGES).optional().default('English'),
})

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null)
    const parsedBody = RegenerateBodySchema.safeParse(raw)
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Please ensure store fields are valid before regenerating.',
        },
        { status: 400 }
      )
    }

    const outcome = await regenerateStoreTargetWithAI(parsedBody.data)
    if (outcome.status === 'error') {
      return NextResponse.json(outcome, { status: 502 })
    }

    return NextResponse.json(outcome)
  } catch (err) {
    console.error('/api/regenerate error:', err)
    return NextResponse.json(
      { status: 'error', message: 'Our AI is busy, your details are saved' },
      { status: 500 }
    )
  }
}
