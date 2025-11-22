import { get, set, del } from './redis'

/**
 * Request deduplication
 * Prevents processing the same request multiple times concurrently
 */

const DEDUP_PREFIX = 'dedup'
const DEDUP_TTL = 30 // 30 seconds

/**
 * Generate deduplication key from request
 */
function generateDedupKey(input: string, platform: string, userId?: string): string {
  const base = `${input}:${platform}`
  const key = userId ? `${userId}:${base}` : `guest:${base}`
  return Buffer.from(key).toString('base64').substring(0, 32)
}

/**
 * Check if request is already being processed
 * Returns true if request should be processed, false if duplicate
 */
export async function shouldProcessRequest(
  input: string,
  platform: string,
  userId?: string
): Promise<boolean> {
  const key = generateDedupKey(input, platform, userId)
  const existing = await get<string>(DEDUP_PREFIX, key)

  if (existing) {
    // Request is already being processed
    return false
  }

  // Mark as processing
  await set(DEDUP_PREFIX, key, 'processing', { ttl: DEDUP_TTL })
  return true
}

/**
 * Clear deduplication lock (call after request completes)
 */
export async function clearDedupLock(
  input: string,
  platform: string,
  userId?: string
): Promise<void> {
  const key = generateDedupKey(input, platform, userId)
  // Clear the lock immediately so subsequent requests can proceed
  await del(DEDUP_PREFIX, key).catch(() => {
    // Ignore errors - lock will expire via TTL anyway
  })
}

