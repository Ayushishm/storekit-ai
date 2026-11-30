import { Redis } from '@upstash/redis'
import type { PublishedStoreRecord } from './schema'

// In-memory fallback shared across Next.js server routes in local dev when Upstash env vars are absent
const globalForStore = globalThis as unknown as {
  __storekitMemoryMap?: Map<string, string>
  __storekitCounterMap?: Map<string, number>
}

const memoryMap =
  globalForStore.__storekitMemoryMap ?? (globalForStore.__storekitMemoryMap = new Map())
const counterMap =
  globalForStore.__storekitCounterMap ?? (globalForStore.__storekitCounterMap = new Map())

function sanitizeEnvValue(raw: string | undefined, ...prefixes: string[]): string {
  let v = (raw || '').trim()
  const stripQuotes = (s: string) =>
    (s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))
      ? s.slice(1, -1).trim()
      : s

  v = stripQuotes(v)
  if (v.startsWith('export ')) {
    v = v.slice('export '.length).trim()
  }
  for (const key of prefixes) {
    const match = v.match(new RegExp(`^${key}\\s*=\\s*(.*)$`))
    if (match) {
      v = match[1].trim()
      break
    }
  }
  v = stripQuotes(v)
  return v
}

function getRedisConfig(): { url: string; token: string } | null {
  const url = sanitizeEnvValue(
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
    'UPSTASH_REDIS_REST_URL',
    'KV_REST_API_URL'
  )
  const token = sanitizeEnvValue(
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
    'UPSTASH_REDIS_REST_TOKEN',
    'KV_REST_API_TOKEN'
  )
  if (!url || !token || !url.startsWith('https://')) return null
  return { url, token }
}

export function isPersistentStoreConfigured(): boolean {
  return getRedisConfig() !== null
}

function getRedisClient(): Redis | null {
  const cfg = getRedisConfig()
  if (!cfg) return null
  return new Redis(cfg)
}

export async function saveStoreRecord(record: PublishedStoreRecord): Promise<void> {
  const key = `store:${record.slug}`
  const payload = JSON.stringify(record)
  const redis = getRedisClient()
  if (redis) {
    await redis.set(key, payload)
    return
  }
  memoryMap.set(key, payload)
}

export async function getStoreRecord(slug: string): Promise<PublishedStoreRecord | null> {
  const key = `store:${slug}`
  const redis = getRedisClient()
  const raw = redis ? await redis.get<string | PublishedStoreRecord>(key) : memoryMap.get(key)
  if (!raw) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as PublishedStoreRecord
    } catch {
      return null
    }
  }
  return raw
}

export async function incrementMetric(key: string): Promise<number> {
  const redis = getRedisClient()
  if (redis) {
    return await redis.incr(key)
  }
  const next = (counterMap.get(key) ?? 0) + 1
  counterMap.set(key, next)
  return next
}

export async function getStoreStats(
  slug: string,
  productIds: string[]
): Promise<{ views: number; clicksByProduct: Record<string, number>; totalClicks: number }> {
  const redis = getRedisClient()
  const viewsKey = `stats:${slug}:views`
  const views = redis
    ? Number((await redis.get<number>(viewsKey)) ?? 0)
    : counterMap.get(viewsKey) ?? 0

  const clicksByProduct: Record<string, number> = {}
  let totalClicks = 0

  for (const pid of productIds) {
    const cKey = `stats:${slug}:click:${pid}`
    const count = redis
      ? Number((await redis.get<number>(cKey)) ?? 0)
      : counterMap.get(cKey) ?? 0
    clicksByProduct[pid] = count
    totalClicks += count
  }

  return { views, clicksByProduct, totalClicks }
}
