# StoreKit AI

An AI storefront generator built for Indian micro-creators (5K–100K followers). A creator describes what they create or sell in English, Hinglish, or Hindi, optionally adds an Instagram handle, and gets a ready-to-publish storefront with realistic INR pricing, editable bio/products, 3 themes (**Warm**, **Minimal**, **Bold**), and a shareable `/s/[slug]` URL.

- **Live URL:** https://storekit-ai.vercel.app
- **GitHub Repository:** https://github.com/Ayushishm/storekit-ai

## Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS (custom tokens in `tailwind.config.ts`), `lucide-react`, `next/font` (`DM Sans` + `Fraunces`)
- **AI & Validation:** `@google/genai` (`gemini-3.8-flash` primary + `gemini-3.5-flash-lite` fallback) with Zod v4 (`z.toJSONSchema()` + `safeParse`)
- **Persistence & Analytics:** `@upstash/redis` (with automatic in-memory `Map` fallback for local dev), `nanoid`

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Add GEMINI_API_KEY=... (and optional UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)

# 3. Run locally
npm run dev
```

## How AI Tools Were Used

- **Claude Design:** Used to generate the 8 mobile reference screens in `/design-reference/` (`01-input.png` through `08-store-warm-alt.png`), from which color tokens, typography, radii, and component layouts were extracted.
- **Antigravity Agents:** Used to scaffold the Next.js 15 App Router architecture, extend the mobile-only designs across tablet (`768px`) and desktop (`1024px+` split-view and wider banners), implement Zod-validated API routes, and run automated Playwright + Lighthouse verification across breakpoints (`360`, `390`, `768`, `1024`, `1440px`).
- **Gemini at Runtime:** Powers `POST /api/generate` and `POST /api/regenerate` server-side via `@google/genai` using structured JSON Schema output (`z.toJSONSchema`), strict anti-hallucination prompting, and automatic retry/fallback handling.
