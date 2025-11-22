import { get, set, getOrSet, del } from './redis'
import { FormulaResponse } from '@/lib/openai'
import { createHash } from 'crypto'

/**
 * Generate cache key for formula based on input and platform
 */
function generateFormulaKey(input: string, platform: string): string {
  // Normalize input (lowercase, trim)
  const normalized = input.toLowerCase().trim()
  // Create hash for consistent key
  const hash = createHash('sha256').update(`${normalized}:${platform}`).digest('hex')
  return hash.substring(0, 16) // Use first 16 chars
}

/**
 * Cache prefix for formulas
 */
const FORMULA_CACHE_PREFIX = 'formula'

/**
 * Cache TTL for formulas (24 hours)
 */
const FORMULA_CACHE_TTL = 24 * 60 * 60

/**
 * Get cached formula
 */
export async function getCachedFormula(
  input: string,
  platform: string
): Promise<FormulaResponse | null> {
  const key = generateFormulaKey(input, platform)
  return await get<FormulaResponse>(FORMULA_CACHE_PREFIX, key)
}

/**
 * Cache formula result
 */
export async function cacheFormula(
  input: string,
  platform: string,
  result: FormulaResponse
): Promise<void> {
  const key = generateFormulaKey(input, platform)
  await set(FORMULA_CACHE_PREFIX, key, result, { ttl: FORMULA_CACHE_TTL })
}

/**
 * Get or fetch formula (with caching)
 */
export async function getOrFetchFormula(
  input: string,
  platform: string,
  fetcher: () => Promise<FormulaResponse>
): Promise<FormulaResponse> {
  const key = generateFormulaKey(input, platform)
  return await getOrSet<FormulaResponse>(
    FORMULA_CACHE_PREFIX,
    key,
    fetcher,
    { ttl: FORMULA_CACHE_TTL }
  )
}

/**
 * Invalidate formula cache (if needed)
 */
export async function invalidateFormulaCache(
  input: string,
  platform: string
): Promise<void> {
  const key = generateFormulaKey(input, platform)
  await del(FORMULA_CACHE_PREFIX, key)
}


