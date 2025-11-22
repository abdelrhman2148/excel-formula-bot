import { Redis } from '@upstash/redis'
import { log } from '@/lib/logger'

/**
 * Redis cache client
 * Uses Upstash Redis for caching
 */
const redis = Redis.fromEnv()

export interface CacheOptions {
  ttl?: number // Time to live in seconds
}

/**
 * Generate cache key
 */
function getCacheKey(prefix: string, key: string): string {
  return `excel-formula-bot:${prefix}:${key}`
}

/**
 * Get value from cache
 */
export async function get<T>(prefix: string, key: string): Promise<T | null> {
  try {
    const cacheKey = getCacheKey(prefix, key)
    const value = await redis.get<T>(cacheKey)
    return value
  } catch (error) {
    log.warn({ error, prefix, key }, 'Cache get failed')
    return null
  }
}

/**
 * Set value in cache
 */
export async function set<T>(
  prefix: string,
  key: string,
  value: T,
  options: CacheOptions = {}
): Promise<boolean> {
  try {
    const cacheKey = getCacheKey(prefix, key)
    const ttl = options.ttl || 3600 // Default 1 hour

    if (ttl > 0) {
      await redis.setex(cacheKey, ttl, value)
    } else {
      await redis.set(cacheKey, value)
    }
    return true
  } catch (error) {
    log.warn({ error, prefix, key }, 'Cache set failed')
    return false
  }
}

/**
 * Delete value from cache
 */
export async function del(prefix: string, key: string): Promise<boolean> {
  try {
    const cacheKey = getCacheKey(prefix, key)
    await redis.del(cacheKey)
    return true
  } catch (error) {
    log.warn({ error, prefix, key }, 'Cache delete failed')
    return false
  }
}

/**
 * Delete all keys with prefix
 */
export async function delPrefix(prefix: string): Promise<number> {
  try {
    const pattern = getCacheKey(prefix, '*')
    // Note: Upstash doesn't support wildcard delete directly
    // This would need to be implemented with SCAN if needed
    // For now, we'll delete specific keys
    return 0
  } catch (error) {
    log.warn({ error, prefix }, 'Cache prefix delete failed')
    return 0
  }
}

/**
 * Check if key exists
 */
export async function exists(prefix: string, key: string): Promise<boolean> {
  try {
    const cacheKey = getCacheKey(prefix, key)
    const result = await redis.exists(cacheKey)
    return result === 1
  } catch (error) {
    log.warn({ error, prefix, key }, 'Cache exists check failed')
    return false
  }
}

/**
 * Get or set pattern (cache-aside)
 */
export async function getOrSet<T>(
  prefix: string,
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  // Try to get from cache
  const cached = await get<T>(prefix, key)
  if (cached !== null) {
    return cached
  }

  // Fetch fresh data
  const fresh = await fetcher()

  // Store in cache (non-blocking)
  set(prefix, key, fresh, options).catch((error) => {
    log.warn({ error, prefix, key }, 'Failed to cache value')
  })

  return fresh
}


