# Architecture & Product Decisions — StoreKit AI

1. **Responsive Extension Strategy (Mobile-First → Tablet → Desktop Split View)**
   - `/design-reference/*.png` provided mobile-only layouts (`390px`). On `base` (`<640px`) and `md` (`>=768px`), the editor uses the inline-editing flow (`03-edit-inline.png`) with sticky bottom publish bar (`safe-area-inset-bottom`).
   - On `lg+` (`>=1024px`), the editor switches to a split view (`420px` scrollable left form from `05-edit-form.png` + right live preview with `Phone` / `Desktop` toggle) and removes the bottom bar in favor of a top-bar Publish CTA.
   - Added `forceMobileLayout` prop to `StorefrontRenderer` so the `390px` phone frames (Input page example & Desktop editor Phone toggle) always render authentic mobile stacking regardless of the outer browser viewport width.

2. **Tailwind v3 + Explicit `tailwind.config.ts` Tokens**
   - Installed Tailwind CSS v3.4 with `"type": "module"` in `package.json` so `tailwind.config.ts` explicitly defines all app (`#FAF7F2`, `#145E48`, `#C96A2E`) and theme (`Warm`, `Minimal`, `Bold`) tokens, fonts (`DM Sans`, `Fraunces`), and radii. Replaced Tailwind v4-only `w-4.5`/`h-4.5` utilities with explicit `w-[18px] h-[18px]` after browser screenshot inspection caught SVG sizing fallback.

3. **TypeScript 5.7 Compatibility with Next.js 15**
   - Next.js `15.5.x` requires the TypeScript 5.x JS compiler API (`ts.sys.fileExists`), whereas `typescript@latest` resolved to `7.0.2`. Pinned `typescript@^5.7.2` and used `next.config.mjs` for clean `next typegen`, `tsc --noEmit`, and `next build`.

4. **Gemini Pipeline & Model Rejection Handling (`src/lib/gemini.ts`)**
   - Pre-checks empty / `< 3` word inputs without selected niches locally (`need_more_info`) to avoid wasted LLM calls and highlight niche chips immediately.
   - Calls `gemini-3.8-flash` first with `responseMimeType: "application/json"` and `responseJsonSchema: z.toJSONSchema(...)` (without `temperature`, `topP`, or `topK`), 20s `AbortController` timeout, Zod `safeParse`, and 1 automatic validation-error retry before falling back to `gemini-3.5-flash-lite`.
   - If a model ID is rejected (`404` / unsupported), `resolveAvailableFlashModels()` queries `ai.models.list()` to select the newest available Flash and Flash-Lite models.
   - Never returns mocked/hardcoded content when Gemini fails; surfaces `"Our AI is busy, your details are saved"` with Retry and full input preservation.

5. **Deterministic INR Pricing Guardrails (`src/lib/pricing.ts`)**
   - All AI-suggested prices are clamped to format-specific INR bands (`pdf_guide` ₹99–499, `template` ₹199–999, `video_course` ₹499–2,999, `workshop` ₹299–1,499, `one_on_one_call` ₹499–2,999, `cohort_course` ₹1,999–9,999, `community` ₹199–999) and rounded to end in `9`, unless the creator explicitly stated a price in their description.

6. **Redis + In-Memory Fallback & Safe Edit Tokens (`src/lib/redis.ts`, `api/publish`)**
   - Uses `@upstash/redis` when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set, and falls back to a `globalThis`-scoped `Map` in local dev so `/api/publish`, `/s/[slug]`, `/api/track`, and `/api/stats/[slug]` work seamlessly out of the box.
   - `editToken` is hashed with SHA-256 on the server (`editTokenHash`) and verified via `crypto.timingSafeEqual` on updates.

7. **Accessibility & Mobile Safari Ergonomics**
   - Inputs use `>=16px` font size to prevent iOS zoom, interactive controls use `min-h-[44px]` touch targets on mobile, pages use `100dvh`, and hover transforms are gated behind `@media (hover: hover)`.
